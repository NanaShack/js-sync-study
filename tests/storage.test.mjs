import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createStorage } = require('../js/storage.js');

function memLS() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), _m: m };
}
function brokenLS() {
  return { getItem() { throw new Error('SecurityError'); }, setItem() { throw new Error('QuotaExceeded'); }, removeItem() { throw new Error('x'); } };
}

test('コードを保存して読み出せる', () => {
  const ls = memLS();
  const s = createStorage(ls);
  s.setCode('ch01-ex01', 'let a = 1;');
  assert.equal(createStorage(ls).getCode('ch01-ex01'), 'let a = 1;');
  assert.ok(ls._m.has('jssync:v1'));
});
test('localStorage が例外を投げても動く(available=false)', () => {
  const s = createStorage(brokenLS());
  assert.equal(s.available, false);
  s.setCode('a', 'x');
  assert.equal(s.getCode('a'), 'x');
});
test('setProgress はマージする', () => {
  const s = createStorage(memLS());
  s.setProgress('e1', { status: 'tried' });
  s.setProgress('e1', { hintsOpened: 2 });
  assert.deepEqual(s.load().progress.e1, { status: 'tried', hintsOpened: 2 });
});
test('cleared は tried で上書きされない', () => {
  const s = createStorage(memLS());
  s.setProgress('e1', { status: 'cleared', clearedAt: '2026-01-01T00:00:00Z' });
  s.setProgress('e1', { status: 'tried' });
  assert.equal(s.load().progress.e1.status, 'cleared');
});
test('壊れた JSON の読み込みは失敗して状態を変えない', () => {
  const s = createStorage(memLS());
  s.setCode('e1', 'keep');
  const r = s.importJSON('{oops', 'overwrite');
  assert.equal(r.ok, false);
  assert.ok(r.error);
  assert.equal(s.getCode('e1'), 'keep');
});
test('別アプリの JSON は拒否する', () => {
  const s = createStorage(memLS());
  s.setCode('e1', 'keep');
  assert.equal(s.importJSON('{"foo":1}', 'overwrite').ok, false);
  assert.equal(s.getCode('e1'), 'keep');
});
test('書き出し→読み込み(上書き)で元に戻る', () => {
  const a = createStorage(memLS());
  a.setCode('e1', 'code1');
  a.setProgress('e1', { status: 'cleared', clearedAt: '2026-02-01T00:00:00Z' });
  const b = createStorage(memLS());
  b.setCode('e2', 'other');
  assert.equal(b.importJSON(a.exportJSON(), 'overwrite').ok, true);
  assert.equal(b.getCode('e1'), 'code1');
  assert.equal(b.getCode('e2'), undefined);
});
test('統合(merge)は進み具合の良いほう・新しいほうを残す', () => {
  const a = createStorage(memLS());
  a.setProgress('e1', { status: 'cleared', clearedAt: '2026-03-01T00:00:00Z' });
  a.setCode('e1', 'fromA');
  const b = createStorage(memLS());
  b.setProgress('e1', { status: 'tried' });
  b.setCode('e2', 'fromB');
  b.setCode('e1', 'fromB-e1');
  const old = JSON.parse(a.exportJSON()); old.updatedAt = '2000-01-01T00:00:00.000Z';
  assert.equal(b.importJSON(JSON.stringify(old), 'merge').ok, true);
  let st = b.load();
  assert.equal(st.progress.e1.status, 'cleared');
  assert.equal(st.code.e2, 'fromB');
  assert.equal(st.code.e1, 'fromB-e1', '読み込むデータが古ければ手元のコードを残す');
  const newer = JSON.parse(a.exportJSON()); newer.updatedAt = '2099-01-01T00:00:00.000Z';
  b.importJSON(JSON.stringify(newer), 'merge');
  assert.equal(b.load().code.e1, 'fromA', '読み込むデータが新しければそちらのコード');
});
