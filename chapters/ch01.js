// 第1章 JavaScriptの基本
window.CHAPTERS.push({
  id: 'ch01',
  title: 'JavaScriptの基本',
  goal: '変数・配列・オブジェクト・関数・条件分岐・繰り返しを使って、動画リストを扱う関数を自分で書ける',
  parts: ['data'],
  toc: ['変数(const と let)', '値の種類とテンプレート文字列', '関数', '条件分岐', '配列と繰り返し', 'オブジェクト', '配列の便利なメソッド'],
  sections: [
    { type: 'text', html: `
<h2>変数(const と let)</h2>
<p>変数は、値に名前をつけて覚えておく箱です。</p>
<ul>
<li><code>const</code> … あとから入れかえない箱。<b>基本はこちら</b>を使います。</li>
<li><code>let</code> … あとから入れかえる箱。数を数えるときなどに使います。</li>
</ul>
<p class="gas">GASの古いサンプルでは <code>var</code> がよく出てきます。今は <code>var</code> は使わず、<code>const</code> と <code>let</code> を使います。</p>
` },
    { type: 'example', code: `const maxPlayers = 4;
let count = 0;
count = count + 1;
count += 1;      // 「count = count + 1」の短い書き方
console.log(maxPlayers, count);

// const は入れかえられない(下の行の // を消して実行してみよう)
// maxPlayers = 5;` },
    { type: 'text', html: `
<h2>値の種類とテンプレート文字列</h2>
<p>よく使う値の種類(型)は次のとおりです。</p>
<table>
<tr><th>種類</th><th>例</th></tr>
<tr><td>数値(number)</td><td><code>4</code>, <code>1.5</code>, <code>-3</code></td></tr>
<tr><td>文字列(string)</td><td><code>'abc'</code>, <code>"配信"</code></td></tr>
<tr><td>真偽値(boolean)</td><td><code>true</code>, <code>false</code></td></tr>
<tr><td>何もない</td><td><code>null</code>(わざと空にした)、<code>undefined</code>(まだ決まっていない)</td></tr>
<tr><td>配列</td><td><code>['a', 'b']</code></td></tr>
<tr><td>オブジェクト</td><td><code>{ id: 'a', title: '…' }</code></td></tr>
</table>
<p>文字列の中に変数を埋め込むときは、<b>バッククォート</b> <code>\`</code> で囲んで <code>\${ }</code> を使います(テンプレート文字列)。Windows の日本語キーボードでは <kbd>Shift</kbd>+<kbd>@</kbd> で入力できます。</p>
` },
    { type: 'example', code: `const name = 'Aさん';
const n = 3;
console.log(\`\${name}の配信は\${n}窓目です\`);
console.log(name + 'の配信は' + n + '窓目です'); // + でつなぐ古い書き方
console.log(typeof n, typeof name);` },
    { type: 'text', html: `
<h2>関数</h2>
<p>関数は「入力(引数)を受け取って、結果(戻り値)を返す」処理のまとまりです。<code>return</code> で結果を返します。</p>
<p>書き方は2通りあります。どちらも同じように使えます。</p>
` },
    { type: 'example', code: `// ふつうの関数
function double(x) {
  return x * 2;
}

// アロー関数(=> を使う短い書き方)
const triple = (x) => {
  return x * 3;
};

// 1行で返すだけなら { } と return を省略できる
const half = (x) => x / 2;

console.log(double(5), triple(5), half(5));`, note: `<p>このあとの練習問題では、テストが <code>関数名(…)</code> を呼び出して結果を確かめます。<b>関数名は問題文どおりに</b>しましょう。</p>` },
    { type: 'text', html: `
<h2>条件分岐</h2>
<p><code>if</code> で「〜のときだけ」処理をします。比べるときは <code>===</code>(等しい)と <code>!==</code>(等しくない)を使います。</p>
<p class="note"><code>==</code>(イコール2つ)は <code>'4' == 4</code> が true になるなど、型がちがっても等しいとみなすことがあり、まちがいのもとです。いつも <code>===</code> を使いましょう。</p>
` },
    { type: 'example', code: `const count = 3;

if (count === 0) {
  console.log('まだ動画がありません');
} else if (count <= 2) {
  console.log('横に並べます');
} else {
  console.log('2×2 に並べます');
}

// かつ(&&)・または(||)・ではない(!)
const isLive = true;
if (count >= 1 && isLive) console.log('配信中のものがあります');` },
    { type: 'text', html: `
<h2>配列と繰り返し</h2>
<p>配列は、値を順番に並べたものです。<code>[0]</code> が1つ目です(0から数えます)。</p>
` },
    { type: 'example', code: `const ids = ['aaa', 'bbb', 'ccc'];
console.log(ids[0], ids.length);   // 1つ目と、個数

ids.push('ddd');                   // 最後に追加
console.log(ids);
console.log(ids.includes('bbb'));  // 入っているか

// for...of:1つずつ取り出す
for (const id of ids) {
  console.log('動画ID:', id);
}

// 番号も使いたいときは、ふつうの for
for (let i = 0; i < ids.length; i++) {
  console.log(i + 1, '窓目:', ids[i]);
}` },
    { type: 'text', html: `
<h2>オブジェクト</h2>
<p>オブジェクトは、名前(キー)と値の組をまとめたものです。1本の動画の情報をひとまとめにするのにぴったりです。</p>
` },
    { type: 'example', code: `const video = {
  id: 'abc123',
  title: '企画配信 Aさん視点',
  startTime: '2026-05-01T12:00:05Z'
};
console.log(video.title);       // . で取り出す
video.offset = 5;               // あとから追加もできる
console.log(video);

// 動画のリスト = オブジェクトの配列
const videos = [
  { id: 'a1', title: 'Aさん視点', isLive: false },
  { id: 'b2', title: 'Bさん視点', isLive: true }
];
console.log(videos[1].title);` },
    { type: 'text', html: `
<h2>配列の便利なメソッド</h2>
<p>配列には、for を書かなくても「全部を変換する」「条件に合うものを探す」ためのメソッドがあります。最終アプリでもたくさん使います。</p>
<table>
<tr><th>メソッド</th><th>やること</th><th>返すもの</th></tr>
<tr><td><code>forEach(fn)</code></td><td>1つずつ fn を実行</td><td>なし</td></tr>
<tr><td><code>map(fn)</code></td><td>1つずつ fn で変換</td><td>変換後の新しい配列</td></tr>
<tr><td><code>filter(fn)</code></td><td>fn が true のものだけ残す</td><td>新しい配列</td></tr>
<tr><td><code>find(fn)</code></td><td>fn が true の最初の1つを探す</td><td>見つかった要素(なければ undefined)</td></tr>
</table>
` },
    { type: 'example', code: `const videos = [
  { id: 'a1', title: 'Aさん視点', isLive: false },
  { id: 'b2', title: 'Bさん視点', isLive: true },
  { id: 'c3', title: 'Cさん視点', isLive: false }
];

const titles = videos.map((v) => v.title);
console.log(titles);

const lives = videos.filter((v) => v.isLive);
console.log(lives.length, '本が配信中');

const found = videos.find((v) => v.id === 'c3');
console.log(found.title);

videos.forEach((v, i) => console.log(i, v.id));` }
  ],
  exercises: [
    {
      id: 'ch01-ex01',
      title: 'プレイヤーの名前を作る',
      prompt: `<p>番号 <code>index</code>(0から始まる)を受け取って、<code>"プレイヤー1"</code> のような名前を返す関数 <code>playerLabel(index)</code> を作ってください。</p>
<ul><li><code>playerLabel(0)</code> → <code>"プレイヤー1"</code></li><li><code>playerLabel(3)</code> → <code>"プレイヤー4"</code></li></ul>`,
      starter: `function playerLabel(index) {\n  \n}\n\nconsole.log(playerLabel(0));\n`,
      tests: [
        { name: 'playerLabel(0) は "プレイヤー1"', code: `expectEqual(playerLabel(0), 'プレイヤー1')` },
        { name: 'playerLabel(3) は "プレイヤー4"', code: `expectEqual(playerLabel(3), 'プレイヤー4')` }
      ],
      hints: ['<p>人間が数える番号は、index に 1 を足したものです。それを「プレイヤー」の後ろにつなげて return します。</p>', '<p>テンプレート文字列 <code>\`…\${式}…\`</code> を使うと、文字列の中に計算結果を入れられます。</p>', '<pre><code>return `プレイヤー${…}`;</code></pre>'],
      solution: `function playerLabel(index) {\n  return \`プレイヤー\${index + 1}\`;\n}`,
      explain: `<p><code>'プレイヤー' + index + 1</code> と書くと、<code>"プレイヤー01"</code> になってしまいます。文字列に + で数をつなぐと、左から順に「文字列としてつなぐ」からです。<code>\${index + 1}</code> なら、先に計算されます。</p>`
    },
    {
      id: 'ch01-ex02',
      title: '秒数を合計する(for...of)',
      prompt: `<p>秒数の配列を受け取って、合計を返す関数 <code>sumSeconds(list)</code> を、<code>for...of</code> を使って作ってください。</p>
<ul><li><code>sumSeconds([10, 20, 30])</code> → <code>60</code></li><li><code>sumSeconds([])</code> → <code>0</code></li></ul>`,
      starter: `function sumSeconds(list) {\n  let total = 0;\n  // ここで list を1つずつ足していく\n\n  return total;\n}\n\nconsole.log(sumSeconds([10, 20, 30]));\n`,
      tests: [
        { name: '[10, 20, 30] の合計は 60', code: `expectEqual(sumSeconds([10, 20, 30]), 60)` },
        { name: '空の配列は 0', code: `expectEqual(sumSeconds([]), 0)` },
        { name: '[5] は 5', code: `expectEqual(sumSeconds([5]), 5)` }
      ],
      hints: ['<p>total に、配列の値を1つずつ足していきます。</p>', '<p><code>for (const s of list) { … }</code> で、s に1つずつ値が入ります。</p>', '<pre><code>for (const s of list) {\n  total += …;\n}</code></pre>'],
      solution: `function sumSeconds(list) {\n  let total = 0;\n  for (const s of list) {\n    total += s;\n  }\n  return total;\n}`,
      explain: `<p>total は値が変わっていくので <code>let</code>、ループの中の s は1周ごとに新しく作られるので <code>const</code> で大丈夫です。</p>`
    },
    {
      id: 'ch01-ex03',
      title: '動画を追加する(上限4つ・重複なし)',
      prompt: `<p>動画IDの配列 <code>list</code> と、追加したいID <code>id</code> を受け取って、<b>追加したあとの新しい配列</b>を返す関数 <code>addVideo(list, id)</code> を作ってください。</p>
<ul>
<li>すでに4つあるときは、追加せずに元の配列をそのまま返す</li>
<li>同じIDがすでに入っているときも、追加せずに元の配列を返す</li>
<li>元の配列 <code>list</code> は変更しない(<code>push</code> を使わない)</li>
</ul>
<p>例:<code>addVideo(['a'], 'b')</code> → <code>['a', 'b']</code></p>`,
      starter: `const MAX = 4;\n\nfunction addVideo(list, id) {\n  \n}\n\nconsole.log(addVideo(['a'], 'b'));\n`,
      tests: [
        { name: "['a'] に 'b' を追加", code: `expectEqual(addVideo(['a'], 'b'), ['a', 'b'])` },
        { name: '空の配列に追加', code: `expectEqual(addVideo([], 'x'), ['x'])` },
        { name: '4つあるときは追加しない', code: `expectEqual(addVideo(['a','b','c','d'], 'e'), ['a','b','c','d'])` },
        { name: '同じIDは追加しない', code: `expectEqual(addVideo(['a','b'], 'a'), ['a','b'])` },
        { name: '元の配列を変えていない', code: `const orig = ['a']; addVideo(orig, 'b'); expectEqual(orig, ['a'], '元の配列')` }
      ],
      hints: ['<p>まず「追加しない場合」を if で先に判定して、そのときは <code>return list;</code> で終わらせます。残りが「追加する場合」です。</p>', '<p>個数は <code>list.length</code>、入っているかは <code>list.includes(id)</code>。新しい配列は <code>[...list, id]</code> で作れます(<code>...</code> は中身を展開する書き方)。</p>', '<pre><code>if (list.length >= MAX || …) {\n  return list;\n}\nreturn [...list, id];</code></pre>'],
      solution: `const MAX = 4;\n\nfunction addVideo(list, id) {\n  if (list.length >= MAX || list.includes(id)) {\n    return list;\n  }\n  return [...list, id];\n}`,
      explain: `<p>「ダメな場合を先に return で外す」書き方を<b>早期リターン</b>といいます。if の入れ子が深くならず、読みやすくなります。</p><p><code>push</code> は元の配列そのものを変えてしまいます。元を変えずに新しい配列を作るほうが、思わぬバグが起きにくくなります。</p>`
    },
    {
      id: 'ch01-ex04',
      title: 'IDの一覧と、IDで動画を探す(map / find)',
      prompt: `<p>動画オブジェクトの配列を扱う関数を2つ作ってください。</p>
<ol>
<li><code>getIds(videos)</code> … 各動画の <code>id</code> だけを並べた配列を返す</li>
<li><code>findVideo(videos, id)</code> … <code>id</code> が一致する動画オブジェクトを返す。見つからなければ <code>null</code> を返す</li>
</ol>`,
      starter: `const videos = [\n  { id: 'a1', title: 'Aさん視点' },\n  { id: 'b2', title: 'Bさん視点' },\n  { id: 'c3', title: 'Cさん視点' }\n];\n\nfunction getIds(videos) {\n  \n}\n\nfunction findVideo(videos, id) {\n  \n}\n\nconsole.log(getIds(videos));\nconsole.log(findVideo(videos, 'b2'));\n`,
      tests: [
        { name: 'getIds で id の配列になる', code: `expectEqual(getIds([{id:'a1',title:'A'},{id:'b2',title:'B'}]), ['a1','b2'])` },
        { name: 'getIds([]) は []', code: `expectEqual(getIds([]), [])` },
        { name: 'findVideo で見つかる', code: `expectEqual(findVideo([{id:'a1',title:'A'},{id:'b2',title:'B'}], 'b2'), {id:'b2',title:'B'})` },
        { name: '見つからなければ null', code: `expectEqual(findVideo([{id:'a1',title:'A'}], 'zz'), null)` }
      ],
      hints: ['<p>「全部を変換」は map、「条件に合う最初の1つ」は find です。</p>', '<p><code>videos.map((v) => v.id)</code> のように、1つ分をどう変えるかをアロー関数で書きます。find は見つからないと <code>undefined</code> を返すので、null に変える必要があります。</p>', '<pre><code>const found = videos.find((v) => v.id === id);\nif (found === undefined) return null;\nreturn found;</code></pre>'],
      solution: `function getIds(videos) {\n  return videos.map((v) => v.id);\n}\n\nfunction findVideo(videos, id) {\n  const found = videos.find((v) => v.id === id);\n  return found ?? null;\n}`,
      explain: `<p><code>??</code> は「左が null か undefined なら右を使う」という書き方です。<code>found ?? null</code> で「見つからなければ null」を1行で書けます。if で書いても正解です。</p>`
    },
    {
      id: 'ch01-ex05',
      title: '窓の数からレイアウト名を決める(if)',
      prompt: `<p>動画の数 <code>count</code> を受け取って、レイアウト名を返す関数 <code>layoutName(count)</code> を作ってください。</p>
<table><tr><th>count</th><th>返す値</th></tr>
<tr><td>0</td><td><code>"empty"</code></td></tr>
<tr><td>1</td><td><code>"single"</code></td></tr>
<tr><td>2</td><td><code>"duo"</code></td></tr>
<tr><td>3 または 4</td><td><code>"quad"</code></td></tr>
<tr><td>それ以外(5以上や負の数)</td><td><code>"invalid"</code></td></tr></table>`,
      starter: `function layoutName(count) {\n  \n}\n\nconsole.log(layoutName(3));\n`,
      tests: [
        { name: '0 → empty', code: `expectEqual(layoutName(0), 'empty')` },
        { name: '1 → single', code: `expectEqual(layoutName(1), 'single')` },
        { name: '2 → duo', code: `expectEqual(layoutName(2), 'duo')` },
        { name: '3 → quad', code: `expectEqual(layoutName(3), 'quad')` },
        { name: '4 → quad', code: `expectEqual(layoutName(4), 'quad')` },
        { name: '5 → invalid', code: `expectEqual(layoutName(5), 'invalid')` },
        { name: '-1 → invalid', code: `expectEqual(layoutName(-1), 'invalid')` }
      ],
      hints: ['<p>if / else if を上から順に並べて、当てはまったら return します。</p>', '<p>「3 または 4」は <code>count === 3 || count === 4</code> と書きます。</p>', '<pre><code>if (count === 0) return \'empty\';\nif (count === 1) return \'single\';\n…\nreturn \'invalid\';</code></pre>'],
      solution: `function layoutName(count) {\n  if (count === 0) return 'empty';\n  if (count === 1) return 'single';\n  if (count === 2) return 'duo';\n  if (count === 3 || count === 4) return 'quad';\n  return 'invalid';\n}`,
      explain: `<p>最後の <code>return 'invalid';</code> は「上のどれにも当てはまらなかった」場合です。第3章では、この名前をCSSのクラス名に使って、窓の数に合わせてレイアウトを切りかえます。</p>`
    },
    {
      id: 'ch01-ex06',
      title: '秒数を「1:02:03」の形にする',
      prompt: `<p>秒数 <code>sec</code>(0以上の数)を受け取って、時刻表示の文字列を返す関数 <code>formatTime(sec)</code> を作ってください。</p>
<ul>
<li>1時間未満は <code>分:秒</code>(秒は2けた)… <code>formatTime(125)</code> → <code>"2:05"</code></li>
<li>1時間以上は <code>時:分:秒</code>(分と秒は2けた)… <code>formatTime(3723)</code> → <code>"1:02:03"</code></li>
<li>小数は切り捨て … <code>formatTime(59.9)</code> → <code>"0:59"</code></li>
</ul>`,
      starter: `function formatTime(sec) {\n  \n}\n\nconsole.log(formatTime(3723));\n`,
      tests: [
        { name: '125 → "2:05"', code: `expectEqual(formatTime(125), '2:05')` },
        { name: '0 → "0:00"', code: `expectEqual(formatTime(0), '0:00')` },
        { name: '59.9 → "0:59"', code: `expectEqual(formatTime(59.9), '0:59')` },
        { name: '3600 → "1:00:00"', code: `expectEqual(formatTime(3600), '1:00:00')` },
        { name: '3723 → "1:02:03"', code: `expectEqual(formatTime(3723), '1:02:03')` },
        { name: '36000 → "10:00:00"', code: `expectEqual(formatTime(36000), '10:00:00')` }
      ],
      hints: ['<p>まず小数を切り捨ててから、時・分・秒に分けます。時 = 3600秒で割った商、分 = 残りを60で割った商、秒 = 60で割った余りです。</p>', '<p>切り捨ては <code>Math.floor(x)</code>、余りは <code>x % 60</code>。2けたにするには <code>String(n).padStart(2, \'0\')</code> を使います。</p>', '<pre><code>const s = Math.floor(sec);\nconst h = Math.floor(s / 3600);\nconst m = Math.floor((s % 3600) / 60);\nconst ss = s % 60;</code></pre>'],
      solution: `function formatTime(sec) {\n  const s = Math.floor(sec);\n  const h = Math.floor(s / 3600);\n  const m = Math.floor((s % 3600) / 60);\n  const ss = String(s % 60).padStart(2, '0');\n  if (h > 0) {\n    return \`\${h}:\${String(m).padStart(2, '0')}:\${ss}\`;\n  }\n  return \`\${m}:\${ss}\`;\n}`,
      explain: `<p>YouTube のプレイヤーは現在の再生位置を「秒(小数あり)」で教えてくれます(第6章)。それを画面に出すときにこの関数が使えます。</p>`
    }
  ],
  connection: `<p>最終アプリでは、追加した動画を配列で管理します。例えば次のような形です。</p>
<pre><code>const players = [
  { videoId: 'a1', startTime: '2026-05-01T12:00:05Z', offset: 0, player: null },
  { videoId: 'b2', startTime: '2026-05-01T12:00:17Z', offset: 12, player: null }
];</code></pre>
<p><code>addVideo</code> の「上限4つ・重複なし」の判定、<code>layoutName</code> の窓の数によるレイアウト切りかえ、<code>formatTime</code> の時刻表示は、ほぼそのまま最終アプリで使えます。</p>`
});
