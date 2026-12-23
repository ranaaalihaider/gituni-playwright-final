const { test, expect, attachScreenshot } = require('./fixtures.cjs');

test('D01 finds and inspects F02 in the existing GitUni testing dashboard', { tag: '@smoke' }, async ({ page }, testInfo) => {
  await page.goto('http://127.0.0.1:41779/');
  await expect(page).toHaveTitle('GitUni / Test runner');
  await page.locator('#nav').getByRole('button', { name: /Functional/ }).click();
  await page.getByPlaceholder('Find a case, ID or requirement').fill('F02');
  await page.locator('button[data-id="F02"]').click();
  await expect(page.locator('#detail')).toContainText('Check signed-out repository access');
  await expect(page.locator('#detail')).toContainText('SEC-1');
  await attachScreenshot(page, testInfo, 'existing-dashboard.png');
});
