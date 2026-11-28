// 第3章 CSS Gridでプレイヤー枠を並べる
window.CHAPTERS.push({
  id: 'ch03',
  title: 'CSS Gridでプレイヤー枠を並べる',
  goal: '1〜4窓に合わせてプレイヤー枠を並べかえ、スマホでは縦1列にするCSSを書ける',
  parts: ['grid'],
  toc: ['CSS Grid の基本', 'fr と repeat', '16:9 の枠を作る', '枠の数でレイアウトを変える', 'スマホ対応(メディアクエリ)'],
  sections: [
    { type: 'text', html: `
<h2>CSS Grid の基本</h2>
<p>CSS Grid は、要素を「表のような格子」に並べるしくみです。親に <code>display: grid</code> を書き、列の幅を <code>grid-template-columns</code> で決めるだけで、子要素が左から右、上から下へ順番に並びます。</p>
<p>この章の例題と練習の一部は、<b>CSSを書く問題</b>です。エディタに書いたCSSが、実行結果の画面に反映されます。</p>
` },
    { type: 'example', lang: 'css', mode: 'dom', html: `<div id="grid"><div class="frame">1</div><div class="frame">2</div><div class="frame">3</div><div class="frame">4</div></div>`, code: `#grid {
  display: grid;
  grid-template-columns: 200px 200px;  /* 200px の列を2つ */
  gap: 8px;                            /* すきま */
}
.frame {
  background: #d6eef0;
  border: 2px solid teal;
  padding: 16px;
}`, note: `<p>200px を 100px にしたり、列を3つにしたりして、実行してみましょう。</p>` },
    { type: 'text', html: `
<h2>fr と repeat</h2>
<p><code>fr</code> は「残りの幅を分け合う」単位です。<code>1fr 1fr</code> なら半分ずつ、<code>2fr 1fr</code> なら 2:1 です。画面の幅が変わっても自動で合わせてくれるので、プレイヤーを並べるのにぴったりです。</p>
<p>同じ列をくり返すときは <code>repeat(2, 1fr)</code> と書けます(<code>1fr 1fr</code> と同じ)。</p>
` },
    { type: 'example', lang: 'css', mode: 'dom', html: `<div id="grid"><div class="frame">1</div><div class="frame">2</div><div class="frame">3</div></div>`, code: `#grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.frame { background: #d6eef0; border: 2px solid teal; padding: 16px; }

/* 3つ目だけ2列分の幅にする */
.frame:nth-child(3) {
  grid-column: span 2;
}` },
    { type: 'text', html: `
<h2>16:9 の枠を作る</h2>
<p>YouTube の動画は横:縦 = 16:9 です。<code>aspect-ratio: 16 / 9</code> を書くと、幅に合わせて高さが自動で決まります。中に入れる iframe(プレイヤー)は、幅と高さを <code>100%</code> にして枠いっぱいに広げます。</p>
` },
    { type: 'example', lang: 'css', mode: 'dom', html: `<div id="grid"><div class="frame"><div class="player">プレイヤー</div></div><div class="frame"><div class="player">プレイヤー</div></div></div>`, code: `#grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.frame {
  aspect-ratio: 16 / 9;
  background: #111;
}
.player {            /* 本番では iframe */
  width: 100%;
  height: 100%;
  color: #fff;
  display: grid;
  place-items: center;  /* 中央に置く */
}` },
    { type: 'text', html: `
<h2>枠の数でレイアウトを変える</h2>
<p>1窓なら全幅、2窓なら横並び、3〜4窓なら2×2にしたい、というときは、<b>親にクラスを付けかえる</b>方法が簡単です。CSS にクラスごとの並べ方を書いておき、JavaScript で枠の数に合わせてクラスを付けかえます。</p>
` },
    { type: 'example', mode: 'dom', html: `<button id="add">追加</button><button id="del">削除</button><div id="grid"></div>`, css: `#grid { display: grid; gap: 6px; margin-top: 8px; }
#grid.single { grid-template-columns: 1fr; }
#grid.duo, #grid.quad { grid-template-columns: repeat(2, 1fr); }
.frame { aspect-ratio: 16 / 9; background: #d6eef0; border: 2px solid teal; display: grid; place-items: center; }`, code: `const grid = document.querySelector('#grid');

function layoutName(count) {        // 第1章で作った関数
  if (count === 0) return 'empty';
  if (count === 1) return 'single';
  if (count === 2) return 'duo';
  if (count === 3 || count === 4) return 'quad';
  return 'invalid';
}

function updateLayout() {
  const count = grid.querySelectorAll('.frame').length;
  grid.className = layoutName(count);
  console.log(count, '窓 →', grid.className);
}

document.querySelector('#add').addEventListener('click', () => {
  if (grid.children.length >= 4) return;
  const f = document.createElement('div');
  f.className = 'frame';
  f.textContent = grid.children.length + 1;
  grid.append(f);
  updateLayout();
});
document.querySelector('#del').addEventListener('click', () => {
  grid.lastElementChild?.remove();
  updateLayout();
});`, note: `<p><code>?.</code> は「左が null や undefined ならそこで止める」書き方です。枠が1つもないときに削除を押してもエラーになりません。</p>` },
    { type: 'text', html: `
<h2>スマホ対応(メディアクエリ)</h2>
<p><code>@media (max-width: 600px) { … }</code> の中に書いたCSSは、画面の幅が600px以下のときだけ効きます。スマホでは2列だと小さすぎるので、縦1列にします。</p>
` },
    { type: 'example', lang: 'css', mode: 'dom', html: `<div id="grid"><div class="frame">1</div><div class="frame">2</div><div class="frame">3</div><div class="frame">4</div></div>`, code: `#grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.frame { aspect-ratio: 16 / 9; background: #d6eef0; border: 2px solid teal; }

@media (max-width: 600px) {
  #grid {
    grid-template-columns: 1fr;
  }
}`, note: `<p>PCでは、実行結果の画面の右下をドラッグすると高さを変えられます。幅を変えて確かめたいときは、ブラウザのウィンドウを狭くするか、iPhone で開いてみましょう。</p>` }
  ],
  exercises: [
    {
      id: 'ch03-ex01',
      title: '2列に並べる',
      lang: 'css',
      mode: 'dom',
      html: `<div id="grid">\n  <div class="frame">1</div><div class="frame">2</div>\n  <div class="frame">3</div><div class="frame">4</div>\n</div>`,
      prompt: `<p>次のHTMLがあります。</p><pre><code data-lang="html">&lt;div id="grid"&gt;\n  &lt;div class="frame"&gt;1&lt;/div&gt; … &lt;div class="frame"&gt;4&lt;/div&gt;\n&lt;/div&gt;</code></pre>
<p><code>#grid</code> を CSS Grid にして、<b>同じ幅の2列</b>、すきま(gap)<b>8px</b> で並べるCSSを書いてください。</p>`,
      starter: `#grid {\n  \n}\n\n.frame {\n  background: #d6eef0;\n  border: 2px solid teal;\n  padding: 12px;\n}\n`,
      tests: [
        { name: 'display が grid', code: `expectEqual(getComputedStyle(expectElement('#grid')).display, 'grid')` },
        { name: '列が2つで同じ幅', code: `const cols = getComputedStyle(expectElement('#grid')).gridTemplateColumns.split(' '); expectEqual(cols.length, 2, '列の数'); expectClose(parseFloat(cols[0]), parseFloat(cols[1]), 1, '列の幅の差')` },
        { name: 'gap が 8px', code: `const s = getComputedStyle(expectElement('#grid')); expectEqual(s.columnGap, '8px', '横のすきま'); expectEqual(s.rowGap, '8px', '縦のすきま')` },
        { name: '1と2が横に、3が下に並ぶ', code: `const f = document.querySelectorAll('.frame'); const r = [...f].map((e) => e.getBoundingClientRect()); expectTrue(Math.abs(r[0].top - r[1].top) < 1 && r[2].top > r[0].bottom - 1, '並び方がちがいます')` }
      ],
      hints: ['<p>親に <code>display: grid;</code>、列は <code>grid-template-columns</code>、すきまは <code>gap</code> です。</p>', '<p>同じ幅の2列は <code>1fr 1fr</code> か <code>repeat(2, 1fr)</code>。</p>', '<pre><code data-lang="css">#grid {\n  display: grid;\n  grid-template-columns: …;\n  gap: …;\n}</code></pre>'],
      solution: `#grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 8px;\n}\n\n.frame {\n  background: #d6eef0;\n  border: 2px solid teal;\n  padding: 12px;\n}`,
      explain: `<p><code>200px 200px</code> のように固定の幅でも2列になりますが、画面が狭いとはみ出します。<code>fr</code> なら画面の幅に合わせて伸び縮みします。</p>`
    },
    {
      id: 'ch03-ex02',
      title: '16:9 の枠にする',
      lang: 'css',
      mode: 'dom',
      html: `<div id="grid">\n  <div class="frame"><div class="player"></div></div>\n  <div class="frame"><div class="player"></div></div>\n</div>`,
      css: `#grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }\n.player { background: #0e7c86; }`,
      prompt: `<p><code>#grid</code> はすでに2列になっています。</p>
<ul>
<li><code>.frame</code> を <b>横:縦 = 16:9</b> の比率にする</li>
<li>中の <code>.player</code> を枠いっぱい(幅・高さとも100%)に広げる</li>
</ul>`,
      starter: `.frame {\n  background: #111;\n  \n}\n\n.player {\n  \n}\n`,
      tests: [
        { name: '.frame が 16:9', code: `const r = expectElement('.frame').getBoundingClientRect(); expectTrue(r.height > 10, '高さがありません'); expectClose(r.width / r.height, 16 / 9, 0.03, '幅÷高さ')` },
        { name: '.player が枠いっぱい', code: `const a = expectElement('.frame').getBoundingClientRect(); const b = expectElement('.player').getBoundingClientRect(); expectClose(b.width, a.width, 1, '幅'); expectClose(b.height, a.height, 1, '高さ')` }
      ],
      hints: ['<p>比率は <code>aspect-ratio</code>、広げるのは <code>width</code> と <code>height</code> です。</p>', '<p><code>aspect-ratio: 16 / 9;</code> と <code>width: 100%; height: 100%;</code></p>'],
      solution: `.frame {\n  background: #111;\n  aspect-ratio: 16 / 9;\n}\n\n.player {\n  width: 100%;\n  height: 100%;\n}`,
      explain: `<p>YouTube の埋め込み iframe は、最初から width="640" height="360" のように大きさが決められています。CSSで <code>width: 100%; height: 100%;</code> を指定すると、枠に合わせて広がります。</p>`
    },
    {
      id: 'ch03-ex03',
      title: 'クラスでレイアウトを切りかえる',
      lang: 'css',
      mode: 'dom',
      html: `<div id="grid" class="quad">\n  <div class="frame">1</div><div class="frame">2</div>\n  <div class="frame">3</div><div class="frame">4</div>\n</div>`,
      css: `.frame { aspect-ratio: 16 / 9; background: #d6eef0; border: 2px solid teal; }`,
      prompt: `<p><code>#grid</code> に付くクラスによって、列の数を変えるCSSを書いてください。どのクラスでも <code>display: grid</code>、<code>gap: 8px</code> です。</p>
<table><tr><th>クラス</th><th>列</th></tr>
<tr><td><code>single</code></td><td>1列</td></tr>
<tr><td><code>duo</code></td><td>同じ幅の2列</td></tr>
<tr><td><code>quad</code></td><td>同じ幅の2列(4つなら2×2になる)</td></tr></table>
<p>答え合わせでは、テストがクラスを付けかえて確かめます。</p>`,
      starter: `#grid {\n  display: grid;\n  gap: 8px;\n}\n\n/* ここにクラスごとの列を書く */\n`,
      tests: [
        { name: 'single は1列', code: `const g = expectElement('#grid'); g.className = 'single'; expectEqual(getComputedStyle(g).gridTemplateColumns.split(' ').length, 1)` },
        { name: 'duo は2列', code: `const g = expectElement('#grid'); g.className = 'duo'; expectEqual(getComputedStyle(g).gridTemplateColumns.split(' ').length, 2)` },
        { name: 'quad は2列(2×2)', code: `const g = expectElement('#grid'); g.className = 'quad'; const cols = getComputedStyle(g).gridTemplateColumns.split(' '); expectEqual(cols.length, 2); expectClose(parseFloat(cols[0]), parseFloat(cols[1]), 1, '列の幅の差')` },
        { name: 'gap は 8px', code: `expectEqual(getComputedStyle(expectElement('#grid')).columnGap, '8px')` }
      ],
      hints: ['<p>id とクラスを両方指定するセレクタは <code>#grid.single</code> のように、<b>間をあけずに</b>つなげます(あけると「#grid の中の .single」という意味になります)。</p>', '<p>duo と quad は同じなので、<code>#grid.duo, #grid.quad { … }</code> とカンマでまとめられます。</p>', '<pre><code data-lang="css">#grid.single { grid-template-columns: 1fr; }\n#grid.duo, #grid.quad { … }</code></pre>'],
      solution: `#grid {\n  display: grid;\n  gap: 8px;\n}\n\n#grid.single {\n  grid-template-columns: 1fr;\n}\n\n#grid.duo,\n#grid.quad {\n  grid-template-columns: repeat(2, 1fr);\n}`,
      explain: `<p>今は duo と quad が同じですが、分けておくと「2窓のときは横長に大きく」など、あとから調整しやすくなります。3窓のときに3つ目を中央に置く、などの工夫もできます。</p>`
    },
    {
      id: 'ch03-ex04',
      title: 'スマホでは縦1列にする',
      lang: 'css',
      mode: 'dom',
      html: `<div id="grid">\n  <div class="frame">1</div><div class="frame">2</div>\n  <div class="frame">3</div><div class="frame">4</div>\n</div>`,
      css: `.frame { aspect-ratio: 16 / 9; background: #d6eef0; border: 2px solid teal; }`,
      prompt: `<p><code>#grid</code> を、ふだんは2列、<b>画面の幅が 600px 以下のときは1列</b>にするCSSを書いてください。gap は 8px です。</p>
<p>答え合わせでは、書いたCSSの中に「600px以下で1列にする」指定があるかを調べます。</p>`,
      starter: `#grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 8px;\n}\n\n/* 600px 以下のとき */\n`,
      tests: [
        { name: 'ふだんの指定は2列', code: `const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]); const base = rules.find((r) => r.selectorText === '#grid'); expectTrue(base, '#grid の指定が見つかりません'); expectEqual(base.style.gridTemplateColumns.replace(/\\s+/g, ' '), 'repeat(2, 1fr)')` },
        { name: '600px以下のメディアクエリがある', code: `const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]); const m = rules.find((r) => r.media && /max-width:\\s*600px/.test(r.conditionText || r.media.mediaText)); expectTrue(m, '@media (max-width: 600px) が見つかりません')` },
        { name: 'その中で #grid を1列にしている', code: `const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]); const m = rules.find((r) => r.media && /max-width:\\s*600px/.test(r.conditionText || r.media.mediaText)); const inner = [...m.cssRules].find((r) => r.selectorText === '#grid'); expectTrue(inner, 'メディアクエリの中に #grid の指定がありません'); expectTrue(['1fr', 'repeat(1, 1fr)', '100%'].includes(inner.style.gridTemplateColumns), '1列になっていません: ' + inner.style.gridTemplateColumns)` }
      ],
      hints: ['<p>メディアクエリは <code>@media (条件) { セレクタ { … } }</code> と、波カッコが2重になります。</p>', '<pre><code data-lang="css">@media (max-width: 600px) {\n  #grid {\n    grid-template-columns: …;\n  }\n}</code></pre>'],
      solution: `#grid {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 8px;\n}\n\n@media (max-width: 600px) {\n  #grid {\n    grid-template-columns: 1fr;\n  }\n}`,
      explain: `<p>メディアクエリは<b>ふだんの指定より後ろ</b>に書きます。CSSは同じ強さの指定なら後に書いたほうが勝つので、前に書くと上書きされてしまいます。</p><p class="warn">最終アプリは index.html の head に <code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code> がないと、iPhone で幅が正しく判定されません(! + Tab のひな形には入っています)。</p>`
    },
    {
      id: 'ch03-ex05',
      title: '枠の数に合わせてクラスを付けかえる(JS)',
      mode: 'dom',
      html: `<button id="add">追加</button>\n<div id="grid" class="empty"></div>`,
      css: `#grid { display: grid; gap: 6px; margin-top: 8px; }\n#grid.single { grid-template-columns: 1fr; }\n#grid.duo, #grid.quad { grid-template-columns: repeat(2, 1fr); }\n.frame { aspect-ratio: 16 / 9; background: #d6eef0; border: 2px solid teal; position: relative; }\n.del { position: absolute; top: 4px; right: 4px; }`,
      prompt: `<p>JavaScript の問題です。CSS(single / duo / quad)はすでに用意されています。</p>
<ol>
<li>関数 <code>updateLayout()</code> を作る。<code>#grid</code> の中の <code>.frame</code> の数を数えて、<code>#grid</code> のクラスを <code>layoutName(数)</code> の結果にする</li>
<li>枠を追加したときと、×で消したときに <code>updateLayout()</code> を呼ぶ</li>
</ol>
<p>追加と削除の処理、<code>layoutName</code> は書いてあります。</p>`,
      starter: `const grid = document.querySelector('#grid');\n\nfunction layoutName(count) {\n  if (count === 0) return 'empty';\n  if (count === 1) return 'single';\n  if (count === 2) return 'duo';\n  if (count === 3 || count === 4) return 'quad';\n  return 'invalid';\n}\n\nfunction updateLayout() {\n  // ここを書く\n}\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  if (grid.querySelectorAll('.frame').length >= 4) return;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.innerHTML = '<button class="del">×</button>';\n  grid.append(frame);\n  // ここで呼ぶ\n});\n\ngrid.addEventListener('click', (event) => {\n  if (!event.target.matches('.del')) return;\n  event.target.closest('.frame').remove();\n  // ここで呼ぶ\n});\n`,
      tests: [
        { name: '1つ追加 → single', code: `clickAll('#add'); expectEqual(expectElement('#grid').className, 'single')` },
        { name: '2つ → duo', code: `clickAll('#add'); expectEqual(expectElement('#grid').className, 'duo')` },
        { name: '3つ → quad', code: `clickAll('#add'); expectEqual(expectElement('#grid').className, 'quad')` },
        { name: '×で2つに戻る → duo', code: `document.querySelector('#grid .del').click(); expectEqual(expectElement('#grid').className, 'duo')` },
        { name: '全部消す → empty', code: `document.querySelector('#grid .del').click(); document.querySelector('#grid .del').click(); expectEqual(expectElement('#grid').className, 'empty')` }
      ],
      hints: ['<p>updateLayout の中は2行で書けます。数を数える → クラスを設定する。</p>', '<p>数は <code>grid.querySelectorAll(\'.frame\').length</code>、クラスの設定は <code>grid.className = …</code>。</p>', '<pre><code>function updateLayout() {\n  const count = grid.querySelectorAll(\'.frame\').length;\n  grid.className = layoutName(count);\n}</code></pre><p>あとは「ここで呼ぶ」の2か所に <code>updateLayout();</code></p>'],
      solution: `const grid = document.querySelector('#grid');\n\nfunction layoutName(count) {\n  if (count === 0) return 'empty';\n  if (count === 1) return 'single';\n  if (count === 2) return 'duo';\n  if (count === 3 || count === 4) return 'quad';\n  return 'invalid';\n}\n\nfunction updateLayout() {\n  const count = grid.querySelectorAll('.frame').length;\n  grid.className = layoutName(count);\n}\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  if (grid.querySelectorAll('.frame').length >= 4) return;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.innerHTML = '<button class="del">×</button>';\n  grid.append(frame);\n  updateLayout();\n});\n\ngrid.addEventListener('click', (event) => {\n  if (!event.target.matches('.del')) return;\n  event.target.closest('.frame').remove();\n  updateLayout();\n});`,
      explain: `<p>「画面を変えたら、最後に updateLayout() で見た目をそろえる」という形にしておくと、追加・削除・あとで増える操作のどこからでも同じように呼べます。</p>`
    }
  ],
  connection: `<p>最終アプリのプレイヤー領域は、この章のCSSそのものです。</p>
<pre><code data-lang="css">#grid { display: grid; gap: 8px; }
#grid.single { grid-template-columns: 1fr; }
#grid.duo, #grid.quad { grid-template-columns: repeat(2, 1fr); }
.frame { aspect-ratio: 16 / 9; }
.frame iframe { width: 100%; height: 100%; }
@media (max-width: 600px) { #grid.duo, #grid.quad { grid-template-columns: 1fr; } }</code></pre>
<p>第2章で枠を増やす・消す処理を作り、この章で「数に合わせて並べかえる」を足しました。第6章で、この枠の中にYouTubeのプレイヤーが入ります。</p>`
});
