/*
 * runner-guest.js — runner.html の中で動く側
 * 親ページ(学習アプリ)から受け取ったコードを実行し、
 * console の出力・エラー・テスト結果を親ページに送り返します。
 */
(function () {
  'use strict';
  var parentWin = window.parent;
  var runId = null;
  var firstError = null;
  var realConsole = {};

  function send(msg) {
    msg.source = 'jssync-runner';
    msg.runId = runId;
    try { parentWin.postMessage(msg, '*'); } catch (e) { /* ignore */ }
  }

  // ---- 値を読みやすい文字列にする ----
  function fmt(v, depth, seen) {
    depth = depth || 0;
    seen = seen || [];
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    var t = typeof v;
    if (t === 'string') return depth === 0 ? v : JSON.stringify(v);
    if (t === 'number' || t === 'boolean' || t === 'bigint') return String(v);
    if (t === 'symbol') return v.toString();
    if (t === 'function') return 'ƒ ' + (v.name || '(無名関数)') + '()';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : 'Date(' + v.toISOString() + ')';
    if (typeof Element !== 'undefined' && v instanceof Element) {
      return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + (v.className && typeof v.className === 'string' ? '.' + v.className.trim().split(/\s+/).join('.') : '') + '>';
    }
    if (seen.indexOf(v) >= 0) return '[循環参照]';
    if (depth > 4) return Array.isArray(v) ? '[…]' : '{…}';
    seen = seen.concat([v]);
    if (Array.isArray(v)) {
      return '[' + v.map(function (x) { return fmt(x, depth + 1, seen); }).join(', ') + ']';
    }
    if (v instanceof Map) {
      return 'Map(' + v.size + ') {' + Array.from(v).map(function (kv) { return fmt(kv[0], depth + 1, seen) + ' => ' + fmt(kv[1], depth + 1, seen); }).join(', ') + '}';
    }
    if (v instanceof Set) {
      return 'Set(' + v.size + ') {' + Array.from(v).map(function (x) { return fmt(x, depth + 1, seen); }).join(', ') + '}';
    }
    if (typeof Promise !== 'undefined' && v instanceof Promise) return 'Promise {…}';
    var keys = Object.keys(v);
    var name = v.constructor && v.constructor !== Object && v.constructor.name ? v.constructor.name + ' ' : '';
    return name + '{' + keys.map(function (k) {
      var key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      return key + ': ' + fmt(v[k], depth + 1, seen);
    }).join(', ') + '}';
  }
  window.__fmt = fmt;

  // 判定用:console.log で出した文字列を記録しておく
  window.__logs = [];

  ['log', 'info', 'warn', 'error', 'table'].forEach(function (level) {
    realConsole[level] = console[level] ? console[level].bind(console) : function () {};
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      realConsole[level].apply(null, args);
      if (level === 'log' || level === 'info') window.__logs.push(args.map(function (a) { return fmt(a); }).join(' '));
      send({ type: 'log', level: level === 'table' ? 'log' : level, text: args.map(function (a) { return fmt(a); }).join(' ') });
    };
  });

  function reportError(message, line, col) {
    var err = { message: String(message).replace(/^Uncaught\s+/, ''), line: line || null, col: col || null };
    if (!firstError) firstError = err;
    send({ type: 'error', error: err });
  }

  window.addEventListener('error', function (ev) {
    // 画像などの読み込みエラーは無視
    if (ev.target && ev.target !== window) return;
    var msg = ev.error && ev.error.name ? ev.error.name + ': ' + ev.error.message : ev.message;
    reportError(msg, ev.lineno, ev.colno);
  });
  window.addEventListener('unhandledrejection', function (ev) {
    var r = ev.reason;
    var msg = r && r.name ? r.name + ': ' + r.message : String(r);
    reportError('(Promise) ' + msg, null, null);
  });

  // ---- 判定用の関数 ----
  function deepEqual(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a === 'number' && typeof b === 'number') return false;
    if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) return false;
    for (var i = 0; i < ka.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[i])) return false;
      if (!deepEqual(a[ka[i]], b[ka[i]])) return false;
    }
    return true;
  }
  function show(v) { return typeof v === 'string' ? JSON.stringify(v) : fmt(v, 1); }

  window.expectEqual = function (actual, expected, label) {
    if (!deepEqual(actual, expected)) {
      throw new Error((label ? label + ':' : '') + '期待した値 ' + show(expected) + ' / 実際の値 ' + show(actual));
    }
  };
  window.expectTrue = function (cond, msg) {
    if (!cond) throw new Error(msg || '条件を満たしていません');
  };
  window.expectClose = function (actual, expected, tol, label) {
    tol = tol == null ? 0.5 : tol;
    if (typeof actual !== 'number' || Math.abs(actual - expected) > tol) {
      throw new Error((label ? label + ':' : '') + '期待した値 ' + expected + '(±' + tol + ')/ 実際の値 ' + show(actual));
    }
  };
  window.expectFunction = function (name) {
    var f;
    try { f = (0, eval)(name); } catch (e) { f = undefined; }
    if (typeof f !== 'function') throw new Error('関数 ' + name + ' が見つかりません。名前を問題文どおりにしましょう');
    return f;
  };
  window.expectElement = function (sel) {
    var el = document.querySelector(sel);
    if (!el) throw new Error('要素 ' + sel + ' が見つかりません');
    return el;
  };
  window.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  window.waitFor = function (fn, ms, msg) {
    ms = ms || 1500;
    var start = Date.now();
    return new Promise(function (resolve, reject) {
      (function tick() {
        var v;
        try { v = fn(); } catch (e) { v = false; }
        if (v) return resolve(v);
        if (Date.now() - start > ms) return reject(new Error(msg || '待っても条件を満たしませんでした'));
        setTimeout(tick, 20);
      })();
    });
  };
  window.clickAll = function (sel, n) {
    var el = window.expectElement(sel);
    for (var i = 0; i < (n == null ? 1 : n); i++) el.click();
  };
  window.setInput = function (sel, value) {
    var el = window.expectElement(sel);
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  window.captureLogs = function () {
    // テスト中の console.log を集める
    var out = [];
    var orig = console.log;
    console.log = function () { out.push(Array.prototype.map.call(arguments, function (a) { return fmt(a); }).join(' ')); };
    return { logs: out, stop: function () { console.log = orig; return out; } };
  };

  var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

  async function runTests(tests) {
    var results = [];
    for (var i = 0; i < tests.length; i++) {
      var t = tests[i];
      if (firstError && !t.allowError) {
        results.push({ name: t.name, pass: false, message: 'コードにエラーがあるため判定できません' });
        continue;
      }
      try {
        await new AsyncFunction(t.code)();
        results.push({ name: t.name, pass: true, message: '' });
      } catch (e) {
        var m = e && e.message ? e.message : String(e);
        if (e && e.name && e.name !== 'Error') m = e.name + ': ' + m;
        results.push({ name: t.name, pass: false, message: m });
      }
    }
    return results;
  }

  window.addEventListener('message', async function (ev) {
    var d = ev.data;
    if (!d || d.target !== 'jssync-runner' || d.type !== 'run') return;
    runId = d.runId;
    firstError = null;
    if (d.html) document.body.innerHTML = d.html;
    if (d.css) {
      var st0 = document.createElement('style');
      st0.textContent = d.css;
      document.head.appendChild(st0);
    }
    if (d.preJs) {
      // 練習用の準備コード(にせもののAPIなど)を、学習者のコードより先に実行する
      var s0 = document.createElement('script');
      s0.textContent = d.preJs;
      document.body.appendChild(s0);
    }
    var lang = d.lang || 'js';
    if (lang === 'css') {
      var st = document.createElement('style');
      st.textContent = d.code;
      document.head.appendChild(st);
    } else if (lang === 'html') {
      document.body.innerHTML = d.code;
    } else {
      var guarded;
      try { guarded = window.loopGuard(d.code); } catch (e) { guarded = d.code; }
      var s = document.createElement('script');
      s.textContent = guarded;
      document.body.appendChild(s);
    }
    if (d.extraJs) {
      var s2 = document.createElement('script');
      s2.textContent = d.extraJs;
      document.body.appendChild(s2);
    }
    // 少し待って、すぐ終わる非同期処理の結果を待つ
    await new Promise(function (r) { setTimeout(r, 0); });
    var results = await runTests(d.tests || []);
    send({ type: 'done', tests: results, error: firstError });
  });

  send({ type: 'ready' });
})();
