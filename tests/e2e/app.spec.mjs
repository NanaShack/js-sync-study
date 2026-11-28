import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';
import { routeCdn } from './cdn.mjs';

const FIXTURE = `window.CHAPTERS.push({ id: 'ch01', title: 'テスト章', goal: 'ゴール', parts: ['data'],
  sections: [{ type: 'text', html: '<p>解説</p>' }, { type: 'example', code: 'console.log(1+1)' }],
  exercises: [{ id: 'ch01-ex01', title: '足し算', prompt: '<p>add を作る</p>', starter: 'function add(a, b) {\\n  \\n}\\n',
    tests: [{ name: '1+2', code: 'expectEqual(add(1,2),3)' }], hints: ['h1', 'h2'], solution: 'function add(a,b){return a+b}' }],
  connection: '<p>つながり</p>' });`;

let srv, url, browser;
test.before(async () => { ({ srv, url } = await start()); browser = await chromium.launch(); });
test.after(async () => { await browser?.close(); srv?.close(); });

async function newPage(opts = {}) {
  const { noCdn, ...ctxOpts } = opts;
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  if (!opts.noCdn) await routeCdn(page);
  await page.route('**/chapters/ch0*.js', r => {
    if (r.request().url().endsWith('/ch01.js')) return r.fulfill({ contentType: 'text/javascript', body: FIXTURE });
    return r.fulfill({ contentType: 'text/javascript', body: '' });
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  return { ctx, page, errors };
}

const typeCode = (page, code) => page.evaluate(c => {
  const cm = document.querySelector('#editor .CodeMirror');
  if (cm) cm.CodeMirror.setValue(c); else { const t = document.querySelector('#editor textarea'); t.value = c; t.dispatchEvent(new Event('input')); }
}, code);

test('ホーム → 章 → 問題、書いたコードは再読み込み後も残る', async () => {
  const { ctx, page, errors } = await newPage();
  await page.goto(url);
  await page.getByRole('link', { name: /テスト章/ }).click();
  await page.waitForSelector('.chapter');
  await page.getByRole('link', { name: /足し算/ }).click();
  await page.waitForSelector('#editor .CodeMirror');
  await typeCode(page, 'function add(a, b) { return a - b; }');
  await page.waitForTimeout(1300);
  await page.reload();
  await page.waitForSelector('#editor .CodeMirror');
  const v = await page.evaluate(() => document.querySelector('#editor .CodeMirror').CodeMirror.getValue());
  assert.equal(v, 'function add(a, b) { return a - b; }');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('答え合わせで✕→◯、クリアすると進み具合に反映', async () => {
  const { ctx, page } = await newPage();
  await page.goto(url + '#/ch/1/ex/1');
  await page.waitForSelector('#editor .CodeMirror');
  await typeCode(page, 'function add(a, b) { return a - b; }');
  await page.click('#judge-btn');
  await page.waitForSelector('#results:not([hidden])');
  assert.match(await page.textContent('#results'), /✕/);
  await typeCode(page, 'function add(a, b) { return a + b; }');
  await page.click('#judge-btn');
  await page.waitForSelector('#results.is-ok');
  assert.match(await page.textContent('#status-pill'), /クリア/);
  // 模範解答が見えるようになる
  assert.match(await page.textContent('#solution-box'), /return a\+b/);
  await page.goto(url + '#/');
  await page.waitForSelector('.track');
  assert.match(await page.textContent('.track'), /1 \/ 1/);
  assert.equal(await page.locator('.hero-map .am-data.is-lit').count(), 1);
  await ctx.close();
});

test('ヒントは段階的に開き、全部開くと模範解答が見える', async () => {
  const { ctx, page } = await newPage();
  await page.goto(url + '#/ch/1/ex/1');
  await page.waitForSelector('#hint-btn');
  assert.equal(await page.locator('.hint').count(), 0);
  await page.click('#hint-btn');
  assert.equal(await page.locator('.hint').count(), 1);
  assert.match(await page.textContent('#solution-box'), /クリアするか/);
  await page.click('#hint-btn');
  assert.equal(await page.locator('.hint').count(), 2);
  assert.match(await page.textContent('#solution-box'), /return a\+b/);
  await ctx.close();
});

test('例題を実行すると出力が出る', async () => {
  const { ctx, page } = await newPage();
  await page.goto(url + '#/ch/1');
  await page.click('[data-run-example]');
  await page.waitForSelector('.example .log');
  assert.equal((await page.textContent('.example .log')).trim(), '2');
  await ctx.close();
});

test('iPhone 幅で横スクロールが出ない', async () => {
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 } });
  for (const h of ['#/', '#/ch/1', '#/ch/1/ex/1', '#/review', '#/settings']) {
    await page.goto(url + h);
    await page.waitForTimeout(150);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 0, h + ' で ' + over + 'px はみ出し');
  }
  await ctx.close();
});

test('localStorage が使えなくても動き、バナーが出る', async () => {
  const { ctx, page, errors } = await newPage();
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('SecurityError'); } });
  });
  await page.goto(url + '#/ch/1/ex/1');
  await page.waitForSelector('#editor .CodeMirror');
  assert.equal(await page.isVisible('#banner'), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('書き出し → 別の端末で読み込み', async () => {
  const a = await newPage();
  await a.page.goto(url + '#/ch/1/ex/1');
  await a.page.waitForSelector('#editor .CodeMirror');
  await typeCode(a.page, 'function add(a,b){ return a+b }');
  await a.page.click('#run-btn');
  await a.page.waitForSelector('.output .muted, .output .log');
  const json = await a.page.evaluate(() => window.__app.store.exportJSON());
  const b = await newPage();
  await b.page.goto(url + '#/settings');
  await b.page.fill('#import-text', '{broken');
  await b.page.click('#import-btn');
  assert.match(await b.page.textContent('#import-msg'), /読めません/);
  await b.page.fill('#import-text', json);
  await b.page.click('#import-btn');
  assert.match(await b.page.textContent('#import-msg'), /読み込みました/);
  await b.page.goto(url + '#/ch/1/ex/1');
  await b.page.waitForSelector('#editor .CodeMirror');
  const v = await b.page.evaluate(() => document.querySelector('#editor .CodeMirror').CodeMirror.getValue());
  assert.equal(v, 'function add(a,b){ return a+b }');
  await a.ctx.close(); await b.ctx.close();
});

test('CodeMirror が読み込めなくても textarea で書ける', async () => {
  const { ctx, page, errors } = await newPage({ noCdn: true });
  await page.route('https://cdnjs.cloudflare.com/**', r => r.abort());
  await page.goto(url + '#/ch/1/ex/1');
  await page.waitForSelector('#editor textarea.fallback-editor');
  await page.fill('#editor textarea', 'function add(a,b){return a+b}');
  await page.click('#judge-btn');
  await page.waitForSelector('#results.is-ok');
  assert.deepEqual(errors, []);
  await ctx.close();
});
