import { test } from './fixtures.cjs';

test('fixture seed for Playwright agent exploration', async ({ app }) => {
  await app.landing.goto();
});
