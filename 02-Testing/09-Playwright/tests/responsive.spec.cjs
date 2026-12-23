const { test, expect, attachScreenshot } = require('./fixtures.cjs');

test('R01 fits the guest form into the mobile viewport and completes navigation', { tag: '@regression' }, async ({ page, app }, testInfo) => {
  await app.landing.goto();
  const viewport = page.viewportSize();
  expect(viewport.width).toBeLessThan(500);
  const button = await app.landing.open.boundingBox();
  expect(button.x).toBeGreaterThanOrEqual(0);
  expect(button.x + button.width).toBeLessThanOrEqual(viewport.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
  await attachScreenshot(page, testInfo, 'mobile-landing.png');
  await app.landing.explore();
  await expect(app.explorer.heading).toBeVisible();
});
