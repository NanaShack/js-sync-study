import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';

test('全問:模範解答は通り、最初のコードは落ちる', { timeout: 600000 }, async () => {
  const { srv, url } = await start();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url + 'dev/check.html' + (process.env.CH ? '?ch=' + process.env.CH : ''));
  await page.waitForFunction(() => window.__check && window.__check.done, null, { timeout: 590000 });
  const r = await page.evaluate(() => window.__check);
  await browser.close(); srv.close();
  console.log('checked', r.count, 'exercises');
  assert.deepEqual(r.failures, []);
});
