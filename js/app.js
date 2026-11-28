/*
 * app.js — 学習アプリ本体(画面の切り替えと表示)
 *
 * URL の # 以降で表示する画面を決めます(ハッシュルーティング)。
 *   #/              ホーム(章の一覧)
 *   #/ch/4          第4章
 *   #/ch/4/ex/2     第4章の練習問題2
 *   #/review        復習
 *   #/settings      保存と設定
 */
(function () {
  'use strict';

  // ---------- 準備 ----------
  var ls = null;
  try { ls = window.localStorage; } catch (e) { ls = null; }
  var store = window.createStorage(ls || { getItem: function () { throw new Error('no'); }, setItem: function () { throw new Error('no'); }, removeItem: function () {} });

  var chapters = (window.CHAPTERS || []).filter(function (c) { return c && c.id; })
    .sort(function (a, b) { return a.id < b.id ? -1 : 1; });

  var main = document.getElementById('main');
  var banner = document.getElementById('banner');

  function showStorageBanner() {
    banner.hidden = false;
    banner.textContent = 'このブラウザでは保存ができません(プライベートブラウズなど)。書いたコードはページを閉じると消えます。';
  }
  if (!store.available) showStorageBanner();
  store.onUnavailable = showStorageBanner;

  applyFontSize();

  // ---------- 小さな道具 ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function chNum(ch) { return parseInt(ch.id.replace(/\D/g, ''), 10); }
  function findChapter(n) { return chapters.filter(function (c) { return chNum(c) === n; })[0]; }
  function exStatus(exId) { return store.getProgress(exId).status || ''; }
  function chapterStats(ch) {
    var total = (ch.exercises || []).length;
    var cleared = (ch.exercises || []).filter(function (e) { return exStatus(e.id) === 'cleared'; }).length;
    return { total: total, cleared: cleared, done: total > 0 && cleared === total };
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  function applyFontSize() {
    var fs = store.load().settings.fontSize || 15;
    document.documentElement.style.setProperty('--code-size', fs + 'px');
  }
  function debounce(fn, ms) {
    var t;
    return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); };
  }
  function statusLabel(s) {
    return s === 'cleared' ? 'クリア' : s === 'tried' ? '挑戦中' : '未着手';
  }

  // ---------- 最終アプリの地図 ----------
  // 章ごとに、最終アプリのどの部分を作るか
  var PART_NAMES = {
    host: 'GitHub Pagesで公開',
    data: '動画リストのデータ',
    input: 'URL入力と追加・削除',
    grid: 'プレイヤー枠の並び',
    time: '開始時刻のずれの計算',
    fetch: 'データの受け取り',
    player: '一括操作と±1秒',
    gas: 'GASのWebアプリ'
  };

  function appMap(litParts, focusParts) {
    litParts = litParts || [];
    focusParts = focusParts || [];
    function cls(p) {
      return 'part' + (litParts.indexOf(p) >= 0 ? ' is-lit' : '') + (focusParts.indexOf(p) >= 0 ? ' is-focus' : '');
    }
    var offsets = ['+0秒', '+12秒', '−3秒', '+41秒'];
    return '' +
      '<figure class="appmap" aria-label="最終アプリの完成図">' +
      '<div class="am-window ' + cls('host') + '" data-part="host">' +
        '<div class="am-urlbar"><span class="am-dot"></span><span class="am-dot"></span><span class="am-dot"></span><span class="am-url">あなた.github.io/sync-player</span></div>' +
        '<div class="am-body">' +
          '<div class="am-input ' + cls('input') + '" data-part="input"><span class="am-field">https://youtube.com/live/…</span><span class="am-btn">追加</span></div>' +
          '<div class="am-grid ' + cls('grid') + '" data-part="grid">' +
            offsets.map(function (o, i) {
              return '<div class="am-cell"><span class="am-play" aria-hidden="true"></span>' +
                '<span class="am-off ' + cls('time') + '" data-part="time">' + o + '</span>' +
                '<span class="am-del ' + cls('input') + '">×</span></div>';
            }).join('') +
          '</div>' +
          '<div class="am-controls ' + cls('player') + '" data-part="player"><span>▶ 一括再生</span><span>❚❚ 一括停止</span><span>−1秒</span><span>+1秒</span></div>' +
          '<div class="am-data ' + cls('data') + '" data-part="data"><code>[{ id, start }, …]</code></div>' +
        '</div>' +
      '</div>' +
      '<div class="am-wire ' + cls('fetch') + '" data-part="fetch"><span>fetch → JSON</span></div>' +
      '<div class="am-gas ' + cls('gas') + '" data-part="gas"><b>GAS</b><span>doGet → YouTube Data API</span></div>' +
      '</figure>';
  }

  function litPartsFromProgress() {
    var lit = [];
    chapters.forEach(function (ch) {
      if (chapterStats(ch).done) (ch.parts || []).forEach(function (p) { if (lit.indexOf(p) < 0) lit.push(p); });
    });
    return lit;
  }

  // ---------- ホーム ----------
  function nextExercise() {
    for (var i = 0; i < chapters.length; i++) {
      var exs = chapters[i].exercises || [];
      for (var j = 0; j < exs.length; j++) {
        if (exStatus(exs[j].id) !== 'cleared') return { ch: chapters[i], index: j };
      }
    }
    return null;
  }

  function renderHome() {
    var lit = litPartsFromProgress();
    var next = nextExercise();
    var allEx = 0, allCleared = 0;
    chapters.forEach(function (c) { var s = chapterStats(c); allEx += s.total; allCleared += s.cleared; });

    var resume = next
      ? '<a class="btn btn-primary" href="#/ch/' + chNum(next.ch) + '/ex/' + (next.index + 1) + '">続きから:第' + chNum(next.ch) + '章 ' + esc(next.ch.exercises[next.index].title) + '</a>'
      : '<a class="btn btn-primary" href="#/ch/8">全問クリア。第8章で組み立てよう</a>';

    var list = chapters.map(function (ch) {
      var s = chapterStats(ch);
      var pct = s.total ? Math.round(s.cleared / s.total * 100) : 0;
      return '<li class="track' + (s.done ? ' is-done' : '') + '">' +
        '<a href="#/ch/' + chNum(ch) + '">' +
          '<span class="track-no">第' + chNum(ch) + '章</span>' +
          '<span class="track-title">' + esc(ch.title) + '</span>' +
          '<span class="track-goal">' + esc(ch.goal || '') + '</span>' +
          '<span class="track-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></span>' +
          '<span class="track-count">' + s.cleared + ' / ' + s.total + ' 問</span>' +
        '</a></li>';
    }).join('');

    main.innerHTML =
      '<section class="hero">' +
        '<div class="hero-text">' +
          '<h1>同時再生アプリを、<br>自分の手で<br>書けるようになる。</h1>' +
          '<p>右の図が、最後に自分で作るアプリです。章をクリアするたびに、その章で書けるようになった部分が点灯します。</p>' +
          '<div class="hero-actions">' + resume + '</div>' +
          '<p class="hero-meta">クリアした問題 ' + allCleared + ' / ' + allEx + '</p>' +
        '</div>' +
        '<div class="hero-map">' + appMap(lit, []) + '</div>' +
      '</section>' +
      '<section class="tracks"><h2>章の一覧</h2><ol class="track-list">' + list + '</ol></section>';
  }

  // ---------- 章のページ ----------
  function renderSection(sec, idx, ch) {
    if (sec.type === 'example') {
      var id = ch.id + '-sx' + idx;
      return '<div class="example" data-example="' + idx + '">' +
        '<div class="example-head"><span class="tag">例題</span>' + (sec.title ? '<b>' + esc(sec.title) + '</b>' : '') + '</div>' +
        (sec.runnable === false
          ? '<pre><code data-lang="' + esc(sec.lang || 'js') + '">' + esc(sec.code) + '</code></pre>'
          : '<div class="editor-host small" id="' + id + '"></div>' +
            '<div class="row"><button class="btn btn-run" data-run-example="' + idx + '">実行</button><span class="hint-text">書きかえて試してOK(保存はされません)</span></div>' +
            '<div class="preview-host"></div><div class="output" hidden></div>') +
        (sec.note ? '<div class="example-note">' + sec.note + '</div>' : '') +
        '</div>';
    }
    return '<div class="prose">' + (sec.html || '') + '</div>';
  }

  function renderChapter(n) {
    var ch = findChapter(n);
    if (!ch) return renderNotFound();
    store.setChapterRead(ch.id);
    var idx = chapters.indexOf(ch);
    var prev = chapters[idx - 1], next = chapters[idx + 1];

    var exList = (ch.exercises || []).map(function (ex, i) {
      var st = exStatus(ex.id);
      return '<li class="ex-item is-' + (st || 'new') + '"><a href="#/ch/' + n + '/ex/' + (i + 1) + '">' +
        '<span class="ex-mark" aria-hidden="true"></span>' +
        '<span class="ex-title">' + (i + 1) + '. ' + esc(ex.title) + '</span>' +
        '<span class="ex-status">' + statusLabel(st) + '</span></a></li>';
    }).join('');

    main.innerHTML =
      '<article class="chapter">' +
        '<header class="chapter-head">' +
          '<p class="crumb"><a href="#/">章の一覧</a> / 第' + n + '章</p>' +
          '<h1><span class="ch-no">第' + n + '章</span>' + esc(ch.title) + '</h1>' +
          (ch.goal ? '<p class="goal"><b>この章のゴール</b>' + esc(ch.goal) + '</p>' : '') +
          (ch.toc ? '<ol class="toc">' + ch.toc.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' : '') +
        '</header>' +
        '<div class="sections">' + (ch.sections || []).map(function (s, i) { return renderSection(s, i, ch); }).join('') + '</div>' +
        '<section class="ex-section"><h2>練習問題</h2><ol class="ex-list">' + exList + '</ol></section>' +
        '<section class="connection">' +
          '<h2>最終アプリとのつながり</h2>' +
          '<div class="connection-body">' +
            '<div class="prose">' + (ch.connection || '') +
              ((ch.parts || []).length ? '<p class="parts-line">この章で作れるようになる部分:' + ch.parts.map(function (p) { return '<span class="part-chip">' + esc(PART_NAMES[p] || p) + '</span>'; }).join('') + '</p>' : '') +
            '</div>' +
            appMap(litPartsFromProgress(), ch.parts || []) +
          '</div>' +
        '</section>' +
        '<nav class="pager">' +
          (prev ? '<a href="#/ch/' + chNum(prev) + '">← 第' + chNum(prev) + '章 ' + esc(prev.title) + '</a>' : '<span></span>') +
          (next ? '<a href="#/ch/' + chNum(next) + '">第' + chNum(next) + '章 ' + esc(next.title) + ' →</a>' : '<span></span>') +
        '</nav>' +
      '</article>';

    // 例題のエディタ
    (ch.sections || []).forEach(function (sec, i) {
      if (sec.type !== 'example' || sec.runnable === false) return;
      var box = main.querySelector('[data-example="' + i + '"]');
      var ed = window.Editor.create(box.querySelector('.editor-host'), { value: sec.code, lang: sec.lang || 'js', onRun: go });
      var btn = box.querySelector('[data-run-example]');
      function go() {
        runInto(box, { code: ed.getValue(), lang: sec.lang, html: sec.html, css: sec.css, mode: sec.mode, tests: [], timeout: sec.timeout });
      }
      btn.addEventListener('click', go);
    });
    window.Editor.highlightAll(main);
  }

  // 実行して、出力欄に結果を書く
  function runInto(box, opts, onDone) {
    var out = box.querySelector('.output');
    var preview = box.querySelector('.preview-host');
    out.hidden = false;
    out.innerHTML = '<p class="muted">実行中…</p>';
    var lines = [];
    function paint() {
      out.innerHTML = lines.length ? lines.join('') : '<p class="muted">(出力はありません。console.log(…) で表示できます)</p>';
    }
    function errLine(err) {
      return '<div class="log log-error"><b>エラー' + (err.line ? '(' + err.line + '行目)' : '') + '</b> ' + esc(err.message) +
        (err.ja ? '<div class="ja">' + esc(err.ja) + '</div>' : '') + '</div>';
    }
    opts.container = preview;
    opts.onLog = function (log, late) {
      if (!late) return;
      lines.push('<div class="log log-' + log.level + '">' + esc(log.text) + '</div>');
      paint();
    };
    opts.onError = function (err) { lines.push(errLine(err)); paint(); };
    return window.RunnerHost.run(opts).then(function (r) {
      lines = r.logs.map(function (l) { return '<div class="log log-' + l.level + '">' + esc(l.text) + '</div>'; });
      if (r.error) lines.push(errLine(r.error));
      if (r.timedOut) lines.push('<div class="log log-warn">時間切れ:終わらない処理(await したまま返ってこない、など)があります。</div>');
      paint();
      if (onDone) onDone(r);
      return r;
    });
  }

  // ---------- 練習問題のページ ----------
  function renderExercise(n, m) {
    var ch = findChapter(n);
    if (!ch) return renderNotFound();
    var ex = (ch.exercises || [])[m - 1];
    if (!ex) return renderNotFound();
    var prog = store.getProgress(ex.id);
    var hints = ex.hints || [];
    var hasEditor = !ex.noEditor;
    var hasTests = (ex.tests || []).length > 0;
    var hasChecklist = (ex.checklist || []).length > 0;
    var saved = store.getCode(ex.id);
    var code = saved != null ? saved : (ex.starter || '');
    var exs = ch.exercises;

    main.innerHTML =
      '<article class="exercise">' +
        '<div class="ex-grid">' +
          '<div class="ex-left">' +
            '<p class="crumb"><a href="#/">章の一覧</a> / <a href="#/ch/' + n + '">第' + n + '章 ' + esc(ch.title) + '</a> / 練習' + m + '</p>' +
            '<h1>' + esc(ex.title) + '</h1>' +
            '<p class="status-line"><span class="status-pill is-' + (prog.status || 'new') + '" id="status-pill">' + statusLabel(prog.status) + '</span>' +
              (ex.mode === 'youtube' || ex.mode === 'manual' ? '<span class="muted">自分でチェックして判定する問題</span>' : '') + '</p>' +
            '<div class="prose prompt">' + (ex.prompt || '') + '</div>' +
            (hasChecklist ? '<fieldset class="checklist"><legend>できたらチェック</legend>' +
              ex.checklist.map(function (c, i) {
                var on = (prog.checks || [])[i] ? ' checked' : '';
                return '<label><input type="checkbox" data-check="' + i + '"' + on + '> <span>' + c + '</span></label>';
              }).join('') + '</fieldset>' : '') +
            '<section class="hints"><h2>ヒント</h2><div id="hint-list"></div>' +
              (hints.length ? '<button class="btn" id="hint-btn"></button>' : '<p class="muted">この問題にヒントはありません。</p>') +
            '</section>' +
            '<section class="solution"><h2>模範解答</h2><div id="solution-box"></div></section>' +
          '</div>' +
          '<div class="ex-right">' +
            (hasEditor ?
              '<div class="editor-wrap"><div class="editor-head"><span>' + ({ css: 'CSS', html: 'HTML' }[ex.lang] || 'JavaScript') + '</span><span class="muted" id="save-state"></span></div>' +
              '<div class="editor-host" id="editor"></div></div>' +
              '<div class="row actions">' +
                '<button class="btn btn-run" id="run-btn">実行</button>' +
                (hasTests ? '<button class="btn btn-primary" id="judge-btn">答え合わせ</button>' : '') +
                '<button class="btn btn-quiet" id="reset-btn">最初のコードに戻す</button>' +
                '<span class="kbd-hint">Ctrl+Enterで実行</span>' +
              '</div>' +
              '<div class="preview-host"></div>' +
              '<div class="output" hidden></div>' +
              '<div class="results" id="results" hidden></div>'
              : '<div class="no-editor"><p>この問題は、自分のPCで手を動かして進めます。終わったら左のチェックを付けましょう。</p></div>') +
          '</div>' +
        '</div>' +
        '<nav class="pager">' +
          (m > 1 ? '<a href="#/ch/' + n + '/ex/' + (m - 1) + '">← 練習' + (m - 1) + '</a>' : '<a href="#/ch/' + n + '">← 第' + n + '章の解説</a>') +
          (m < exs.length ? '<a href="#/ch/' + n + '/ex/' + (m + 1) + '">練習' + (m + 1) + ' →</a>' : '<a href="#/ch/' + n + '#connection">章のまとめへ →</a>') +
        '</nav>' +
      '</article>';

    var box = main.querySelector('.ex-right');
    var editor = null;
    var saveState = document.getElementById('save-state');

    if (hasEditor) {
      var saveLater = debounce(function (v) {
        store.setCode(ex.id, v);
        if (saveState) saveState.textContent = store.available ? '保存しました' : '';
      }, 1000);
      editor = window.Editor.create(document.getElementById('editor'), {
        value: code, lang: ex.lang || 'js', onRun: function () { doRun(false); },
        onChange: function (v) { if (saveState) saveState.textContent = '編集中…'; saveLater(v); }
      });
      document.getElementById('run-btn').addEventListener('click', function () { doRun(false); });
      var jb = document.getElementById('judge-btn');
      if (jb) jb.addEventListener('click', function () { doRun(true); });
      document.getElementById('reset-btn').addEventListener('click', function () {
        if (!confirm('書いたコードを消して、最初の状態に戻しますか?')) return;
        editor.setValue(ex.starter || '');
        store.setCode(ex.id, ex.starter || '');
        toast('最初のコードに戻しました');
      });
    }

    function doRun(judge) {
      var v = editor.getValue();
      store.setCode(ex.id, v); // 固まっても消えないように、実行前に保存
      if (!prog.status) { store.setProgress(ex.id, { status: 'tried' }); prog = store.getProgress(ex.id); updatePill(); }
      var results = document.getElementById('results');
      results.hidden = true;
      runInto(box, {
        code: v, lang: ex.lang || 'js', html: ex.html, css: ex.css, mode: ex.mode, extraJs: ex.extraJs, preJs: ex.setup,
        tests: judge ? ex.tests : [], timeout: ex.timeout || (judge ? 4000 : 2000)
      }, function (r) {
        if (!judge) return;
        var ok = r.tests.length > 0 && r.tests.every(function (t) { return t.pass; });
        results.hidden = false;
        results.innerHTML =
          '<h3>' + (ok ? 'すべて正解。クリアです!' : r.tests.filter(function (t) { return t.pass; }).length + ' / ' + r.tests.length + ' 個のチェックを通過') + '</h3>' +
          '<ul>' + r.tests.map(function (t) {
            return '<li class="' + (t.pass ? 'pass' : 'fail') + '"><span class="mark" aria-label="' + (t.pass ? '正解' : '不正解') + '">' + (t.pass ? '◯' : '✕') + '</span>' +
              '<span>' + esc(t.name) + (t.pass ? '' : '<small>' + esc(t.message) + '</small>') + '</span></li>';
          }).join('') + '</ul>';
        results.className = 'results ' + (ok ? 'is-ok' : 'is-ng');
        if (ok) markCleared();
      });
    }

    function markCleared() {
      var first = prog.status !== 'cleared';
      store.setProgress(ex.id, { status: 'cleared', clearedAt: new Date().toISOString() });
      prog = store.getProgress(ex.id);
      updatePill();
      renderSolution();
      if (first) celebrate();
    }

    function updatePill() {
      var p = document.getElementById('status-pill');
      p.className = 'status-pill is-' + (prog.status || 'new');
      p.textContent = statusLabel(prog.status);
    }

    // チェックリスト
    Array.prototype.forEach.call(main.querySelectorAll('[data-check]'), function (cb) {
      cb.addEventListener('change', function () {
        var checks = Array.prototype.map.call(main.querySelectorAll('[data-check]'), function (c) { return c.checked; });
        store.setProgress(ex.id, { checks: checks, status: prog.status || 'tried' });
        prog = store.getProgress(ex.id);
        var allChecked = checks.every(Boolean);
        if (allChecked && !hasTests) markCleared();
        else updatePill();
      });
    });

    // ヒント
    var hintList = document.getElementById('hint-list');
    var hintBtn = document.getElementById('hint-btn');
    var opened = Math.min(prog.hintsOpened || 0, hints.length);
    function paintHints() {
      hintList.innerHTML = hints.slice(0, opened).map(function (h, i) {
        return '<div class="hint"><span class="hint-no">ヒント' + (i + 1) + '</span><div class="prose">' + h + '</div></div>';
      }).join('');
      window.Editor.highlightAll(hintList);
      if (hintBtn) {
        if (opened >= hints.length) { hintBtn.hidden = true; }
        else {
          var labels = ['方針', '使う道具', 'コードの一部'];
          hintBtn.textContent = 'ヒント' + (opened + 1) + 'を見る(' + (labels[opened] || '追加') + ')';
        }
      }
    }
    if (hintBtn) hintBtn.addEventListener('click', function () {
      opened++;
      store.setProgress(ex.id, { hintsOpened: opened, status: prog.status || 'tried' });
      prog = store.getProgress(ex.id);
      updatePill();
      paintHints();
      renderSolution();
    });
    paintHints();

    // 模範解答
    function renderSolution() {
      var sb = document.getElementById('solution-box');
      if (!ex.solution && !ex.explain) { sb.innerHTML = '<p class="muted">この問題には模範解答はありません。</p>'; return; }
      var unlocked = prog.status === 'cleared' || opened >= hints.length;
      if (!unlocked) {
        sb.innerHTML = '<p class="muted">クリアするか、ヒントをすべて開くと見られます。</p><button class="btn btn-quiet" id="peek-btn">それでも今見る</button>';
        document.getElementById('peek-btn').addEventListener('click', function () {
          if (confirm('模範解答を見ますか?先にヒントを使うと、自分で考える練習になります。')) showSolution(sb);
        });
        return;
      }
      showSolution(sb);
    }
    function showSolution(sb) {
      sb.innerHTML =
        (ex.solution ? '<pre><code data-lang="' + esc(ex.lang || 'js') + '">' + esc(ex.solution) + '</code></pre>' : '') +
        (ex.explain ? '<div class="prose">' + ex.explain + '</div>' : '') +
        (ex.solution && hasEditor ? '<button class="btn btn-quiet" id="compare-btn">自分のコードと並べて見る</button><div id="compare"></div>' : '');
      window.Editor.highlightAll(sb);
      var cb = document.getElementById('compare-btn');
      if (cb) cb.addEventListener('click', function () {
        var c = document.getElementById('compare');
        c.innerHTML = '<div class="compare"><div><h4>自分のコード</h4><pre><code>' + esc(editor.getValue()) + '</code></pre></div>' +
          '<div><h4>模範解答</h4><pre><code>' + esc(ex.solution) + '</code></pre></div></div>';
        window.Editor.highlightAll(c);
      });
    }
    renderSolution();
    window.Editor.highlightAll(main.querySelector('.ex-left'));
  }

  function celebrate() {
    toast('クリア!進み具合に記録しました');
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var layer = document.createElement('div');
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 28; i++) {
      var s = document.createElement('i');
      s.style.left = (Math.random() * 100) + '%';
      s.style.animationDelay = (Math.random() * 0.3) + 's';
      s.style.background = ['var(--sync)', 'var(--offset)', 'var(--ink-soft)'][i % 3];
      s.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 1600);
  }

  // ---------- 復習 ----------
  function renderReview() {
    var body = chapters.map(function (ch) {
      var n = chNum(ch);
      var items = (ch.exercises || []).map(function (ex, i) {
        var p = store.getProgress(ex.id);
        var mine = store.getCode(ex.id);
        return '<details class="rv-item is-' + (p.status || 'new') + '">' +
          '<summary><span class="ex-mark" aria-hidden="true"></span><span class="rv-title">' + (i + 1) + '. ' + esc(ex.title) + '</span>' +
          '<span class="rv-meta">' + statusLabel(p.status) + (p.hintsOpened ? '・ヒント' + p.hintsOpened + '段階' : '') + '</span></summary>' +
          '<div class="rv-body">' +
            '<div class="prose prompt">' + (ex.prompt || '') + '</div>' +
            (mine != null && !ex.noEditor ? '<h4>自分のコード</h4><pre><code data-lang="' + esc(ex.lang || 'js') + '">' + esc(mine) + '</code></pre>' : '') +
            (ex.solution ? (p.status === 'cleared' || (p.hintsOpened || 0) >= (ex.hints || []).length
              ? '<h4>模範解答</h4><pre><code data-lang="' + esc(ex.lang || 'js') + '">' + esc(ex.solution) + '</code></pre>' + (ex.explain ? '<div class="prose">' + ex.explain + '</div>' : '')
              : '<p class="muted">模範解答はクリア後に表示されます。</p>') : '') +
            '<p><a class="btn btn-quiet" href="#/ch/' + n + '/ex/' + (i + 1) + '">この問題を開く</a></p>' +
          '</div></details>';
      }).join('');
      return '<section class="rv-chapter"><h2><a href="#/ch/' + n + '">第' + n + '章 ' + esc(ch.title) + '</a></h2>' + items + '</section>';
    }).join('');
    main.innerHTML = '<article class="review"><h1>復習</h1>' +
      '<p class="lead">自分が書いたコードと模範解答を見返せます。PCで解いた内容をiPhoneで見るには、「保存と設定」から書き出して、iPhoneで読み込みます。</p>' +
      body + '</article>';
  }

  // ---------- 保存と設定 ----------
  function renderSettings() {
    var fs = store.load().settings.fontSize || 15;
    main.innerHTML =
      '<article class="settings"><h1>保存と設定</h1>' +
      '<section class="card-plain"><h2>PCとiPhoneでデータを受け渡す</h2>' +
        '<p>進み具合と書いたコードは、このブラウザの中(localStorage)にだけ保存されています。別の端末で続けるには、書き出したデータをもう一方で読み込みます。</p>' +
        '<ol class="steps"><li>この画面で「ファイルに書き出す」か「コピーする」</li><li>iCloud Drive・メール・メモなどで相手の端末へ送る</li><li>相手の端末でこの画面を開き、ファイルを選ぶか貼り付けて「読み込む」</li></ol>' +
        '<div class="row"><button class="btn btn-primary" id="export-file">ファイルに書き出す</button><button class="btn" id="export-copy">クリップボードにコピー</button></div>' +
      '</section>' +
      '<section class="card-plain"><h2>読み込む</h2>' +
        '<div class="row"><label class="btn" for="import-file">ファイルを選ぶ</label><input type="file" id="import-file" accept=".json,application/json" hidden></div>' +
        '<textarea id="import-text" rows="5" placeholder="書き出したデータを貼り付け"></textarea>' +
        '<fieldset class="radio-row"><legend>読み込み方</legend>' +
          '<label><input type="radio" name="imode" value="merge" checked> 統合する(進み具合は良いほう、コードは新しいほうを残す)</label>' +
          '<label><input type="radio" name="imode" value="overwrite"> 上書きする(この端末のデータを置きかえる)</label>' +
        '</fieldset>' +
        '<div class="row"><button class="btn btn-primary" id="import-btn">読み込む</button></div>' +
        '<p id="import-msg" role="alert"></p>' +
      '</section>' +
      '<section class="card-plain"><h2>コードの文字の大きさ</h2>' +
        '<div class="row"><input type="range" id="fs" min="12" max="20" value="' + fs + '"><output id="fs-out">' + fs + 'px</output></div>' +
      '</section>' +
      '<section class="card-plain danger"><h2>すべて消す</h2><p>進み具合と書いたコードをすべて消します。先に書き出しておくと安心です。</p>' +
        '<button class="btn btn-danger" id="wipe">すべて消す</button></section>' +
      '</article>';

    document.getElementById('export-file').addEventListener('click', function () {
      var blob = new Blob([store.exportJSON()], { type: 'application/json' });
      var a = document.createElement('a');
      var d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = 'js-sync-study-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      toast('書き出しました');
    });
    document.getElementById('export-copy').addEventListener('click', function () {
      var text = store.exportJSON();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('コピーしました'); }, function () { fallbackCopy(text); });
      } else fallbackCopy(text);
    });
    function fallbackCopy(text) {
      var ta = document.getElementById('import-text');
      ta.value = text; ta.select();
      toast('下の欄に表示しました。選択してコピーしてください');
    }
    document.getElementById('import-file').addEventListener('change', function (e) {
      var f = e.target.files[0];
      if (!f) return;
      f.text().then(function (t) { document.getElementById('import-text').value = t; toast('ファイルを読みました。「読み込む」を押してください'); });
    });
    document.getElementById('import-btn').addEventListener('click', function () {
      var text = document.getElementById('import-text').value.trim();
      var msg = document.getElementById('import-msg');
      if (!text) { msg.textContent = '読み込むデータがありません。ファイルを選ぶか、貼り付けてください。'; msg.className = 'err'; return; }
      var mode = main.querySelector('input[name=imode]:checked').value;
      if (mode === 'overwrite' && !confirm('この端末の進み具合とコードを置きかえます。よろしいですか?')) return;
      var r = store.importJSON(text, mode);
      msg.textContent = r.ok ? '読み込みました。' : r.error;
      msg.className = r.ok ? 'ok' : 'err';
      if (r.ok) applyFontSize();
    });
    var range = document.getElementById('fs');
    range.addEventListener('input', function () {
      document.getElementById('fs-out').textContent = range.value + 'px';
      store.setSetting('fontSize', Number(range.value));
      applyFontSize();
    });
    document.getElementById('wipe').addEventListener('click', function () {
      if (!confirm('本当にすべて消しますか?元に戻せません。')) return;
      store.save({ version: 1, progress: {}, code: {}, chapterRead: {}, settings: store.load().settings });
      toast('すべて消しました');
    });
  }

  function renderNotFound() {
    main.innerHTML = '<article class="prose"><h1>ページが見つかりません</h1><p><a href="#/">章の一覧に戻る</a></p></article>';
  }

  // ---------- ルーティング ----------
  function route() {
    window.RunnerHost.stop();
    var h = location.hash.replace(/^#/, '') || '/';
    var anchor = null;
    var hashIdx = h.indexOf('#');
    if (hashIdx >= 0) { anchor = h.slice(hashIdx + 1); h = h.slice(0, hashIdx); }
    var m;
    document.body.dataset.page = 'home';
    if ((m = h.match(/^\/ch\/(\d+)\/ex\/(\d+)\/?$/))) { document.body.dataset.page = 'exercise'; renderExercise(+m[1], +m[2]); }
    else if ((m = h.match(/^\/ch\/(\d+)\/?$/))) { document.body.dataset.page = 'chapter'; renderChapter(+m[1]); }
    else if (h === '/review') { document.body.dataset.page = 'review'; renderReview(); }
    else if (h === '/settings') { document.body.dataset.page = 'settings'; renderSettings(); }
    else renderHome();
    Array.prototype.forEach.call(document.querySelectorAll('.topnav a'), function (a) {
      var href = a.getAttribute('href').slice(1);
      a.classList.toggle('is-current', href === h || (href === '/' && /^\/(ch|$)/.test(h) && h.indexOf('/ex/') < 0 && h !== '/review'));
    });
    if (anchor === 'connection') {
      var c = main.querySelector('.connection');
      if (c) { c.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  // 復習ページの折りたたみを開いたときにコードに色を付ける
  main.addEventListener('toggle', function (e) {
    if (e.target.tagName === 'DETAILS' && e.target.open) window.Editor.highlightAll(e.target);
  }, true);

  window.addEventListener('hashchange', route);
  route();

  // 開発・テスト用に公開
  window.__app = { store: store, chapters: chapters, route: route };
})();
