const { resolve } = require('node:path');
const { readFile } = require('node:fs/promises');
const { setTimeout: delay } = require('node:timers/promises');
const { chromium } = require('@playwright/test');

// Use Playwright's Codegen recorder with a headless browser for repeatable evidence.
process.env.PWTEST_CLI_HEADLESS = '1';

async function main() {
  const browser = await chromium.launch();
  const outputFile = resolve('evidence/codegen-recording.spec.ts');
  try {
    const context = await browser.newContext();
    await context._showRecorder({ language: 'playwright-test', mode: 'recording', outputFile, handleSIGINT: false });
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:41889/');
    const bounds = await page.getByRole('button', { name: 'Open explorer' }).boundingBox();
    await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.waitForURL('**/explore');
    for (let attempt = 0; attempt < 25; attempt++) {
      const recorded = await readFile(outputFile, 'utf8').catch(() => '');
      if (recorded.includes('Open explorer') && recorded.includes('.click()')) {
        console.log('Playwright Codegen recorded the guest explorer click.');
        return;
      }
      await delay(200);
    }
    throw new Error('Codegen output did not contain the guest click');
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
