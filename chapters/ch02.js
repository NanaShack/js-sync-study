// 第2章 DOM操作とイベント
window.CHAPTERS.push({
  id: 'ch02',
  title: 'DOM操作とイベント',
  goal: 'ボタンを押すとプレイヤー枠が増えたり消えたりする画面を、自分で書ける',
  parts: ['input'],
  toc: ['DOMとは', '要素を探す・書きかえる', '要素を作って追加する・消す', 'イベント(クリック・入力)', 'フォームとEnterキー', 'たくさんのボタンをまとめて扱う'],
  sections: [
    { type: 'text', html: `
<h2>DOMとは</h2>
<p>ブラウザは、読み込んだHTMLを「JavaScriptから操作できるオブジェクトの木」に変えて持っています。これを <b>DOM</b> といいます。JavaScript で DOM を書きかえると、画面がその場で変わります。</p>
<p class="gas">GASの Index.html でも、<code>google.script.run</code> の結果を画面に出すときに <code>document.getElementById(…).innerHTML = …</code> のようなコードを書いていたはずです。あれが DOM 操作です。</p>
<p>この章の例題と練習では、右の「実行結果の画面」に HTML が表示され、そこに JavaScript が動きます。</p>

<h2>要素を探す・書きかえる</h2>
<p><code>document.querySelector('CSSセレクタ')</code> で、条件に合う最初の要素を1つ取り出します。全部ほしいときは <code>querySelectorAll</code> です。</p>
<table>
<tr><th>書き方</th><th>意味</th></tr>
<tr><td><code>'#msg'</code></td><td>id が msg の要素</td></tr>
<tr><td><code>'.frame'</code></td><td>class に frame を持つ要素</td></tr>
<tr><td><code>'button'</code></td><td>button 要素</td></tr>
<tr><td><code>'#grid .frame'</code></td><td>#grid の中にある .frame</td></tr>
</table>
` },
    { type: 'example', mode: 'dom', html: `<h3 id="title">タイトル</h3><p class="note">メモ1</p><p class="note">メモ2</p>`, code: `const title = document.querySelector('#title');
title.textContent = '同時再生';          // 文字を書きかえる
title.style.color = 'teal';              // 見た目を変える(直接)

const notes = document.querySelectorAll('.note');
console.log(notes.length, '個見つかった');
notes.forEach((p) => p.classList.add('done'));
console.log(notes[0].className);` },
    { type: 'text', html: `
<p class="note"><code>textContent</code> は文字としてそのまま入れます。<code>innerHTML</code> はHTMLとして解釈します。ユーザーが入力した文字を表示するときは、<b>textContent を使う</b>のが安全です(innerHTML だと、入力にタグが混ざったときに意図しない動きをします)。</p>

<h2>要素を作って追加する・消す</h2>
<ol>
<li><code>document.createElement('div')</code> で新しい要素を作る(まだ画面にはない)</li>
<li>中身やクラスを設定する</li>
<li><code>親.append(要素)</code> で画面に追加する</li>
</ol>
<p>消すときは <code>要素.remove()</code> です。</p>
` },
    { type: 'example', mode: 'dom', html: `<div id="grid"></div>`, css: `.frame { border: 2px solid teal; padding: 8px; margin: 4px; }`, code: `const grid = document.querySelector('#grid');

for (let i = 1; i <= 3; i++) {
  const frame = document.createElement('div');
  frame.className = 'frame';
  frame.textContent = \`枠\${i}\`;
  grid.append(frame);
}

// 2つ目を消す
document.querySelectorAll('.frame')[1].remove();
console.log(grid.children.length, '個');` },
    { type: 'text', html: `
<h2>イベント(クリック・入力)</h2>
<p>「ボタンが押された」「文字が入力された」などの出来事を<b>イベント</b>といいます。<code>要素.addEventListener('イベント名', 関数)</code> で、そのとき実行する関数を登録します。</p>
<table>
<tr><th>イベント名</th><th>いつ</th></tr>
<tr><td><code>click</code></td><td>クリック(タップ)されたとき</td></tr>
<tr><td><code>input</code></td><td>入力欄の中身が変わるたび</td></tr>
<tr><td><code>submit</code></td><td>フォームが送信されたとき(Enterキーでも)</td></tr>
<tr><td><code>keydown</code></td><td>キーが押されたとき</td></tr>
</table>
<p>入力欄の中身は <code>input要素.value</code> で読み書きできます。</p>
` },
    { type: 'example', mode: 'dom', html: `<input id="name" placeholder="名前"><button id="hello">あいさつ</button><p id="out"></p>`, code: `const input = document.querySelector('#name');
const button = document.querySelector('#hello');
const out = document.querySelector('#out');

button.addEventListener('click', () => {
  const name = input.value.trim();   // trim() で前後の空白を消す
  if (name === '') {
    out.textContent = '名前を入れてください';
    return;
  }
  out.textContent = \`こんにちは、\${name}さん\`;
});

input.addEventListener('input', () => {
  console.log('入力中:', input.value);
});`, note: `<p>上の画面で、名前を入れてボタンを押してみましょう。</p>` },
    { type: 'text', html: `
<h2>フォームとEnterキー</h2>
<p>入力欄とボタンを <code>&lt;form&gt;</code> で囲むと、Enterキーでもボタンを押したのと同じ「送信(submit)」になります。ただしそのままだとページが再読み込みされてしまうので、<code>event.preventDefault()</code> で止めます。</p>
` },
    { type: 'example', mode: 'dom', html: `<form id="form"><input id="url" placeholder="URLを入れてEnter"><button>追加</button></form><ul id="list"></ul>`, code: `const form = document.querySelector('#form');
const input = document.querySelector('#url');
const list = document.querySelector('#list');

form.addEventListener('submit', (event) => {
  event.preventDefault();            // ページの再読み込みを止める
  const li = document.createElement('li');
  li.textContent = input.value;
  list.append(li);
  input.value = '';                  // 入力欄を空にする
  input.focus();
});` },
    { type: 'text', html: `
<h2>たくさんのボタンをまとめて扱う</h2>
<p>枠ごとに「×」ボタンを付けるとき、方法は2つあります。</p>
<ol>
<li><b>作るときに、そのボタンにイベントを登録する</b>(わかりやすい)</li>
<li><b>親に1つだけイベントを登録し、どのボタンが押されたかを調べる</b>(イベント委譲。あとから増えた枠にも自動で効く)</li>
</ol>
<p>2の方法では <code>event.target</code>(実際に押された要素)と、<code>要素.closest('.frame')</code>(自分か先祖の中で一番近い .frame)を使います。</p>
` },
    { type: 'example', mode: 'dom', html: `<button id="add">枠を追加</button><div id="grid"></div>`, css: `.frame { border: 2px solid teal; padding: 6px; margin: 4px; display: flex; justify-content: space-between; }`, code: `const grid = document.querySelector('#grid');
let n = 0;

document.querySelector('#add').addEventListener('click', () => {
  n++;
  const frame = document.createElement('div');
  frame.className = 'frame';
  frame.dataset.no = n;              // data-no="1" のような印を付ける
  frame.innerHTML = '<span></span><button class="del">×</button>';
  frame.querySelector('span').textContent = \`枠\${n}\`;
  grid.append(frame);
});

// 親(grid)に1つだけ登録する
grid.addEventListener('click', (event) => {
  if (!event.target.matches('.del')) return;   // × 以外は無視
  const frame = event.target.closest('.frame');
  console.log('消す:', frame.dataset.no);
  frame.remove();
});`, note: `<p><code>dataset</code> を使うと、要素に自分用のデータ(<code>data-○○</code> 属性)を持たせられます。最終アプリでは、枠に動画IDを持たせるのに使えます。</p>` }
  ],
  exercises: [
    {
      id: 'ch02-ex01',
      title: 'ボタンで文字を変える',
      mode: 'dom',
      html: `<p id="msg">まだ押されていません</p>\n<button id="btn">押す</button>`,
      prompt: `<p>実行結果の画面には次のHTMLがあります。</p><pre><code data-lang="html">&lt;p id="msg"&gt;まだ押されていません&lt;/p&gt;\n&lt;button id="btn"&gt;押す&lt;/button&gt;</code></pre>
<p><code>#btn</code> を押したら、<code>#msg</code> の文字が <code>押されました</code> に変わるようにしてください。</p>`,
      starter: `const msg = document.querySelector('#msg');\nconst btn = document.querySelector('#btn');\n\n// btn がクリックされたときの処理を登録する\n`,
      tests: [
        { name: '押す前は変わっていない', code: `expectEqual(document.querySelector('#msg').textContent, 'まだ押されていません')` },
        { name: '押すと「押されました」になる', code: `clickAll('#btn'); expectEqual(document.querySelector('#msg').textContent, '押されました')` }
      ],
      hints: ['<p>「押されたら」は click イベントです。btn にイベントを登録し、その中で msg の文字を書きかえます。</p>', '<p><code>btn.addEventListener(\'click\', () => { … });</code> と、<code>msg.textContent = …;</code> を組み合わせます。</p>', '<pre><code>btn.addEventListener(\'click\', () => {\n  msg.textContent = …;\n});</code></pre>'],
      solution: `const msg = document.querySelector('#msg');\nconst btn = document.querySelector('#btn');\n\nbtn.addEventListener('click', () => {\n  msg.textContent = '押されました';\n});`,
      explain: `<p>addEventListener に渡す関数は「今すぐ」ではなく「押されたとき」に実行されます。この「あとで呼ばれる関数」の考え方は、第5章の非同期や第6章の YouTube API でも何度も出てきます。</p>`
    },
    {
      id: 'ch02-ex02',
      title: 'ボタンで枠を増やす',
      mode: 'dom',
      html: `<button id="add">枠を追加</button>\n<div id="grid"></div>`,
      css: `.frame { border: 2px solid teal; padding: 8px; margin: 4px; }`,
      prompt: `<p><code>#add</code> を押すたびに、<code>#grid</code> の中に次のような要素を1つずつ追加してください。</p>
<pre><code data-lang="html">&lt;div class="frame"&gt;枠1&lt;/div&gt;</code></pre>
<p>番号は押すたびに 枠1、枠2、枠3…と増えます。</p>`,
      starter: `const grid = document.querySelector('#grid');\nlet count = 0;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  \n});\n`,
      tests: [
        { name: '最初は枠がない', code: `expectEqual(document.querySelectorAll('#grid .frame').length, 0)` },
        { name: '3回押すと枠が3つ', code: `clickAll('#add', 3); expectEqual(document.querySelectorAll('#grid .frame').length, 3)` },
        { name: '文字は 枠1・枠2・枠3', code: `expectEqual([...document.querySelectorAll('#grid .frame')].map((f) => f.textContent.trim()), ['枠1', '枠2', '枠3'])` }
      ],
      hints: ['<p>クリックのたびに、count を1増やす → div を作る → class と文字を設定 → grid に追加、の順です。</p>', '<p><code>document.createElement(\'div\')</code>、<code>frame.className = \'frame\'</code>、<code>grid.append(frame)</code> を使います。</p>', '<pre><code>count++;\nconst frame = document.createElement(\'div\');\nframe.className = \'frame\';\nframe.textContent = `枠${count}`;\n…</code></pre>'],
      solution: `const grid = document.querySelector('#grid');\nlet count = 0;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  count++;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.textContent = \`枠\${count}\`;\n  grid.append(frame);\n});`,
      explain: `<p>count をイベントの関数の<b>外</b>で宣言しているのがポイントです。中で宣言すると、押すたびに 0 から作り直されて、いつも「枠1」になってしまいます。</p>`
    },
    {
      id: 'ch02-ex03',
      title: '入力したURLをリストに追加する',
      mode: 'dom',
      html: `<input id="url" placeholder="URL">\n<button id="add">追加</button>\n<ul id="list"></ul>`,
      prompt: `<p><code>#add</code> を押したら、<code>#url</code> に入力された文字を <code>&lt;li&gt;</code> にして <code>#list</code> に追加してください。</p>
<ul>
<li>前後の空白は取り除く(<code>trim()</code>)</li>
<li>空のときは何も追加しない</li>
<li>追加したら入力欄を空にする</li>
</ul>`,
      starter: `const input = document.querySelector('#url');\nconst list = document.querySelector('#list');\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  \n});\n`,
      tests: [
        { name: '入力して押すと li が増える', code: `setInput('#url', 'https://youtu.be/abc'); clickAll('#add'); const lis = document.querySelectorAll('#list li'); expectEqual(lis.length, 1); expectEqual(lis[0].textContent, 'https://youtu.be/abc')` },
        { name: '追加したら入力欄が空になる', code: `expectEqual(document.querySelector('#url').value, '')` },
        { name: '空のときは追加しない', code: `setInput('#url', '   '); clickAll('#add'); expectEqual(document.querySelectorAll('#list li').length, 1)` },
        { name: '前後の空白は取り除く', code: `setInput('#url', '  xyz  '); clickAll('#add'); expectEqual(document.querySelectorAll('#list li')[1].textContent, 'xyz')` }
      ],
      hints: ['<p>押されたら、まず <code>input.value.trim()</code> で文字を取り出して変数に入れます。それが空文字 <code>\'\'</code> なら return で終わります。</p>', '<p>li は <code>document.createElement(\'li\')</code> で作り、<code>textContent</code> に文字を入れて <code>list.append(li)</code>。最後に <code>input.value = \'\'</code>。</p>', '<pre><code>const url = input.value.trim();\nif (url === \'\') return;\nconst li = document.createElement(\'li\');\n…</code></pre>'],
      solution: `const input = document.querySelector('#url');\nconst list = document.querySelector('#list');\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  const url = input.value.trim();\n  if (url === '') return;\n  const li = document.createElement('li');\n  li.textContent = url;\n  list.append(li);\n  input.value = '';\n});`,
      explain: `<p>ユーザーが入力したものは <code>textContent</code> で入れましょう。これで、もし <code>&lt;img …&gt;</code> のような文字が入力されても、タグとしてではなくただの文字として表示されます。</p>`
    },
    {
      id: 'ch02-ex04',
      title: '枠は4つまで',
      mode: 'dom',
      html: `<button id="add">枠を追加</button>\n<p id="msg"></p>\n<div id="grid"></div>`,
      css: `.frame { border: 2px solid teal; padding: 8px; margin: 4px; }\n#msg { color: #b3261e; }`,
      prompt: `<p>練習2の枠追加に、上限を付けます。</p>
<ul>
<li><code>#add</code> を押すと <code>#grid</code> に <code>&lt;div class="frame"&gt;</code> を追加する(文字は何でもよい)</li>
<li>すでに4つあるときは追加せず、<code>#msg</code> に <code>最大4つまでです</code> と表示する</li>
</ul>
<p>枠の数は、変数で数えても、<code>grid.children.length</code> や <code>querySelectorAll(…).length</code> で数えてもかまいません。</p>`,
      starter: `const grid = document.querySelector('#grid');\nconst msg = document.querySelector('#msg');\nconst MAX = 4;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  \n});\n`,
      tests: [
        { name: '4回押すと4つ', code: `clickAll('#add', 4); expectEqual(document.querySelectorAll('#grid .frame').length, 4); expectEqual(document.querySelector('#msg').textContent, '', '4つまではメッセージなし')` },
        { name: '5回目は増えない', code: `clickAll('#add'); expectEqual(document.querySelectorAll('#grid .frame').length, 4)` },
        { name: 'メッセージが出る', code: `expectEqual(document.querySelector('#msg').textContent, '最大4つまでです')` }
      ],
      hints: ['<p>押されたら、まず「今いくつあるか」を調べて、MAX 以上ならメッセージを出して return します。</p>', '<p>今の数は <code>grid.querySelectorAll(\'.frame\').length</code>。第1章の addVideo と同じ「早期リターン」の形です。</p>', '<pre><code>if (grid.querySelectorAll(\'.frame\').length >= MAX) {\n  msg.textContent = \'最大4つまでです\';\n  return;\n}</code></pre>'],
      solution: `const grid = document.querySelector('#grid');\nconst msg = document.querySelector('#msg');\nconst MAX = 4;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  if (grid.querySelectorAll('.frame').length >= MAX) {\n    msg.textContent = '最大4つまでです';\n    return;\n  }\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.textContent = '枠';\n  grid.append(frame);\n});`,
      explain: `<p>数を変数で数える方法だと、削除機能(次の問題)を付けたときに数を減らし忘れるバグが起きがちです。画面にある要素を数える方法なら、その心配がありません。</p>`
    },
    {
      id: 'ch02-ex05',
      title: '×ボタンで枠を消す',
      mode: 'dom',
      html: `<button id="add">枠を追加</button>\n<div id="grid"></div>`,
      css: `.frame { border: 2px solid teal; padding: 6px; margin: 4px; display: flex; justify-content: space-between; }`,
      prompt: `<p><code>#add</code> を押すと、次の形の枠を <code>#grid</code> に追加します(ここまでは書いてあります)。</p>
<pre><code data-lang="html">&lt;div class="frame"&gt;&lt;span&gt;枠1&lt;/span&gt;&lt;button class="del"&gt;×&lt;/button&gt;&lt;/div&gt;</code></pre>
<p><b>×(<code>.del</code>)を押したら、その枠だけが消える</b>ようにしてください。方法(作るときに登録 / 親にまとめて登録)はどちらでもかまいません。</p>`,
      starter: `const grid = document.querySelector('#grid');\nlet count = 0;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  count++;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.innerHTML = '<span></span><button class="del">×</button>';\n  frame.querySelector('span').textContent = \`枠\${count}\`;\n  grid.append(frame);\n});\n\n// ×が押されたら、その枠を消す\n`,
      tests: [
        { name: '3つ追加できる', code: `clickAll('#add', 3); expectEqual(document.querySelectorAll('#grid .frame').length, 3)` },
        { name: '2つ目の×で2つ目だけ消える', code: `document.querySelectorAll('#grid .del')[1].click(); expectEqual([...document.querySelectorAll('#grid .frame span')].map((s) => s.textContent), ['枠1', '枠3'])` },
        { name: 'あとから追加した枠の×も効く', code: `clickAll('#add'); const dels = document.querySelectorAll('#grid .del'); dels[dels.length - 1].click(); expectEqual([...document.querySelectorAll('#grid .frame span')].map((s) => s.textContent), ['枠1', '枠3'])` }
      ],
      hints: ['<p>×ボタンから、それを含む枠(.frame)を見つけて remove() します。</p>', '<p>親にまとめて登録するなら <code>grid.addEventListener(\'click\', (event) => { … })</code> の中で、<code>event.target.matches(\'.del\')</code> を確かめ、<code>event.target.closest(\'.frame\')</code> で枠を取り出します。</p>', '<pre><code>grid.addEventListener(\'click\', (event) => {\n  if (!event.target.matches(\'.del\')) return;\n  event.target.closest(\'.frame\')…;\n});</code></pre>'],
      solution: `const grid = document.querySelector('#grid');\nlet count = 0;\n\ndocument.querySelector('#add').addEventListener('click', () => {\n  count++;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.innerHTML = '<span></span><button class="del">×</button>';\n  frame.querySelector('span').textContent = \`枠\${count}\`;\n  grid.append(frame);\n});\n\ngrid.addEventListener('click', (event) => {\n  if (!event.target.matches('.del')) return;\n  event.target.closest('.frame').remove();\n});`,
      explain: `<p>別解:枠を作るときに <code>frame.querySelector('.del').addEventListener('click', () => frame.remove());</code> と書いても正解です。こちらは「この×はこの枠を消す」と直接つながっていてわかりやすい方法です。</p>`
    },
    {
      id: 'ch02-ex06',
      title: 'Enterキーでも追加できるフォーム',
      mode: 'dom',
      html: `<form id="form">\n  <input id="url" placeholder="URLを入れてEnter">\n  <button>追加</button>\n</form>\n<div id="grid"></div>`,
      css: `.frame { border: 2px solid teal; padding: 6px; margin: 4px; }`,
      prompt: `<p>最終アプリのURL入力欄の形です。<code>#form</code> が送信されたら(ボタンでもEnterでも)、</p>
<ol>
<li>ページの再読み込みを止める</li>
<li>入力が空でなければ、<code>#grid</code> に <code>&lt;div class="frame"&gt;</code> を追加し、<b><code>data-url</code> 属性に入力したURL</b>を、文字にもURLを入れる</li>
<li>入力欄を空にする</li>
</ol>`,
      starter: `const form = document.querySelector('#form');\nconst input = document.querySelector('#url');\nconst grid = document.querySelector('#grid');\n\n`,
      tests: [
        { name: '送信すると枠ができる', code: `setInput('#url', 'https://youtu.be/aaa'); document.querySelector('#form').requestSubmit(); const f = document.querySelectorAll('#grid .frame'); expectEqual(f.length, 1); expectEqual(f[0].textContent, 'https://youtu.be/aaa')` },
        { name: 'data-url にURLが入っている', code: `expectEqual(document.querySelector('#grid .frame').dataset.url, 'https://youtu.be/aaa')` },
        { name: '入力欄が空になる', code: `expectEqual(document.querySelector('#url').value, '')` },
        { name: '空なら追加しない', code: `setInput('#url', ''); document.querySelector('#form').requestSubmit(); expectEqual(document.querySelectorAll('#grid .frame').length, 1)` },
        { name: 'ページが再読み込みされていない', code: `expectTrue(document.querySelector('#grid') !== null, 'ページが再読み込みされました。preventDefault を忘れていませんか')` }
      ],
      hints: ['<p>form の submit イベントに登録します。最初に <code>event.preventDefault()</code>。</p>', '<p>data-url は <code>frame.dataset.url = url;</code> で設定できます。</p>', '<pre><code>form.addEventListener(\'submit\', (event) => {\n  event.preventDefault();\n  const url = input.value.trim();\n  if (url === \'\') return;\n  …\n});</code></pre>'],
      solution: `const form = document.querySelector('#form');\nconst input = document.querySelector('#url');\nconst grid = document.querySelector('#grid');\n\nform.addEventListener('submit', (event) => {\n  event.preventDefault();\n  const url = input.value.trim();\n  if (url === '') return;\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.dataset.url = url;\n  frame.textContent = url;\n  grid.append(frame);\n  input.value = '';\n});`,
      explain: `<p>button の click ではなく form の submit を使うと、Enterキーにも、スマホのキーボードの「開く/実行」ボタンにも対応できます。最終アプリのURL入力はこの形にしましょう。</p>`
    }
  ],
  connection: `<p>最終アプリの上部にある「URL入力欄と追加ボタン」、各プレイヤー枠の「×」ボタンは、この章の内容そのものです。</p>
<ul>
<li>練習6のフォーム → URLを入れてEnterで枠を追加</li>
<li>練習4の上限 → 4窓まで</li>
<li>練習5の削除 → 不要になった配信を閉じる</li>
<li><code>data-url</code> → 枠と動画をひもづける印</li>
</ul>
<p>第6章では、この枠の中に YouTube のプレイヤーを入れます。</p>`
});
