const config = require('./playwright.config.cjs');

module.exports = {
  ...config,
  testIgnore: [],
  projects: [{ ...config.projects[0], testIgnore: /responsive\.spec\.cjs/ }],
  reporter: 'line',
  outputDir: '../Reports/Playwright/agent-artifacts'
};
