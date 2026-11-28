// gas/Code.gs.example が第7章の練習4のテストと同じ動きをするか
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load() {
  const calls = [];
  const ctx = {
    YouTube: { Videos: { list(part, opts) {
      calls.push([part, opts]);
      if (opts.id.includes('eeeeeeeeee5')) throw new Error('quota');
      return { items: opts.id.split(',').map((id) => ({ id, snippet: { title: 'T' + id, channelTitle: 'C' },
        ...(id === 'dddddddddd4' ? {} : { liveStreamingDetails: { actualStartTime: 'S' + id } }) })) };
    } } },
    ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput(s) { return { s, m: null, setMimeType(m) { this.m = m; return this; }, getContent() { return this.s; } }; } },
    Logger: { log() {} }
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(new URL('../gas/Code.gs.example', import.meta.url), 'utf8'), ctx);
  return { ctx, calls };
}

test('ids を受け取って items を返す', () => {
  const { ctx, calls } = load();
  const out = ctx.doGet({ parameter: { ids: 'aaaaaaaaaa1, dddddddddd4,bad,aaaaaaaaaa1' } });
  assert.equal(out.m, 'application/json');
  const data = JSON.parse(out.getContent());
  assert.equal(data.ok, true);
  assert.deepEqual(data.items.map((i) => [i.id, i.actualStartTime]), [['aaaaaaaaaa1', 'Saaaaaaaaaa1'], ['dddddddddd4', null]]);
  assert.deepEqual(JSON.parse(JSON.stringify(calls[0])), ['snippet,liveStreamingDetails', { id: 'aaaaaaaaaa1,dddddddddd4' }]);
});
test('ids がなければエラー、YouTube は呼ばない', () => {
  const { ctx, calls } = load();
  assert.deepEqual(JSON.parse(ctx.doGet({ parameter: {} }).getContent()), { ok: false, error: 'ids が指定されていません' });
  assert.deepEqual(JSON.parse(ctx.doGet(undefined).getContent()).ok, false);
  assert.equal(calls.length, 0);
});
test('YouTube の失敗も JSON で返す', () => {
  const { ctx } = load();
  const data = JSON.parse(ctx.doGet({ parameter: { ids: 'eeeeeeeeee5' } }).getContent());
  assert.equal(data.ok, false);
  assert.match(data.error, /quota/);
});
