const { test, expect } = require('@playwright/test');
const { attachScreenshot } = require('../tests/fixtures.cjs');

test.describe('Live GitUni guest workflows', { tag: '@smoke' }, () => {
  test('LF01 opens the live explorer without submitting a repository', async ({ page }, testInfo) => {
    const response = await page.goto('/', { waitUntil: 'load' });
    expect(response?.ok()).toBe(true);

    const repository = page.getByRole('textbox', { name: 'GitHub repository URL' });
    const submit = page.locator('form').filter({ has: repository }).getByRole('button', { name: /analy[sz]e/i });
    await expect(repository).toBeEditable();
    await repository.fill('');
    await expect(submit).toBeEnabled();
    await submit.click();

    await expect(page).toHaveURL((url) => url.pathname === '/explore' && !url.searchParams.has('repo'));
    await expect(page.getByText(/Analyze Public Repo/i).first()).toBeVisible();
    await attachScreenshot(page, testInfo, 'live-explorer.png');
  });

  test('LF02 redirects a signed-out visitor to the live sign-in page', async ({ page }, testInfo) => {
    await page.goto('/repositories', { waitUntil: 'domcontentloaded' });

    await expect(page).toHaveURL((url) => url.pathname === '/login');
    await expect(page.locator('#login-email')).toBeVisible();
    await attachScreenshot(page, testInfo, 'live-sign-in.png');
  });
});
