// node tests/e2e/runner.spec.mjs で実行
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';

let srv, url, browser, page;
test.before(async () => {
  ({ srv, url } = await start());
  browser = await chromium.launch();
  page = await browser.newPage();
  await page.goto(url + 'tests/e2e/runner-harness.html');
});
test.after(async () => { await browser?.close(); srv?.close(); });

const run = opts => page.evaluate(o => RunnerHost.run(Object.assign({ container: document.getElementById('box') }, o)), opts);

test('console.log の出力が取れる', async () => {
  const r = await run({ code: 'console.log("hi", 1+2, [1,2], {a:1})', tests: [] });
  assert.equal(r.error, null);
  assert.deepEqual(r.logs.map(l => l.text), ['hi 3 [1, 2] {a: 1}']);
});
test('構文エラーには日本語の説明が付く', async () => {
  const r = await run({ code: 'let a = ;', tests: [{ name: 't', code: 'expectTrue(true)' }] });
  assert.ok(r.error, 'error がある');
  assert.match(r.error.message, /SyntaxError|Unexpected/);
  assert.ok(r.error.ja && r.error.ja.length > 0);
  assert.equal(r.tests[0].pass, false);
});
test('実行時エラーの行番号が正しい', async () => {
  const r = await run({ code: 'const a = 1;\nconst b = 2;\nfoo();', tests: [] });
  assert.equal(r.error.line, 3);
  assert.match(r.error.ja, /foo/);
});
test('無限ループは止まって LOOP_LIMIT になる', async () => {
  const r = await run({ code: 'let n = 0;\nwhile (true) { n++; }', tests: [], timeout: 5000 });
  assert.match(r.error.message, /LOOP_LIMIT/);
  assert.match(r.error.ja, /ループ/);
});
test('resolve しない Promise は時間切れになり、次は正常に動く', async () => {
  const r = await run({ code: 'function f(){ return new Promise(()=>{}); }', tests: [{ name: 'hang', code: 'await f();' }], timeout: 500 });
  assert.equal(r.timedOut, true);
  const r2 = await run({ code: 'const x = 5;', tests: [{ name: 'ok', code: 'expectEqual(x, 5)' }] });
  assert.equal(r2.timedOut, false);
  assert.equal(r2.tests[0].pass, true);
});
test('テストの合否と期待値の説明', async () => {
  const r = await run({ code: 'function add(a,b){ return a-b; }', tests: [
    { name: '1+2', code: 'expectEqual(add(1,2), 3)' },
    { name: '配列', code: 'expectEqual([1,{a:2}], [1,{a:2}])' }
  ] });
  assert.equal(r.tests[0].pass, false);
  assert.match(r.tests[0].message, /3/);
  assert.match(r.tests[0].message, /-1/);
  assert.equal(r.tests[1].pass, true);
});
test('DOM テスト(clickAll / setInput)', async () => {
  const r = await run({
    mode: 'dom',
    html: '<input id="url"><button id="add">追加</button><div id="list"></div>',
    code: `document.querySelector('#add').addEventListener('click', () => {
      const d = document.createElement('div'); d.className = 'item';
      d.textContent = document.querySelector('#url').value;
      document.querySelector('#list').append(d);
    });`,
    tests: [{ name: '3回で3つ', code: "setInput('#url','abc'); clickAll('#add', 3); expectEqual(document.querySelectorAll('.item').length, 3); expectEqual(document.querySelector('.item').textContent, 'abc');" }]
  });
  assert.equal(r.error, null);
  assert.equal(r.tests[0].pass, true, r.tests[0].message);
});
test('CSS モード:書いた CSS が反映される', async () => {
  const r = await run({
    mode: 'dom', lang: 'css',
    html: '<div id="grid"><div></div><div></div></div>',
    code: '#grid { display: grid; grid-template-columns: 1fr 1fr; }',
    tests: [{ name: 'grid', code: "expectEqual(getComputedStyle(document.querySelector('#grid')).display, 'grid')" }]
  });
  assert.equal(r.tests[0].pass, true, r.tests[0].message);
});
test('fetch で同じサイトの JSON が読める', async () => {
  const r = await run({ code: 'async function load(){ const r = await fetch("package.json"); return (await r.json()).name; }',
    tests: [{ name: 'fetch', code: "expectEqual(await load(), 'js-sync-study')" }] });
  assert.equal(r.tests[0].pass, true, r.tests[0].message);
});
test('あとから出たログは onLog で届く', async () => {
  const logs = await page.evaluate(async () => {
    const got = [];
    await RunnerHost.run({ container: document.getElementById('box'), code: 'setTimeout(() => console.log("later"), 100)', tests: [], onLog: l => got.push(l.text) });
    await new Promise(r => setTimeout(r, 400));
    return got;
  });
  assert.deepEqual(logs, ['later']);
});
test('console.log の内容を __logs で判定できる', async () => {
  const r = await run({ code: 'console.log("Hello"); console.log(1, "a");', tests: [{ name: 'logs', code: "expectEqual(__logs, ['Hello', '1 a'])" }] });
  assert.equal(r.tests[0].pass, true, r.tests[0].message);
});
test('preJs は学習者のコードより先に動く', async () => {
  const r = await run({ preJs: 'window.API = { hello: () => "hi" };', code: 'const v = API.hello();', tests: [{ name: 'v', code: "expectEqual(v, 'hi')" }] });
  assert.equal(r.error, null);
  assert.equal(r.tests[0].pass, true, r.tests[0].message);
});
