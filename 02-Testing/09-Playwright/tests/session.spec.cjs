const { test, expect, attachScreenshot } = require('./fixtures.cjs');
const { RepositoriesPage } = require('../pages/objects.cjs');

test.describe('Authentication and analysis', { tag: '@regression' }, () => {
  test('S01 redirects a signed-out visitor and opens the saved workspace after sign-in', async ({ page, app, demoUser }, testInfo) => {
    await app.repositories.goto();
    await expect(app.login.heading).toBeVisible();
    await expect(page).toHaveURL('/login');
    await app.login.signIn(demoUser);
    await expect(app.repositories.heading).toBeVisible();
    await attachScreenshot(page, testInfo, 'signed-in-workspace.png');
  });

  test('S02 restores a session and invalidates it on sign-out', async ({ savedSession }) => {
    const repositories = new RepositoriesPage(savedSession);
    await repositories.goto();
    await expect(repositories.heading).toBeVisible();
    await repositories.signOut.click();
    await expect(savedSession).toHaveURL('/login');
    await repositories.goto();
    await expect(savedSession).toHaveURL('/login');
  });

  test('N01 displays a mocked analysis score and opens its diagram', { tag: '@api' }, async ({ page, app, demoUser }, testInfo) => {
    await app.repositories.goto();
    await app.login.signIn(demoUser);
    await page.route('**/api/analysis/summary', (route) => route.fulfill({
      status: 200, json: { repository: 'course/sample', score: 97 }
    }));
    const [response] = await Promise.all([
      page.waitForResponse((result) => result.url().endsWith('/api/analysis/summary') && result.request().method() === 'GET'),
      app.repositories.metrics.click()
    ]);
    expect(response.status()).toBe(200);
    await expect(app.metrics.status).toHaveText('course/sample scored 97');
    await attachScreenshot(page, testInfo, 'mocked-metrics.png');
    await app.metrics.diagrams.click();
    await expect(app.diagrams.heading).toBeVisible();
  });

  test('N02 displays an unavailable state when the intercepted summary fails', { tag: '@api' }, async ({ page, app, demoUser }) => {
    await app.repositories.goto();
    await app.login.signIn(demoUser);
    await page.route('**/api/analysis/summary', (route) => route.fulfill({ status: 503, json: { error: 'Fixture unavailable' } }));
    await app.repositories.metrics.click();
    await expect(app.metrics.status).toHaveText('Summary unavailable');
  });
});
