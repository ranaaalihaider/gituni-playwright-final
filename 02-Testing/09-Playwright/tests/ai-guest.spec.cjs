// AI-generated from specs/guest-explorer.md.
const { test, expect } = require('@playwright/test');

test('AI01 opens the guest explorer without a repository', { tag: '@smoke' }, async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Analyze a public repository' })).toBeVisible();
  await page.getByRole('button', { name: 'Open explorer' }).click();
  await expect(page).toHaveURL('/explore');
  await expect(page.getByRole('heading', { name: 'Guest explorer' })).toBeVisible();
  await expect(page.locator('#selection')).toHaveText('No repository selected');
});
