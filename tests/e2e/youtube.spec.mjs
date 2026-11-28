// ネット接続が必要なテスト:第6章の模範解答を本物の YouTube プレイヤーで動かす
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { start } from './server.mjs';
const require = createRequire(import.meta.url);

test('第6章 練習7 の模範解答:2窓を作り、同期と±1秒が動く', { timeout: 90000 }, async () => {
  global.window = { CHAPTERS: [] };
  require('../../chapters/ch06.js');
  const ex = window.CHAPTERS[0].exercises.find((e) => e.id === 'ch06-ex07');
  const { srv, url } = await start();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.goto(url + 'tests/e2e/runner-harness.html');
  const result = await page.evaluate(async (ex) => {
    const box = document.getElementById('box');
    await RunnerHost.run({ container: box, code: ex.solution, html: ex.html, css: ex.css, mode: 'youtube', tests: [], timeout: 3000 });
    const w = box.querySelector('iframe').contentWindow;
    const getEntries = () => { try { return w.eval('entries'); } catch (e) { return null; } };
    const start = Date.now();
    while (!((getEntries() || []).length === 2) && Date.now() - start < 40000) await new Promise((r) => setTimeout(r, 300));
    if ((getEntries() || []).length !== 2) return { ready: false, logs: w.__logs };
    const [a, b] = getEntries();
    a.player.mute(); b.player.mute();
    w.document.querySelector('#play').click();
    await new Promise((r) => setTimeout(r, 3000));
    a.player.seekTo(100, true);
    await new Promise((r) => setTimeout(r, 1500));
    w.document.querySelector('#sync').click();
    await new Promise((r) => setTimeout(r, 1500));
    const diff1 = a.player.getCurrentTime() - b.player.getCurrentTime();
    w.document.querySelector('#b-plus').click();
    await new Promise((r) => setTimeout(r, 1000));
    w.document.querySelector('#sync').click();
    await new Promise((r) => setTimeout(r, 1500));
    const diff2 = a.player.getCurrentTime() - b.player.getCurrentTime();
    return { ready: true, diff1, diff2, offset: b.offset, logs: w.__logs };
  }, ex);
  await browser.close(); srv.close();
  console.log(result);
  assert.equal(result.ready, true, 'プレイヤーが準備できませんでした');
  assert.ok(Math.abs(result.diff1 - 30) < 0.8, '同期後の差 ' + result.diff1);
  assert.equal(result.offset, 29);
  // diff2(微調整後の再同期)はヘッドレス環境では動画が再生されず getCurrentTime が更新されないため確認しない。
  // 計算は ch06-ex06 の自動判定(にせものプレイヤー)で確認している。
});
