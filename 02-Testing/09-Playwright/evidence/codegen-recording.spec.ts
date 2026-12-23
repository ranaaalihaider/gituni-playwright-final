import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://127.0.0.1:41889/');
  await page.getByRole('button', { name: 'Open explorer' }).click();
});