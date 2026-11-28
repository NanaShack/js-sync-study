/*
 * runner-host.js — 学習アプリ側。runner.html を iframe で開いてコードを実行させる
 *
 * 使い方:
 *   const result = await RunnerHost.run({ code, tests, mode, container });
 *   result = { logs: [{level, text}], error: null | {message, line, ja}, tests: [{name, pass, message}], timedOut }
 */
(function (root) {
  'use strict';

  var ERRORS_JA = [
    [/LOOP_LIMIT/, function () { return 'ループが多すぎるので止めました。終わらないループ(無限ループ)になっていないか、条件が変わっていくか確認しましょう。'; }],
    [/(\S+) is not defined/, function (m) { return '「' + m[1] + '」という変数や関数が見つかりません。スペル(大文字・小文字も)と、宣言しているかを確認しましょう。'; }],
    [/Cannot access '([^']+)' before initialization/, function (m) { return '「' + m[1] + '」を宣言する前に使っています。const / let の行より後で使いましょう。'; }],
    [/(\S+) is not a function/, function (m) { return '「' + m[1] + '」は関数ではないので ( ) で呼び出せません。名前のまちがいや、中身が何になっているかを確認しましょう。'; }],
    [/Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '([^']+)'\))?/, function (m) {
      return m[1] + ' の中身(' + (m[2] ? '.' + m[2] : 'プロパティ') + ')を読もうとしました。その手前の値が ' + m[1] + ' になっています。querySelector で要素が見つかっていない、配列の範囲外を読んでいる、などがよくある原因です。';
    }],
    [/Cannot set propert(?:y|ies) of (undefined|null)/, function (m) { return m[1] + ' にプロパティを設定しようとしました。その手前の値が ' + m[1] + ' になっていないか確認しましょう。'; }],
    [/Assignment to constant variable/, function () { return 'const で宣言した変数に、あとから別の値を入れようとしました。変える必要があるなら let を使いましょう。'; }],
    [/has already been declared/, function () { return '同じ名前の変数を2回宣言しています。2回目の const / let を消しましょう。'; }],
    [/is not iterable/, function () { return 'for...of などで繰り返せない値を繰り返そうとしました。配列になっているか確認しましょう。'; }],
    [/Unexpected end of input/, function () { return 'コードが途中で終わっています。{ } や ( ) の閉じ忘れがないか確認しましょう。'; }],
    [/Unexpected token|Unexpected identifier|Unexpected string|Unexpected number|missing \) after|Invalid or unexpected token/, function () {
      return '文法のまちがいがあります。その行の近くで、カッコや , ; の過不足、全角の記号・スペースが混ざっていないかを確認しましょう。';
    }],
    [/JSON/, function () { return 'JSONとして読めない文字列を JSON.parse しようとしました。中身を console.log で確認しましょう。'; }],
    [/Failed to fetch|NetworkError|Load failed/, function () { return '通信に失敗しました。URLのまちがい、ネット接続、相手のサーバーの設定(公開範囲など)を確認しましょう。'; }],
    [/await is only valid/, function () { return 'await は async をつけた関数の中でしか使えません。'; }]
  ];

  function errorJa(message) {
    message = String(message || '');
    for (var i = 0; i < ERRORS_JA.length; i++) {
      var m = message.match(ERRORS_JA[i][0]);
      if (m) return ERRORS_JA[i][1](m);
    }
    return '';
  }

  var counter = 0;
  var current = null; // { iframe, listener }

  function cleanup() {
    if (!current) return;
    window.removeEventListener('message', current.listener);
    if (current.iframe && current.iframe.parentNode) current.iframe.parentNode.removeChild(current.iframe);
    current = null;
  }

  function run(opts) {
    cleanup();
    var runId = 'r' + (++counter) + '-' + Date.now();
    var container = opts.container || document.body;
    var visible = opts.mode === 'dom' || opts.mode === 'youtube';
    var iframe = document.createElement('iframe');
    iframe.className = 'runner-frame' + (visible ? ' is-visible' : '');
    iframe.title = '実行結果の画面';
    iframe.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture');
    if (!visible) {
      iframe.setAttribute('aria-hidden', 'true');
      iframe.style.cssText = 'position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none;';
    }
    var timeout = opts.timeout || 2000;
    var result = { logs: [], error: null, tests: [], timedOut: false };

    return new Promise(function (resolve) {
      var finished = false;
      var timer = null;
      function finish() {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        if (result.error) result.error.ja = errorJa(result.error.message);
        resolve(result);
      }
      var listener = function (ev) {
        if (ev.source !== iframe.contentWindow) return;
        var d = ev.data;
        if (!d || d.source !== 'jssync-runner') return;
        if (d.type === 'ready') {
          iframe.contentWindow.postMessage({
            target: 'jssync-runner', type: 'run', runId: runId,
            code: opts.code || '', lang: opts.lang || 'js', html: opts.html || '', css: opts.css || '',
            extraJs: opts.extraJs || '', preJs: opts.preJs || '', tests: opts.tests || []
          }, '*');
          timer = setTimeout(function () {
            result.timedOut = true;
            if (!result.tests.length && opts.tests && opts.tests.length) {
              result.tests = opts.tests.map(function (t) { return { name: t.name, pass: false, message: '時間切れ(終わらない処理があります)' }; });
            }
            finish();
          }, timeout);
          return;
        }
        if (d.runId !== runId) return;
        if (d.type === 'log') {
          var log = { level: d.level, text: d.text };
          if (!finished) result.logs.push(log);
          if (opts.onLog) opts.onLog(log, finished);
        } else if (d.type === 'error') {
          var err = Object.assign({}, d.error, { ja: errorJa(d.error.message) });
          if (!result.error) result.error = err;
          if (finished && opts.onError) opts.onError(err);
        } else if (d.type === 'done') {
          result.tests = d.tests || [];
          if (d.error && !result.error) result.error = d.error;
          finish();
        }
      };
      current = { iframe: iframe, listener: listener };
      window.addEventListener('message', listener);
      iframe.src = (root.RunnerHost.runnerUrl || 'runner.html') + '?t=' + Date.now();
      container.appendChild(iframe);
    });
  }

  root.RunnerHost = { run: run, errorJa: errorJa, stop: cleanup, runnerUrl: 'runner.html' };
})(window);
