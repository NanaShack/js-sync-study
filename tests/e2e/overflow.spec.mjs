// 実際の教材の全ページで、iPhone 幅の横はみ出しがないか
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';
import { routeCdn } from './cdn.mjs';

test('全ページ 390px 幅で横スクロールなし・エラーなし', { timeout: 300000 }, async () => {
  const { srv, url } = await start();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await routeCdn(page);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  const list = await page.evaluate(() => window.__app.chapters.map((c) => [parseInt(c.id.slice(2), 10), c.exercises.length]));
  const hashes = ['#/', '#/review', '#/settings'];
  for (const [n, k] of list) { hashes.push(`#/ch/${n}`); for (let i = 1; i <= k; i++) hashes.push(`#/ch/${n}/ex/${i}`); }
  const bad = [];
  for (const h of hashes) {
    await page.goto(url + h);
    await page.waitForTimeout(80);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) bad.push(`${h}: ${over}px`);
  }
  await browser.close(); srv.close();
  console.log('checked', hashes.length, 'pages');
  assert.deepEqual(bad, []);
  assert.deepEqual(errors.filter((e) => !/youtube|YT/.test(e)), []);
});
