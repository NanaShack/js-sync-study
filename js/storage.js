/*
 * storage.js — 進み具合と書いたコードを localStorage に保存する
 *
 * 保存するデータ(キー "jssync:v1")の形:
 * {
 *   version: 1,
 *   progress: { "ch04-ex02": { status: "cleared"|"tried", clearedAt, hintsOpened } },
 *   code: { "ch04-ex02": "..." },
 *   chapterRead: { "ch04": true },
 *   settings: { fontSize: 15 },
 *   updatedAt: "ISO形式の時刻"
 * }
 *
 * localStorage が使えない環境(プライベートブラウズなど)でも、
 * メモリ上に持つだけで動き続けます(available が false になる)。
 */
(function (root) {
  'use strict';

  var KEY = 'jssync:v1';

  function empty() {
    return { version: 1, progress: {}, code: {}, chapterRead: {}, settings: { fontSize: 15 }, updatedAt: null };
  }

  function isValid(obj) {
    return obj && typeof obj === 'object' && obj.version === 1 &&
      obj.progress && typeof obj.progress === 'object' &&
      obj.code && typeof obj.code === 'object';
  }

  function normalize(obj) {
    var base = empty();
    base.progress = obj.progress || {};
    base.code = obj.code || {};
    base.chapterRead = obj.chapterRead || {};
    base.settings = Object.assign(base.settings, obj.settings || {});
    base.updatedAt = obj.updatedAt || null;
    return base;
  }

  var RANK = { tried: 1, cleared: 2 };

  function createStorage(ls) {
    var available = true;
    var state = empty();
    try {
      var raw = ls.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (isValid(parsed)) state = normalize(parsed);
      }
      // 書き込みもできるか確かめる
      ls.setItem(KEY + ':test', '1');
      ls.removeItem(KEY + ':test');
    } catch (e) {
      available = false;
    }

    function persist() {
      state.updatedAt = new Date().toISOString();
      if (!available) return;
      try { ls.setItem(KEY, JSON.stringify(state)); }
      catch (e) { available = false; api.available = false; if (api.onUnavailable) api.onUnavailable(e); }
    }

    var api = {
      available: available,
      onUnavailable: null,
      load: function () { return state; },
      save: function (next) { state = normalize(next); persist(); },
      getCode: function (exId) { return state.code[exId]; },
      setCode: function (exId, code) { state.code[exId] = code; persist(); },
      removeCode: function (exId) { delete state.code[exId]; persist(); },
      getProgress: function (exId) { return state.progress[exId] || {}; },
      setProgress: function (exId, patch) {
        var cur = state.progress[exId] || {};
        var next = Object.assign({}, cur, patch);
        // 一度クリアしたものは「挑戦中」に戻さない
        if (cur.status === 'cleared' && patch.status === 'tried') {
          next.status = 'cleared';
        }
        if (cur.hintsOpened != null && patch.hintsOpened != null) {
          next.hintsOpened = Math.max(cur.hintsOpened, patch.hintsOpened);
        }
        state.progress[exId] = next;
        persist();
      },
      setChapterRead: function (chId) { state.chapterRead[chId] = true; persist(); },
      setSetting: function (k, v) { state.settings[k] = v; persist(); },
      exportJSON: function () {
        return JSON.stringify(Object.assign({ app: 'js-sync-study', exportedAt: new Date().toISOString() }, state), null, 2);
      },
      importJSON: function (text, mode) {
        var obj;
        try { obj = JSON.parse(text); }
        catch (e) { return { ok: false, error: 'JSONとして読めませんでした。書き出したファイルの中身をそのまま貼り付けてください。' }; }
        if (!isValid(obj)) {
          return { ok: false, error: 'このアプリで書き出したデータではないようです。' };
        }
        var incoming = normalize(obj);
        if (mode === 'merge') {
          var merged = normalize(JSON.parse(JSON.stringify(state)));
          Object.keys(incoming.progress).forEach(function (id) {
            var a = merged.progress[id] || {};
            var b = incoming.progress[id] || {};
            var ra = RANK[a.status] || 0, rb = RANK[b.status] || 0;
            var winner;
            if (rb > ra) winner = b;
            else if (ra > rb) winner = a;
            else winner = (b.clearedAt || '') > (a.clearedAt || '') ? b : a;
            merged.progress[id] = Object.assign({}, winner, {
              hintsOpened: Math.max(a.hintsOpened || 0, b.hintsOpened || 0)
            });
          });
          // コードは、読み込むデータのほうが新しければそちらを使う
          var incomingNewer = (incoming.updatedAt || '') >= (state.updatedAt || '');
          Object.keys(incoming.code).forEach(function (id) {
            if (!(id in merged.code) || incomingNewer) merged.code[id] = incoming.code[id];
          });
          Object.keys(incoming.chapterRead).forEach(function (id) { merged.chapterRead[id] = true; });
          state = merged;
        } else {
          state = incoming;
        }
        persist();
        return { ok: true };
      }
    };
    return api;
  }

  root.createStorage = createStorage;
  if (typeof module !== 'undefined' && module.exports) module.exports = { createStorage: createStorage, KEY: KEY };
})(typeof window !== 'undefined' ? window : globalThis);
