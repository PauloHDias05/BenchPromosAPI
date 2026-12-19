require("dotenv").config();
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  globalSetup: "./global-setup.js",
  testDir: "./tests",
  fullyParallel: false,
  reporter: "html",
  retries: 0,
  workers: 1,

  use: {
    baseURL: "https://v3.benchpromos.com.br",
    headless: false,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    actionTimeout: 10000,
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
      },
    },
  ],
});
