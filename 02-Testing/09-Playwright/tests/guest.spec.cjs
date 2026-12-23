const { test, expect, attachScreenshot } = require('./fixtures.cjs');

test.describe('Guest explorer', { tag: '@smoke' }, () => {
  test.describe.configure({ mode: 'default' });

  test.beforeAll(async ({ playwright, baseURL }) => {
    const request = await playwright.request.newContext({ baseURL });
    try {
      const response = await request.get('/');
      expect(response.ok()).toBe(true);
      expect(await response.text()).toContain('GitUni test fixture');
    } finally {
      await request.dispose();
    }
  });

  test.beforeEach(async ({ app }) => {
    await app.landing.goto();
  });

  for (const { id, repository, expected } of [
    { id: 'G01', repository: '', expected: 'No repository selected' },
    { id: 'G02', repository: 'https://github.com/example/course', expected: 'https://github.com/example/course' }
  ]) {
    test(id + ' opens explorer with the selected input', async ({ page, app }, testInfo) => {
      await expect(app.landing.error).toBeHidden();
      await app.landing.explore(repository);
      await expect(page).toHaveURL(/\/explore/);
      await expect(app.explorer.heading).toBeVisible();
      await expect(app.explorer.selection).toHaveText(expected);
      if (id === 'G01' && testInfo.project.name === 'chromium') {
        await attachScreenshot(page, testInfo, 'guest-explorer.png');
      }
    });
  }

  test('G03 rejects a non-GitHub repository URL', { tag: '@regression' }, async ({ page, app }) => {
    await app.landing.explore('https://example.org/course');
    await expect(app.landing.error).toBeVisible();
    await expect(app.landing.error).toHaveText('Enter a GitHub repository URL.');
    await expect(page).toHaveURL('/');
  });
});
