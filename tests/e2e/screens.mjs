// node tests/e2e/screens.mjs <出力フォルダ> [ハッシュ...]  スクリーンショットを撮る
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';
import { routeCdn } from './cdn.mjs';
const out = process.argv[2] || '/tmp';
const hashes = process.argv.slice(3).length ? process.argv.slice(3) : ['#/', '#/ch/1', '#/ch/1/ex/3'];
const { srv, url } = await start();
const browser = await chromium.launch();
for (const [name, vp, scheme] of [['pc', { width: 1280, height: 860 }, 'light'], ['phone', { width: 390, height: 844 }, 'light'], ['pcdark', { width: 1280, height: 860 }, 'dark']]) {
  const ctx = await browser.newContext({ viewport: vp, colorScheme: scheme });
  const page = await ctx.newPage();
  await routeCdn(page);
  for (const h of hashes) {
    await page.goto(url + h);
    await page.waitForTimeout(400);
    const file = `${out}/${name}-${h.replace(/[#/]+/g, '_')}.png`;
    await page.screenshot({ path: file, fullPage: name === 'phone' });
    console.log(file);
  }
  await ctx.close();
}
await browser.close(); srv.close();
