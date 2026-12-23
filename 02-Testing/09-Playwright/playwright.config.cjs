const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testIgnore: /seed\.spec\.ts/,
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: '../Reports/Playwright/html', open: 'never' }],
    ['json', { outputFile: '../Reports/Playwright/results.json' }]
  ],
  outputDir: '../Reports/Playwright/artifacts',
  use: {
    baseURL: 'http://127.0.0.1:41889',
    screenshot: 'only-on-failure',
    video: 'on',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: [/responsive\.spec\.cjs/, /seed\.spec\.ts/] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /(?:^|[\\/])(?:ai-guest|guest)\.spec\.cjs$/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testMatch: /(?:^|[\\/])(?:ai-guest|guest)\.spec\.cjs$/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /responsive\.spec\.cjs/ },
    { name: 'codegen', use: { ...devices['Desktop Chrome'] }, testDir: './evidence', testMatch: 'codegen-recording.spec.ts' }
  ],
  webServer: [{
    command: 'node fixture/server.cjs',
    url: 'http://127.0.0.1:41889/',
    reuseExistingServer: !process.env.CI
  }, {
    command: 'node ../Run/server.cjs',
    url: 'http://127.0.0.1:41779/',
    reuseExistingServer: !process.env.CI
  }],
  snapshotPathTemplate: '{testDir}/baselines/{projectName}-{platform}/{arg}{ext}'
});
