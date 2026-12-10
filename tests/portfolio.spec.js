import { test, expect } from "@playwright/test";

for(const [device,width,height] of [["desktop",1440,900],["tablet",768,1024],["phone",390,844]]){
  test(device+" journey, reverse scroll, layout and project interactions",async({page},info)=>{
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
    page.on("response",r=>{if(r.status()>=400)errors.push(r.status()+" "+r.url());});
    await page.setViewportSize({width:Number(width),height:Number(height)});
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/world-live/);
    await expect(page.getByRole("heading",{level:1})).toHaveText("Karthik Goud.");
    await page.locator("#model-toggle").click();
    await expect(page.locator("#model-toggle")).toHaveAccessibleName("Play sculpture motion");
    await page.locator(".orbit-input").press("ArrowRight");
    await page.locator(".orbit-input").press("Home");
    await page.locator("#model-toggle").click();
    await page.waitForTimeout(1600);
    await page.screenshot({path:info.outputPath("hero.png")});
    if(await page.locator("html.world-still").count()){
      await page.getByRole("button",{name:"Enable live sculpture"}).click();
      await expect(page.locator("html")).toHaveClass(/world-live/);
    }
    const original=await page.locator("#world").elementHandle();
    for(const section of ["about","projects","skills","education","achievements","roles","contact","projects","hero"]){
      await page.locator("#"+section).evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
      await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      if(["about","projects","contact"].includes(section))await page.screenshot({path:info.outputPath(section+".png")});
      expect(await original.evaluate(el=>el===document.querySelector("#world"))).toBe(true);
    }
    await page.getByRole("link",{name:"Explore my work"}).click();
    await expect(page).toHaveURL(/#projects$/);
    await page.getByRole("button",{name:"AI / ML"}).click();
    await expect(page.locator("[data-project]:visible")).toHaveCount(3);
    await page.keyboard.press("Control+k");
    await page.getByRole("searchbox").fill("documerge");
    await page.getByRole("searchbox").press("Enter");
    await expect(page.locator("#documents details")).toHaveAttribute("open","");
    await page.getByRole("button",{name:"Databases",exact:true}).click();
    await expect(page.locator(".cluster-name:visible")).toContainText("Databases");
    const resume=await page.request.get("/Karthik-Goud-Resume.pdf");
    expect(resume.ok()).toBe(true);
    expect((await resume.body()).subarray(0,4).toString()).toBe("%PDF");
    if(device==="phone"){
      await page.locator(".mobile-menu summary").click();
      await page.locator(".mobile-menu a[href='#contact']").click();
      await expect(page).toHaveURL(/#contact$/);
      await expect(page.locator(".mobile-menu")).not.toHaveAttribute("open","");
    }
    await expect(page.locator("a.email-link")).toHaveAttribute("href","mailto:cs24b011@iittp.ac.in");
    await page.context().grantPermissions(["clipboard-read","clipboard-write"]);
    await page.locator("#copy-email").click();
    await expect(page.locator(".copy-feedback")).toHaveText("Email address copied.");
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe("cs24b011@iittp.ac.in");
    expect(errors).toEqual([]);
  });
}

test("reduced motion, live preference change and WebGL fallback",async({page},info)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/#skills");
  await expect(page.locator("html")).not.toHaveClass(/lenis|world-live/);
  await expect(page.locator(".fold-poster")).toBeVisible();
  expect(await page.locator(".fold-poster").evaluate(img=>img instanceof HTMLImageElement && img.naturalWidth>0)).toBe(true);
  await page.locator("#hero").evaluate(el=>el.scrollIntoView());
  await page.screenshot({path:info.outputPath("reduced-motion.png")});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect(page.locator("html")).toHaveClass(/world-live/);
  await page.evaluate(()=>document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
  await expect(page.locator("html")).not.toHaveClass(/world-live/);
  await expect(page.locator(".fold-poster")).toBeVisible();
  await page.screenshot({path:info.outputPath("context-loss.png")});
  await page.locator(".hero-actions .primary").click();
  await expect(page).toHaveURL(/#projects$/);
});

test("cold start without WebGL preserves the poster, filters and deep links",async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await context.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:function(type,...args){
      return type==="webgl2"?null:original.call(this,type,...args);
    }});
  });
  const page=await context.newPage();
  await page.goto("http://127.0.0.1:4282/#projects");
  await page.getByRole("button",{name:"Software",exact:true}).tap();
  await expect(page.locator("[data-project]:visible")).toHaveCount(5);
  await page.reload();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("html")).not.toHaveClass(/world-live/);
  await expect(page.locator(".fold-poster")).toBeVisible();
  await context.close();
});

test("native HTML retains navigation, project and academic records without JavaScript",async({browser})=>{
  const page=await browser.newPage({javaScriptEnabled:false});
  await page.goto("http://127.0.0.1:4282/");
  await page.locator(".hero-actions .primary").click();
  await page.locator("#sentinel summary").click();
  await expect(page.locator("#sentinel .case-inner")).toBeVisible();
  await page.locator("#education details").last().locator("summary").click();
  await expect(page.getByText("9.7 GPA")).toBeVisible();
  await page.close();
});

test("sample Chromium frame intervals during a round trip",async({page},info)=>{
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/world-live/);
  // Let shader compilation and the adaptive quality governor settle first.
  await page.evaluate(async()=>{
    for(let i=0;i<40;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  });
  const stats=await page.evaluate(async()=>{
    const times=[];
    let last=performance.now();
    for(let i=0;i<80;i++){
      const now=await new Promise(resolve=>requestAnimationFrame(resolve));
      times.push(Number(now)-last);last=Number(now);
      window.scrollTo(0,Math.round((i<40?i:80-i)*15));
    }
    times.shift();times.sort((a,b)=>a-b);
    const gl=document.querySelector("canvas").getContext("webgl2");
    const debug=gl.getExtension("WEBGL_debug_renderer_info");
    return {mode:document.documentElement.classList.contains("world-still")?"adaptive still":"WebGL",samples:times.length,medianMs:times[39],p95Ms:times[75],renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)};
  });
  await info.attach("frame-pacing",{body:JSON.stringify(stats),contentType:"application/json"});
  console.log("Frame pacing",stats);
});

