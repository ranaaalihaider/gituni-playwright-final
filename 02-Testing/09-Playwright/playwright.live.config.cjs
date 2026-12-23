const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './live',
  timeout: 45000,
  workers: 1,
  retries: 0,
  outputDir: '../Reports/Playwright-Live/artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: '../Reports/Playwright-Live/html', open: 'never' }],
    ['json', { outputFile: '../Reports/Playwright-Live/results.json' }]
  ],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'https://www.gituni.online',
    screenshot: 'only-on-failure',
    video: 'on',
    trace: 'retain-on-failure'
  }
});
