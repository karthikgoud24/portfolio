import {defineConfig} from "@playwright/test";

export default defineConfig({
  testDir:"./tests",
  timeout:120000,
  expect:{timeout:15000},
  workers:1,
  reporter:"list",
  use:{
    baseURL:"http://127.0.0.1:4282",
    viewport:{width:1440,height:900},
    launchOptions:{args:["--enable-unsafe-swiftshader"]},
    screenshot:"only-on-failure"
  },
  webServer:{
    command:"npm run preview -- --port 4282 --strictPort",
    url:"http://127.0.0.1:4282",
    reuseExistingServer:false
  }
});

