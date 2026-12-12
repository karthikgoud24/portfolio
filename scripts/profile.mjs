import { chromium } from 'playwright';

const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
});
const address = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4282';
try {
  for (const path of ['/', '/explore']) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.addInitScript(() => {
      window.measures = { lcp: 0, cls: 0, events: [], longTasks: [] };
      const { measures } = window;
      for (const type of ['largest-contentful-paint', 'layout-shift', 'event', 'longtask']) {
        new PerformanceObserver((entries) => {
          for (const entry of entries.getEntries()) {
            if (type === 'largest-contentful-paint') measures.lcp = entry.startTime;
            if (type === 'layout-shift' && !entry.hadRecentInput) measures.cls += entry.value;
            if (type === 'event' && entry.interactionId) measures.events.push(entry.duration);
            if (type === 'longtask') measures.longTasks.push(entry.duration);
          }
        }).observe({ type, buffered: true, durationThreshold: 16 });
      }
    });
    await page.goto(address + path);
    await page.waitForTimeout(3400);
    console.log(
      path,
      'initial',
      await page.evaluate(() => ({
        ...window.measures,
        transfer: performance
          .getEntriesByType('resource')
          .reduce(
            (sum, r) => sum + r.transferSize,
            performance.getEntriesByType('navigation')[0].transferSize,
          ),
        renderer: (() => {
          const gl = document.querySelector('canvas')?.getContext('webgl2');
          return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL);
        })(),
      })),
    );
    if (path === '/') {
      await page.getByLabel('Graphics settings').click();
      await page.keyboard.press('Escape');
    } else await page.locator('nav a[href="#projects"]').click();
    const session = await page.context().newCDPSession(page);
    for (let pass = 0; pass < 3; pass++) {
      const result = await page.evaluate(async () => {
        const frames = [];
        const distance = document.documentElement.scrollHeight - innerHeight;
        let previous = 0;
        for (let j = 0; j <= 180; j++) {
          const frame = await new Promise(requestAnimationFrame);
          if (previous) frames.push(frame - previous);
          previous = frame;
          window.scrollTo({ top: distance * (1 - Math.abs(j / 90 - 1)), behavior: 'instant' });
        }
        frames.sort((a, b) => a - b);
        return {
          median: frames[90],
          p95: frames[171],
          fps: 180000 / frames.reduce((a, b) => a + b, 0),
          stats: document.querySelector('canvas')?.dataset.stats,
        };
      });
      await session.send('HeapProfiler.collectGarbage');
      console.log(
        path,
        'pass',
        pass + 1,
        result,
        await page.evaluate(() => performance.memory.usedJSHeapSize),
      );
    }
    console.log(
      'interaction durations (ms, 16 ms reporting floor)',
      await page.evaluate(() => window.measures.events),
    );
    await page.close();
  }
} finally {
  await browser.close();
}
