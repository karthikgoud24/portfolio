import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  timeout: 95000,
  expect: { timeout: 13000 },
  workers: 1,
  reporter: 'list',
  use: {
    actionTimeout: 14000,
    baseURL: 'http://127.0.0.1:4283',
    viewport: { width: 1366, height: 768 },
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 4283',
    url: 'http://127.0.0.1:4283',
    reuseExistingServer: false,
  },
});
