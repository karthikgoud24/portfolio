/** @param {string} selector @param {ParentNode} [root] */
const $ = (selector, root = document) => /** @type {HTMLElement} */ (root.querySelector(selector));
/** @param {string} selector @param {ParentNode} [root] */
const all = (selector, root = document) => /** @type {HTMLElement[]} */ ([...root.querySelectorAll(selector)]);

const projects = all("[data-project]");
const filters = $(".filters");
function filterProjects(filter) {
  for (const button of all("button", filters)) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
  for (const project of projects) {
    project.hidden = filter !== "all" && !project.dataset.project.split(" ").includes(filter);
  }
  $(".project-grid").classList.toggle("filtered", filter !== "all");
  $("#project-status").textContent = projects.filter(project => !project.hidden).length + " projects shown.";
}
filters.hidden = false;
filters.addEventListener("click", event => {
  const button = /** @type {HTMLElement} */ (event.target).closest("button[data-filter]");
  if (button instanceof HTMLButtonElement) filterProjects(button.dataset.filter);
});

function enhanceSkills() {
  const explorer = $(".stack-explorer");
  const groups = all(".skill-group", explorer);
  const rail = $(".stack-rail", explorer);
  const context = $(".skill-context", explorer);
  const selectors = [];
  function selectNode(button, label, description) {
    for (const node of all(".skill-nodes button", explorer)) node.setAttribute("aria-pressed", String(node === button));
    $("strong", context).textContent = label;
    $("p", context).textContent = description;
  }
  function selectGroup(index) {
    groups.forEach((group, n) => {
      group.hidden = n !== index;
      selectors[n].setAttribute("aria-pressed", String(n === index));
    });
    $(".skill-nodes button", groups[index]).click();
  }
  groups.forEach((group, index) => {
    const selector = document.createElement("button");
    const summary = $("summary", group);
    selector.append($("svg", summary).cloneNode(true), $("span", summary).textContent);
    selector.addEventListener("click", () => selectGroup(index));
    rail.append(selector);
    selectors.push(selector);
    for (const item of all(".skill-nodes li", group)) {
      const label = $("strong", item).textContent;
      const description = $("p", item).textContent;
      const button = document.createElement("button");
      button.textContent = label;
      button.setAttribute("aria-describedby", "selected-skill-context");
      for (const event of ["click", "focus", "pointerenter"]) {
        button.addEventListener(event, () => selectNode(button, label, description));
      }
      item.append(button);
    }
    if (group instanceof HTMLDetailsElement) group.open = true;
    $(".cluster-name", group).hidden = false;
  });
  context.id = "selected-skill-context";
  rail.hidden = context.hidden = false;
  explorer.classList.add("enhanced");
  selectGroup(0);
}
enhanceSkills();

const menu = /** @type {HTMLDetailsElement} */ ($(".mobile-menu"));
menu.addEventListener("click", event => { if (event.target instanceof Element && event.target.closest("a")) menu.open = false; });
document.addEventListener("click", event => { if (event.target instanceof Node && !menu.contains(event.target)) menu.open = false; });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); }
});

const navAnchors = /** @type {HTMLAnchorElement[]} */ (all(".desktop-nav a, .mobile-menu nav a"));
const sections = all("main > section[id]");
const progress = $(".reading-progress");
let scrollFrame = 0;
function updateNavigation() {
  scrollFrame = 0;
  const section = sections.filter(item => item.getBoundingClientRect().top < 145).at(-1) ?? sections[0];
  for (const link of navAnchors) {
    const id = link.closest(".desktop-nav") && ["roles", "achievements", "education"].includes(section.id) ? "about" : section.id;
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = "scaleX(" + (max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0) + ")";
}
function scheduleNavigation() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation); }
window.addEventListener("scroll", scheduleNavigation, {passive:true});
window.addEventListener("resize", scheduleNavigation);
document.addEventListener("toggle", scheduleNavigation, true);
updateNavigation();

const command = /** @type {HTMLDialogElement} */ ($("#command"));
const search = /** @type {HTMLInputElement} */ ($("input", command));
const results = $(".command-results", command);
const openButton = $("[data-open-command]");
const entries = [
  ["Overview", "#hero"], ["Selected projects", "#projects"], ["Technical skills", "#skills"],
  ["About", "#about"], ["Education", "#education"], ["Achievements", "#achievements"], ["Certifications", "#certs"],
  ["Leadership & community", "#roles"], ["Contact", "#contact"],
  ...projects.map(p => [$("h3", p).textContent, "#" + p.id, "Project"]),
  ["GitHub profile", $(".socials a[href*=github]").getAttribute("href"), "Profile"]
];
function showResults() {
  results.replaceChildren();
  for (const [name, href, kind = "Section"] of entries) {
    if (!(name + " " + kind).toLowerCase().includes(search.value.trim().toLowerCase())) continue;
    const link = document.createElement("a");
    link.href = href;
    if (!href.startsWith("#")) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
    const label = document.createElement("small");
    label.textContent = kind;
    link.append(name, label);
    results.append(link);
  }
  $(".command-empty", command).hidden = Boolean(results.children.length);
}
function openCommand() {
  if (command.open) { command.close(); return; }
  search.value = "";
  showResults();
  command.showModal();
  search.focus();
}
if (typeof command.showModal === "function") {
  openButton.hidden = false;
  openButton.addEventListener("click", openCommand);
  document.addEventListener("keydown", event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); openCommand();
    }
  });
}
search.addEventListener("input", showResults);
$(".icon-button", command).addEventListener("click", () => command.close());
command.addEventListener("click", event => {
  if (event.target === command) {
    const rect = command.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) command.close();
  }
});
command.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    command.close();
    return;
  }
  const links = all("a", results);
  if (!links.length) return;
  if (event.key === "Enter" && document.activeElement === search) { event.preventDefault(); links[0].click(); }
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  const index = links.indexOf(/** @type {HTMLElement} */ (document.activeElement));
  const next = event.key === "ArrowDown" ? index + 1 : (index < 0 ? links.length - 1 : index - 1);
  links[(next + links.length) % links.length].focus();
});
results.addEventListener("click", event => {
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link) return;
  command.close();
  if (link.hash) {
    const target = document.getElementById(link.hash.slice(1));
    if (target?.matches("[data-project]")) {
      if (target.hidden) filterProjects("all");
      target.querySelector("details").open = true;
    }
    if (target) { target.tabIndex = -1; target.focus({preventScroll:true}); }
  }
});

const copyButton = $("#copy-email");
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const email = $(".email-link").textContent.trim();
  const feedback = $(".copy-feedback");
  try {
    await navigator.clipboard.writeText(email);
    feedback.textContent = "Email address copied.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents($(".email-link"));
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    feedback.textContent = "Email selected. Use your device’s Copy command.";
  }
});


import "./motion.js";
