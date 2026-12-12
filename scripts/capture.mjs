import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const address = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4282';
const output = '.local-qa/evidence';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const sizes = [
    [1366, 768],
    [390, 844],
    [768, 1024],
    [1920, 1080],
    [2560, 1440],
    [3840, 2160],
    [844, 390],
    [2560, 1080],
  ];
  await page.goto(address);
  await page.waitForSelector('html[data-rendered]');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const id of width < 1600 && height >= 768
      ? ['home', 'about', 'projects', 'crossing', 'skills', 'journey', 'laboratory', 'contact']
      : ['home', 'projects']) {
      await page.locator('#' + id).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(id === 'home' ? 1300 : 950);
      const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (excess > 1) errors.push([width, id, excess]);
      await page.screenshot({
        path: output + '/' + width + 'x' + height + '-' + id + '.png',
        timeout: 30000,
      });
    }
    console.log(width, height, await page.locator('canvas').getAttribute('data-stats'));
  }
  console.log('Errors', errors);
  await writeFile(output + '/errors.json', JSON.stringify(errors));
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
