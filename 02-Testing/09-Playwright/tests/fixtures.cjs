const { test: base, expect } = require('@playwright/test');
const { LandingPage, ExplorerPage, LoginPage, RepositoriesPage, MetricsPage, DiagramsPage } = require('../pages/objects.cjs');

const test = base.extend({
  app: async ({ page }, use) => {
    await use({
      landing: new LandingPage(page),
      explorer: new ExplorerPage(page),
      login: new LoginPage(page),
      repositories: new RepositoriesPage(page),
      metrics: new MetricsPage(page),
      diagrams: new DiagramsPage(page)
    });
  },
  demoUser: async ({}, use) => {
    await use({ email: 'student@example.test', password: 'demo-only' });
  },
  savedSession: async ({ browser, app, demoUser, page, baseURL }, use) => {
    await app.repositories.goto();
    await app.login.signIn(demoUser);
    const storageState = await page.context().storageState();
    const context = await browser.newContext({ baseURL, storageState });
    try {
      await use(await context.newPage());
    } finally {
      await context.close();
    }
  }
});

async function attachScreenshot(page, testInfo, file) {
  const path = testInfo.outputPath(file);
  await page.screenshot({ path });
  await testInfo.attach(file, { path, contentType: 'image/png' });
}

module.exports = { test, expect, attachScreenshot };
