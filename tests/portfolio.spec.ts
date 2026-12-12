import { test as base, expect, type Page } from '@playwright/test';
import { projects } from '../src/data/projects';
import { person } from '../src/data/portfolio';
const test = base.extend<{ monitor: void }>({
  monitor: [
    async ({ page }, use, info) => {
      const errors: string[] = [],
        failures: string[] = [];
      page.on('console', (m) => {
        if (m.type() === 'error' && !info.title.includes('missing map')) errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
      });
      page.on('requestfailed', (r) => failures.push(r.url() + ' ' + r.failure()?.errorText));
      await use();
      if (failures.length)
        await info.attach('network', { body: failures.join('\n'), contentType: 'text/plain' });
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
async function ready(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('data-mode', /live|unavailable|reduced|still/);
  await expect(page.locator('.boot')).toHaveCount(0);
}
async function arrived(page: Page, id: string) {
  await expect
    .poll(() => page.locator('#' + id).evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(3);
}
async function jump(page: Page, id: string) {
  await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await arrived(page, id);
}
async function fits(page: Page) {
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(1);
}

test('arrival, keyboard, chapter navigation, project approach and history', async ({
  page,
  browserName,
}) => {
  await page.goto('/');
  await ready(page);
  await expect(page.locator('h1')).toHaveAccessibleName(person.name);
  // WebKit on Windows uses the Safari shortcut for tabbing to links.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('.skip')).toBeFocused();
  if (browserName === 'chromium')
    await expect(page.locator('html')).toHaveAttribute('data-rendered', 'true');
  await fits(page);
  await page.locator('.hero-actions a').first().click();
  await arrived(page, 'about');
  await page.locator('.primary-nav a[href="#projects"]').click();
  await arrived(page, 'projects');
  await page.getByLabel('Next project').click();
  await expect(page.locator('.project-foot .external')).toHaveAttribute(
    'href',
    '/projects/neogarden-enhanced',
  );
  await page.getByLabel('Previous project').click();
  await page.locator('.world').first().click();
  await expect(page).toHaveURL(/projects\/documerge$/);
  await expect(page.locator('h1')).toHaveText('DocuMerge');
  await page.goBack();
  await ready(page);
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.world').first()).toBeInViewport();
  await page.reload();
  await ready(page);
  await expect(page.locator('.world').first()).toBeInViewport();
  for (const id of ['contact', 'skills', 'crossing', 'about', 'home']) await jump(page, id);
  await page.mouse.wheel(0, 1800);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(700);
  await page.mouse.wheel(0, -2500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(4);
});

test('quick explore, direct URLs, resume and contact', async ({ page, browserName, context }, info) => {
  await page.goto('/explore');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('#projects article')).toHaveCount(projects.length);
  await page.screenshot({ path: info.outputPath('quick.png') });
  await page.locator('#projects article h3 a').first().click();
  await page.getByRole('link', { name: /Back to projects/ }).click();
  await expect(page).toHaveURL(/explore#projects$/);
  const download = page.waitForEvent('download', { timeout: 12000 });
  await page.locator('.resume').first().click();
  expect((await download).suggestedFilename()).toContain('Resume.pdf');
  const file = await page.request.get(person.resume);
  expect((await file.body()).subarray(0, 4).toString()).toBe('%PDF');
  await expect(page.locator('.mail')).toHaveAttribute('href', 'mailto:' + person.email);
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.getByLabel('Copy email').click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(person.email);
  }
  for (const project of projects) {
    await page.goto('/projects/' + project.slug);
    await expect(page.locator('h1')).toHaveText(project.title);
    await expect(page.locator('a[href="' + project.repo + '"]')).toHaveAttribute('rel', /noopener/);
    if (project.demo) await expect(page.getByText('Live demo')).toHaveAttribute('href', project.demo);
    else await expect(page.getByText('Live demo')).toHaveCount(0);
    if (project.image)
      await expect
        .poll(() => page.locator('figure img').evaluate((e) => (e as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
    await fits(page);
  }
  await page.getByRole('link', { name: /Back to galaxy/ }).click();
  await expect(page.locator('#projects')).toBeInViewport();
});
test('mobile menu, reduced motion and graphics persistence', async ({ page, browserName }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await ready(page);
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('reduced.png') });
  await page.getByLabel('Open navigation').click();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Open navigation')).toBeFocused();
  await page.getByLabel('Open navigation').click();
  await page.locator('dialog a[href="#projects"]').click();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.world').first()).toBeInViewport();
  await page.locator('.world').nth(1).click();
  await expect(page.locator('h1')).toHaveText('NeoGarden Enhanced');
  await fits(page);
  await page.goto('/');
  await ready(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).not.toHaveAttribute('data-mode', 'reduced');
  await page.getByLabel('Graphics settings').click();
  for (const name of ['High', 'Ultra', 'Auto', 'Balanced', 'Eco']) {
    const btn = page.getByRole('button', { name, exact: true });
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Pause motion' }).click();
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume motion' }).click();
  await page.keyboard.press('Escape');
  await page.reload();
  await ready(page);
  await page.getByLabel('Graphics settings').click();
  await expect(page.getByRole('button', { name: 'Eco', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Escape');
  if (browserName === 'chromium') {
    const canvas = page.locator('canvas');
    await expect(page.locator('html')).toHaveAttribute('data-rendered', 'true');
    await jump(page, 'projects');
    await expect(page.locator('html')).toHaveAttribute('data-chapter', '2');
    await expect.poll(() => canvas.evaluate((c) => (c as HTMLCanvasElement).width)).toBe(292);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await jump(page, 'home');
    const ecoWidth = Math.floor(1920 * Math.sqrt(1100000 / (1920 * 1080)));
    await expect.poll(() => canvas.evaluate((c) => (c as HTMLCanvasElement).width)).toBe(ecoWidth);
  }
  for (const [width, height] of [
    [844, 390],
    [320, 640],
    [768, 1024],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await fits(page);
  }
});
test('skill links, lab experiments and keyboard recovery', async ({ page }) => {
  await page.goto('/#skills');
  await ready(page);
  await page.getByRole('button', { name: 'AI & ML' }).click();
  await page.getByRole('button', { name: 'RAG', exact: true }).click();
  await expect(page.locator('.related a')).toHaveCount(1);
  await expect(page.locator('.related a')).toHaveAttribute('href', '/projects/visionforge-ai');
  await jump(page, 'laboratory');
  await page.getByRole('button', { name: 'Sorting visualizer' }).click();
  await page.getByRole('button', { name: 'Step' }).click();
  await expect(page.getByText('1 comparison')).toBeVisible();
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText('Sorted ·', { exact: false })).toBeVisible({ timeout: 19000 });
  expect(await page.locator('.bars span').allTextContents()).toEqual([
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
  ]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Sorting visualizer' })).toBeFocused();
  await page.getByRole('button', { name: 'Portfolio terminal' }).click();
  const input = page.getByLabel('Command');
  for (const command of [
    'about',
    'education',
    'projects',
    'skills',
    'github',
    'resume',
    '???',
    'clear',
  ]) {
    await input.fill(command);
    await input.press('Enter');
    if (command === 'clear') await expect(page.getByRole('log')).toBeEmpty();
    else await expect(page.getByRole('log')).toContainText('$ ' + command);
  }
  await page.keyboard.press('Escape');
  await jump(page, 'contact');
  await page.getByText('Back to top').click();
  await expect(page.locator('#home')).toBeInViewport();
});
test('the galaxy and reading list share the curated repositories', async ({ page }) => {
  const repos = [
    'DocuMerge',
    'NeoGarden-Enhanced',
    'visionforge-ai',
    'Taskpilot',
    'SentinelAI',
    'riscv-pipeline-simulator-cache-virtualmemory',
    'Chess-using-AlphaBeta-SSSstar-agent',
    'Tetris-Using-Expectimax-agent',
    'Aqua-Insights',
    'BankingSystem-Project',
  ];
  expect(projects.map((p) => p.repo)).toEqual(repos.map((repo) => person.github + '/' + repo));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projects');
  await ready(page);
  await expect(page.locator('.world h3')).toHaveText(projects.map((p) => p.title));
  for (const project of projects) {
    await expect(page.locator('.project-foot a')).toHaveAttribute('href', '/projects/' + project.slug);
    await page.getByLabel('Next project').click();
  }
  await expect(page.locator('.world').first()).toHaveAttribute('data-active', 'true');
  await page.setViewportSize({ width: 320, height: 640 });
  await jump(page, 'skills');
  await page.getByRole('button', { name: 'CS fundamentals' }).click();
  const collisions = await page.locator('.constellation').evaluate((chart) => {
    const items = [...chart.querySelectorAll('button')];
    const bounds = items.map((item) => item.getBoundingClientRect());
    return items.filter((item, i) => {
      const a = bounds[i];
      return a.left < 0 || a.right > innerWidth || bounds.some((b, j) =>
        j !== i && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
      );
    }).map((item) => item.textContent);
  });
  expect(collisions).toEqual([]);
  await page.goto('/explore#projects');
  await expect(page.locator('#projects article h3')).toHaveText(projects.map((p) => p.title));
  await page.goto('/projects/rag-agent');
  await expect(page.locator('h1')).toHaveText('VisionForge AI');
  await expect(page.locator('#rag-agent')).toBeInViewport();
  await page.goto('/projects/energymap');
  await expect(page).toHaveURL(/explore#projects$/);
});

test('no WebGL still has navigation and case studies', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', { value: () => null });
  });
  await page.goto('/#projects');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'unavailable');
  await page.screenshot({ path: info.outputPath('fallback.png') });
  await page.locator('.world').first().click();
  await expect(page.locator('h1')).toHaveText('DocuMerge');
});
test('missing map and context loss', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'WebGL2 extension required');
  await page.route('**/earth-*.webp', (r) => r.abort());
  await page.goto('/#about');
  await ready(page);
  await expect(page.locator('html')).toHaveAttribute('data-rendered', 'true');
  await page
    .locator('canvas')
    .evaluate((c) =>
      (c as HTMLCanvasElement).getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext(),
    );
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'unavailable');
  await expect(page.locator('.globe .poster-planet')).toBeVisible();
});
test('SSR works without JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(baseURL + '/');
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('.world').first().click();
    await expect(page.locator('h1')).toHaveText('DocuMerge');
  } finally {
    await page.close();
  }
});
