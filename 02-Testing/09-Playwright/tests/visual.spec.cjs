const { test, expect, attachScreenshot } = require('./fixtures.cjs');

test('V01 matches the approved guest landing baseline', { tag: '@visual' }, async ({ page, app }, testInfo) => {
  await app.landing.goto();
  await expect(app.landing.card).toHaveScreenshot('guest-landing.png', { animations: 'disabled', maxDiffPixels: 0 });
  await attachScreenshot(page, testInfo, 'desktop-landing.png');
});
