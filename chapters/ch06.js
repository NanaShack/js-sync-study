// 第6章 YouTube IFrame Player API
window.CHAPTERS.push({
  id: 'ch06',
  title: 'YouTube IFrame Player API',
  goal: '複数のYouTubeプレイヤーを並べて、一括再生・一括停止・一括シーク・±1秒の微調整ができる',
  parts: ['player'],
  toc: ['APIを読み込む', '1窓のプレイヤーを作る', '再生・停止・シーク', '準備ができるのを待つ', '複数のプレイヤーを配列で管理する', '一括シークとずれの適用', '±1秒の微調整', '自動再生とiPhoneの注意点'],
  sections: [
    { type: 'text', html: `
<h2>APIを読み込む</h2>
<p>YouTube の IFrame Player API を使うと、埋め込んだプレイヤーを JavaScript から操作できます(再生・停止・シーク・現在の位置の取得など)。</p>
<p>使い方の流れは次のとおりです。</p>
<ol>
<li><code>https://www.youtube.com/iframe_api</code> を script タグで読み込む</li>
<li>読み込みが終わると、自分で用意した <code>onYouTubeIframeAPIReady</code> という名前の関数が<b>自動で呼ばれる</b></li>
<li>その中で <code>new YT.Player(要素のid, 設定)</code> を作る</li>
<li>プレイヤーの準備ができると、設定の <code>events.onReady</code> に書いた関数が呼ばれる</li>
<li>それ以降、<code>player.playVideo()</code> などで操作できる</li>
</ol>
<p class="warn">この章の例題と練習は、YouTube から動画を読み込むのでネットにつながっている必要があります。動画ID <code>M7lc1UVf-VE</code> は YouTube 公式ドキュメントでも使われているサンプル動画です。好きな配信アーカイブのIDに入れかえて試してみましょう(埋め込みが禁止されている動画は再生できません)。</p>

<h2>1窓のプレイヤーを作る</h2>
` },
    { type: 'example', mode: 'dom', title: '1窓を表示して、準備ができたらログを出す', html: `<div id="player"></div>`, code: `// 1. API を読み込む
const tag = document.createElement('script');
tag.src = 'https://www.youtube.com/iframe_api';
document.head.append(tag);

let player;

// 2. 読み込みが終わると自動で呼ばれる(名前を変えてはいけない)
function onYouTubeIframeAPIReady() {
  // 3. #player の場所にプレイヤーを作る
  player = new YT.Player('player', {
    width: '100%',
    height: '240',
    videoId: 'M7lc1UVf-VE',
    playerVars: {
      playsinline: 1     // iPhone で全画面にならずに再生する
    },
    events: {
      onReady: () => {
        console.log('準備完了。長さ:', player.getDuration(), '秒');
      }
    }
  });
}`, note: `<p><code>new YT.Player('player', …)</code> の <code>'player'</code> は要素の id です(<code>#</code> は付けません)。その div が iframe(プレイヤー)に置きかわります。</p>` },
    { type: 'text', html: `
<h2>再生・停止・シーク</h2>
<table>
<tr><th>メソッド</th><th>やること</th></tr>
<tr><td><code>player.playVideo()</code></td><td>再生</td></tr>
<tr><td><code>player.pauseVideo()</code></td><td>一時停止</td></tr>
<tr><td><code>player.seekTo(秒, true)</code></td><td>指定した位置へ移動(2つ目の true は「まだ読み込んでいない部分にも移動する」)</td></tr>
<tr><td><code>player.getCurrentTime()</code></td><td>今の再生位置(秒・小数あり)</td></tr>
<tr><td><code>player.getPlayerState()</code></td><td>状態(1 = 再生中、2 = 一時停止 など。<code>YT.PlayerState.PLAYING</code> のような名前でも書ける)</td></tr>
<tr><td><code>player.mute()</code> / <code>unMute()</code></td><td>ミュート / 解除</td></tr>
<tr><td><code>player.loadVideoById(id)</code></td><td>別の動画に切りかえる</td></tr>
</table>
<p>状態が変わったときは <code>events.onStateChange</code> に書いた関数が呼ばれます。</p>
` },
    { type: 'example', mode: 'dom', title: 'ボタンで操作する', html: `<div id="player"></div>
<p>
  <button id="play">▶ 再生</button>
  <button id="pause">❚❚ 停止</button>
  <button id="back">−10秒</button>
  <button id="where">今の位置</button>
</p>`, code: `const tag = document.createElement('script');
tag.src = 'https://www.youtube.com/iframe_api';
document.head.append(tag);

let player;
function onYouTubeIframeAPIReady() {
  player = new YT.Player('player', {
    width: '100%', height: '220', videoId: 'M7lc1UVf-VE',
    playerVars: { playsinline: 1 },
    events: {
      onStateChange: (event) => {
        console.log('状態が変わった:', event.data);
      }
    }
  });
}

document.querySelector('#play').addEventListener('click', () => player.playVideo());
document.querySelector('#pause').addEventListener('click', () => player.pauseVideo());
document.querySelector('#back').addEventListener('click', () => {
  player.seekTo(Math.max(0, player.getCurrentTime() - 10), true);
});
document.querySelector('#where').addEventListener('click', () => {
  console.log(player.getCurrentTime().toFixed(1), '秒');
});` },
    { type: 'text', html: `
<h2>準備ができるのを待つ</h2>
<p>プレイヤーは作った直後にはまだ操作できません。onReady が呼ばれるまで待つ必要があります。複数のプレイヤーを作るときは、それぞれの onReady を <b>Promise</b> にしておくと、<code>await Promise.all(…)</code> で「全部そろうまで待つ」が書けます。</p>
` },
    { type: 'example', runnable: false, title: 'onReady を Promise にする', code: `function createPlayer(elementId, videoId) {
  return new Promise((resolve) => {
    new YT.Player(elementId, {
      videoId: videoId,
      playerVars: { playsinline: 1 },
      events: {
        onReady: (event) => resolve(event.target)   // 準備できたプレイヤーを渡す
      }
    });
  });
}

// 使い方(async 関数の中で)
const players = await Promise.all([
  createPlayer('p1', 'aaaaaaaaaa1'),
  createPlayer('p2', 'bbbbbbbbbb2')
]);`, note: `<p>第5章の sleep とまったく同じ形です。「時間がたったら」の代わりに「準備ができたら」resolve を呼んでいます。</p>` },
    { type: 'text', html: `
<h2>複数のプレイヤーを配列で管理する</h2>
<p>プレイヤーを配列に入れておけば、<code>forEach</code> で一括操作できます。最終アプリでは、プレイヤーと一緒に「ずれ(offset)」も持たせたいので、オブジェクトの配列にします。</p>
<pre><code>const entries = [
  { videoId: 'bbbbbbbbbb2', offset: 0,  player: プレイヤー },
  { videoId: 'aaaaaaaaaa1', offset: 12, player: プレイヤー }
];</code></pre>
` },
    { type: 'example', mode: 'dom', title: '2窓を一括操作する', html: `<div id="grid">
  <div class="frame"><div id="p1"></div></div>
  <div class="frame"><div id="p2"></div></div>
</div>
<p><button id="play">▶ 一括再生</button> <button id="pause">❚❚ 一括停止</button></p>`, css: `#grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.frame { aspect-ratio: 16 / 9; background: #111; }
.frame iframe { width: 100%; height: 100%; }`, code: `const tag = document.createElement('script');
tag.src = 'https://www.youtube.com/iframe_api';
document.head.append(tag);

const VIDEO_IDS = ['M7lc1UVf-VE', 'M7lc1UVf-VE'];  // 好きなIDに入れかえてOK
let players = [];

function createPlayer(elementId, videoId) {
  return new Promise((resolve) => {
    new YT.Player(elementId, {
      videoId, playerVars: { playsinline: 1 },
      events: { onReady: (e) => resolve(e.target) }
    });
  });
}

async function onYouTubeIframeAPIReady() {
  players = await Promise.all(VIDEO_IDS.map((id, i) => createPlayer('p' + (i + 1), id)));
  console.log(players.length, '個のプレイヤーが準備できました');
}

document.querySelector('#play').addEventListener('click', () => {
  players.forEach((p) => p.playVideo());
});
document.querySelector('#pause').addEventListener('click', () => {
  players.forEach((p) => p.pauseVideo());
});`, note: `<p><code>{ videoId }</code> は <code>{ videoId: videoId }</code> の省略形です(名前が同じときに使える)。</p>` },
    { type: 'text', html: `
<h2>一括シークとずれの適用</h2>
<p>第4章で考えたとおり、基準(offset 0)の位置が <code>base</code> 秒のとき、各プレイヤーは <code>base − offset</code> 秒にします。</p>
<pre><code>function seekAll(entries, base) {
  entries.forEach((e) => {
    e.player.seekTo(Math.max(0, base - e.offset), true);
  });
}</code></pre>
<p>「同期ボタン」を押したら、基準のプレイヤーの <code>getCurrentTime()</code> を base にして seekAll すれば、全員の位置がそろいます。</p>

<h2>±1秒の微調整</h2>
<p>配信の遅延などで、開始時刻の計算だけでは1〜2秒ずれることがあります。そこで、プレイヤーごとに「この動画を1秒進める/戻す」ボタンを付けます。</p>
<ul>
<li>その場でずらす:<code>seekTo(getCurrentTime() + 1, true)</code></li>
<li>次に同期したときもずれが残るように、<b>offset も一緒に変える</b>(1秒進めたら offset を 1 減らす)</li>
</ul>

<h2>自動再生とiPhoneの注意点</h2>
<ul>
<li>ブラウザは、<b>ユーザーが何も操作していないのに音付きで再生する</b>ことを禁止しています。最初の再生は、ボタンのクリックの中で <code>playVideo()</code> を呼ぶようにしましょう。ミュートなら自動再生できます。</li>
<li>iPhone の Safari では、音の出る動画を複数同時に再生できないことがあります(1つ再生すると他が止まる)。同時視聴アプリは<b>PCで使うのが基本</b>と考え、iPhone では「1つ以外はミュート」で使う、などの工夫が必要です。</li>
<li>iPhone では <code>playerVars: { playsinline: 1 }</code> がないと全画面で再生されてしまいます。</li>
<li>動画によっては埋め込みが禁止されていて、プレイヤーにエラーが表示されます(<code>events.onError</code> で検知できます)。</li>
<li><code>file://</code> で開いたページではプレイヤーが正しく動きません。Live Server か GitHub Pages で確かめましょう。</li>
</ul>
` }
  ],
  exercises: [
    {
      id: 'ch06-ex01',
      title: '1窓のプレイヤーを表示する',
      mode: 'youtube',
      html: `<div id="player"></div>`,
      prompt: `<p>APIを読み込んで、<code>#player</code> の場所に動画ID <code>M7lc1UVf-VE</code>(または好きな動画)のプレイヤーを作ってください。準備ができたら <code>console.log('準備完了')</code> を表示します。</p>
<p>YouTube の読み込みが必要なので、判定はチェックリストで自分で行います。</p>`,
      starter: `// 1. iframe_api を読み込む script タグを作って追加する\n\n\nlet player;\n\n// 2. 読み込みが終わると呼ばれる関数\nfunction onYouTubeIframeAPIReady() {\n  // 3. new YT.Player(…) を作る\n\n}\n`,
      checklist: ['実行するとプレイヤーが表示された', '出力欄に「準備完了」が出た', '動画IDを別の動画に変えても表示できた'],
      hints: ['<p>script タグは <code>document.createElement(\'script\')</code> で作り、<code>src</code> に <code>https://www.youtube.com/iframe_api</code> を入れて <code>document.head.append(…)</code>。</p>', '<p>new YT.Player の2つ目の引数は設定のオブジェクトで、<code>videoId</code> と <code>events: { onReady: … }</code> を書きます。</p>', '<pre><code>player = new YT.Player(\'player\', {\n  width: \'100%\',\n  height: \'240\',\n  videoId: \'M7lc1UVf-VE\',\n  playerVars: { playsinline: 1 },\n  events: { onReady: () => console.log(\'準備完了\') }\n});</code></pre>'],
      solution: `const tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nlet player;\n\nfunction onYouTubeIframeAPIReady() {\n  player = new YT.Player('player', {\n    width: '100%',\n    height: '240',\n    videoId: 'M7lc1UVf-VE',\n    playerVars: { playsinline: 1 },\n    events: {\n      onReady: () => console.log('準備完了')\n    }\n  });\n}`,
      explain: `<p>何も表示されないときは、①出力欄のエラー ②<code>onYouTubeIframeAPIReady</code> のスペル(大文字・小文字)③id の指定に <code>#</code> を付けていないか、を確認しましょう。</p>`
    },
    {
      id: 'ch06-ex02',
      title: '再生・停止・シークのボタン',
      mode: 'youtube',
      html: `<div id="player"></div>\n<p>\n  <button id="play">▶ 再生</button>\n  <button id="pause">❚❚ 停止</button>\n  <button id="to60">1:00 へ</button>\n  <button id="plus1">+1秒</button>\n  <button id="minus1">−1秒</button>\n</p>\n<p id="time">0:00</p>`,
      prompt: `<p>プレイヤーの下にあるボタンを動くようにしてください。</p>
<ul>
<li><code>#play</code> 再生、<code>#pause</code> 停止</li>
<li><code>#to60</code> 60秒の位置へ</li>
<li><code>#plus1</code> / <code>#minus1</code> 今の位置から1秒進める / 戻す</li>
<li>おまけ:0.5秒ごとに <code>#time</code> に今の位置を表示する(第1章の formatTime が使えます。<code>setInterval(関数, 500)</code>)</li>
</ul>`,
      starter: `const tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nlet player;\nfunction onYouTubeIframeAPIReady() {\n  player = new YT.Player('player', {\n    width: '100%', height: '220', videoId: 'M7lc1UVf-VE',\n    playerVars: { playsinline: 1 }\n  });\n}\n\n// ここからボタンの処理\n`,
      checklist: ['再生と停止ができる', '「1:00 へ」で60秒の位置に移動する', '±1秒で少しだけ進む・戻る', '(おまけ)今の位置が表示される'],
      hints: ['<p>ボタンごとに addEventListener(\'click\', …) を登録し、中で player のメソッドを呼びます。</p>', '<p>1秒進めるのは <code>player.seekTo(player.getCurrentTime() + 1, true)</code>。</p>'],
      solution: `const tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nlet player;\nfunction onYouTubeIframeAPIReady() {\n  player = new YT.Player('player', {\n    width: '100%', height: '220', videoId: 'M7lc1UVf-VE',\n    playerVars: { playsinline: 1 }\n  });\n}\n\nfunction formatTime(sec) {\n  const s = Math.floor(sec);\n  const h = Math.floor(s / 3600);\n  const m = Math.floor((s % 3600) / 60);\n  const ss = String(s % 60).padStart(2, '0');\n  return h > 0 ? \`\${h}:\${String(m).padStart(2, '0')}:\${ss}\` : \`\${m}:\${ss}\`;\n}\n\nconst $ = (sel) => document.querySelector(sel);\n$('#play').addEventListener('click', () => player.playVideo());\n$('#pause').addEventListener('click', () => player.pauseVideo());\n$('#to60').addEventListener('click', () => player.seekTo(60, true));\n$('#plus1').addEventListener('click', () => player.seekTo(player.getCurrentTime() + 1, true));\n$('#minus1').addEventListener('click', () => player.seekTo(Math.max(0, player.getCurrentTime() - 1), true));\n\nsetInterval(() => {\n  if (player && player.getCurrentTime) {\n    $('#time').textContent = formatTime(player.getCurrentTime());\n  }\n}, 500);`,
      explain: `<p><code>const $ = (sel) => document.querySelector(sel);</code> のように短い名前の関数を作っておくと、何度も書く <code>document.querySelector</code> を短くできます。</p><p>setInterval の中で <code>player.getCurrentTime</code> があるか確かめているのは、プレイヤーの準備前に呼ぶとエラーになるからです。</p>`
    },
    {
      id: 'ch06-ex03',
      title: '一括再生・一括停止の関数',
      prompt: `<p>プレイヤーの配列を受け取って、全部を再生する <code>playAll(players)</code> と、全部を停止する <code>pauseAll(players)</code> を作ってください。</p>
<p>この問題は自動判定できるように、本物の YouTube プレイヤーの代わりに、同じメソッドを持つ「にせものプレイヤー」で確かめます。下のコードで試せます。</p>`,
      starter: `function playAll(players) {\n  \n}\n\nfunction pauseAll(players) {\n  \n}\n\n// にせものプレイヤー(本物と同じ名前のメソッドを持つ)\nfunction fakePlayer(name) {\n  return {\n    playVideo() { console.log(name, '再生'); },\n    pauseVideo() { console.log(name, '停止'); }\n  };\n}\nconst players = [fakePlayer('A'), fakePlayer('B')];\nplayAll(players);\npauseAll(players);\n`,
      tests: [
        { name: 'playAll で全員が再生される', code: `const calls = []; const ps = ['A', 'B', 'C'].map((n) => ({ playVideo() { calls.push('play ' + n); }, pauseVideo() { calls.push('pause ' + n); } })); playAll(ps); expectEqual(calls, ['play A', 'play B', 'play C'])` },
        { name: 'pauseAll で全員が停止される', code: `const calls = []; const ps = ['A', 'B'].map((n) => ({ playVideo() { calls.push('play ' + n); }, pauseVideo() { calls.push('pause ' + n); } })); pauseAll(ps); expectEqual(calls, ['pause A', 'pause B'])` },
        { name: '空の配列でもエラーにならない', code: `playAll([]); pauseAll([]);` }
      ],
      hints: ['<p>配列の全部に同じことをする = forEach です。</p>', '<pre><code>players.forEach((p) => p.playVideo());</code></pre>'],
      solution: `function playAll(players) {\n  players.forEach((p) => p.playVideo());\n}\n\nfunction pauseAll(players) {\n  players.forEach((p) => p.pauseVideo());\n}`,
      explain: `<p>本物のプレイヤーでも同じ名前のメソッドを持っているので、このコードはそのまま最終アプリで使えます。「にせもの」で確かめられるように関数を分けておくのは、プロの開発でもよく使うテクニックです。</p>`
    },
    {
      id: 'ch06-ex04',
      title: 'ずれを考えて一括シークする',
      prompt: `<p><code>{ player, offset }</code> の配列 <code>entries</code> と、基準の位置 <code>base</code>(秒)を受け取って、各プレイヤーを <code>base − offset</code> 秒(マイナスなら 0)にシークする関数 <code>seekAll(entries, base)</code> を作ってください。</p>
<p>シークは <code>player.seekTo(秒, true)</code> で行います(2つ目の引数 <code>true</code> も付けてください)。</p>`,
      starter: `function seekAll(entries, base) {\n  \n}\n\nfunction fakePlayer(name) {\n  return { seekTo(sec, allow) { console.log(name, sec, '秒へ', allow); } };\n}\nseekAll([\n  { player: fakePlayer('B'), offset: 0 },\n  { player: fakePlayer('A'), offset: 12 },\n  { player: fakePlayer('C'), offset: 53 }\n], 30);\n`,
      tests: [
        { name: '各プレイヤーが正しい位置へ', code: `const calls = []; const mk = (n) => ({ seekTo(s, a) { calls.push([n, s, a]); } }); seekAll([{ player: mk('B'), offset: 0 }, { player: mk('A'), offset: 12 }, { player: mk('C'), offset: 53 }], 100); expectEqual(calls, [['B', 100, true], ['A', 88, true], ['C', 47, true]])` },
        { name: 'マイナスは 0', code: `const calls = []; const mk = (n) => ({ seekTo(s, a) { calls.push([n, s]); } }); seekAll([{ player: mk('B'), offset: 0 }, { player: mk('C'), offset: 53 }], 30); expectEqual(calls, [['B', 30], ['C', 0]])` }
      ],
      hints: ['<p>forEach で1つずつ、第4章の syncPositions と同じ計算をして seekTo します。</p>', '<pre><code>entries.forEach((e) => {\n  e.player.seekTo(Math.max(0, …), true);\n});</code></pre>'],
      solution: `function seekAll(entries, base) {\n  entries.forEach((e) => {\n    e.player.seekTo(Math.max(0, base - e.offset), true);\n  });\n}`,
      explain: `<p>最終アプリでは「同期」ボタンで <code>seekAll(entries, 基準.player.getCurrentTime())</code>、シークバーやボタンで「全員を○分の位置へ」なら <code>seekAll(entries, 秒)</code> と使えます。</p>`
    },
    {
      id: 'ch06-ex05',
      title: '準備ができたら resolve する Promise',
      prompt: `<p>要素のid と動画ID を受け取って、プレイヤーの準備ができたら<b>そのプレイヤーで resolve する Promise</b> を返す関数 <code>createPlayer(elementId, videoId)</code> を作ってください。</p>
<ul>
<li><code>new YT.Player(elementId, { videoId, playerVars: { playsinline: 1 }, events: { onReady } })</code> の形で作る</li>
<li>onReady には <code>event</code> が渡され、<code>event.target</code> がプレイヤーです</li>
</ul>
<p>判定では、本物の YT の代わりに、にせものの <code>YT.Player</code> を使います。</p>`,
      starter: `function createPlayer(elementId, videoId) {\n  \n}\n`,
      tests: [
        { name: 'Promise を返す', code: `window.YT = { Player: function (el, opts) { const self = this; setTimeout(() => opts.events.onReady({ target: self }), 20); } }; const r = createPlayer('p1', 'abc'); expectTrue(r instanceof Promise, 'Promise を返していません'); await r;` },
        { name: '準備ができたらプレイヤーで resolve', code: `let made; window.YT = { Player: function (el, opts) { made = this; this.el = el; this.opts = opts; setTimeout(() => opts.events.onReady({ target: this }), 20); } }; const p = await createPlayer('p1', 'abc'); expectTrue(p === made, 'resolve したものがプレイヤーではありません'); expectEqual(p.el, 'p1', '要素のid'); expectEqual(p.opts.videoId, 'abc', 'videoId'); expectEqual(p.opts.playerVars && p.opts.playerVars.playsinline, 1, 'playsinline')` },
        { name: 'Promise.all で複数まとめて待てる', code: `window.YT = { Player: function (el, opts) { this.el = el; setTimeout(() => opts.events.onReady({ target: this }), Math.random() * 50); } }; const ps = await Promise.all([createPlayer('a', '1'), createPlayer('b', '2')]); expectEqual(ps.map((p) => p.el), ['a', 'b'])` }
      ],
      hints: ['<p>第5章の sleep と同じ形です。<code>return new Promise((resolve) => { … })</code> の中でプレイヤーを作り、onReady で resolve を呼びます。</p>', '<pre><code>return new Promise((resolve) => {\n  new YT.Player(elementId, {\n    videoId: videoId,\n    playerVars: { playsinline: 1 },\n    events: {\n      onReady: (event) => …\n    }\n  });\n});</code></pre>'],
      solution: `function createPlayer(elementId, videoId) {\n  return new Promise((resolve) => {\n    new YT.Player(elementId, {\n      videoId: videoId,\n      playerVars: { playsinline: 1 },\n      events: {\n        onReady: (event) => resolve(event.target)\n      }\n    });\n  });\n}`,
      explain: `<p>new YT.Player の戻り値を変数に入れなくても、event.target で同じプレイヤーが受け取れます。最終アプリでは、URLを追加するたびに <code>const player = await createPlayer(…)</code> として、準備ができてから entries に追加すると安全です。</p>`
    },
    {
      id: 'ch06-ex06',
      title: '±1秒の微調整',
      prompt: `<p><code>{ player, offset }</code> のオブジェクト <code>entry</code> と、ずらす秒数 <code>delta</code>(+1 や −1)を受け取る関数 <code>nudge(entry, delta)</code> を作ってください。</p>
<ol>
<li>そのプレイヤーを、今の位置から <code>delta</code> 秒ずらす(<code>seekTo(今の位置 + delta, true)</code>、ただしマイナスなら 0)</li>
<li>次に同期したときもずれが残るように、<code>entry.offset</code> を <code>delta</code> だけ<b>減らす</b>(1秒進めたら、その動画は「1秒早く始まった」のと同じ扱いになるため)</li>
</ol>`,
      starter: `function nudge(entry, delta) {\n  \n}\n\nconst entry = {\n  offset: 12,\n  player: {\n    t: 100,\n    getCurrentTime() { return this.t; },\n    seekTo(s) { this.t = s; console.log(s, '秒へ'); }\n  }\n};\nnudge(entry, 1);\nconsole.log('offset:', entry.offset);\n`,
      tests: [
        { name: '+1 で1秒進み、offset が1減る', code: `const calls = []; const e = { offset: 12, player: { getCurrentTime: () => 100, seekTo: (s, a) => calls.push([s, a]) } }; nudge(e, 1); expectEqual(calls, [[101, true]]); expectEqual(e.offset, 11)` },
        { name: '−1 で1秒戻り、offset が1増える', code: `const calls = []; const e = { offset: 0, player: { getCurrentTime: () => 50.5, seekTo: (s, a) => calls.push([s, a]) } }; nudge(e, -1); expectEqual(calls, [[49.5, true]]); expectEqual(e.offset, 1)` },
        { name: '0秒より前には戻らない', code: `const calls = []; const e = { offset: 0, player: { getCurrentTime: () => 0.4, seekTo: (s) => calls.push(s) } }; nudge(e, -1); expectEqual(calls, [0])` }
      ],
      hints: ['<p>2行で書けます。シークと、offset の更新です。</p>', '<pre><code>const now = entry.player.getCurrentTime();\nentry.player.seekTo(Math.max(0, now + delta), true);\nentry.offset -= delta;</code></pre>'],
      solution: `function nudge(entry, delta) {\n  const now = entry.player.getCurrentTime();\n  entry.player.seekTo(Math.max(0, now + delta), true);\n  entry.offset -= delta;\n}`,
      explain: `<p>offset の向きが混乱しやすいので確認しておきます。位置 = 基準 − offset なので、位置を +1 したいなら offset を −1 すればよい、ということです。</p><p>最終アプリでは、各プレイヤー枠に「−1秒」「+1秒」ボタンを置いて、<code>nudge(entries[i], -1)</code> / <code>nudge(entries[i], 1)</code> を呼びます。</p>`
    },
    {
      id: 'ch06-ex07',
      title: '2窓の一括操作と同期(まとめ)',
      mode: 'youtube',
      html: `<div id="grid">\n  <div class="frame"><div id="p1"></div></div>\n  <div class="frame"><div id="p2"></div></div>\n</div>\n<p>\n  <button id="play">▶ 一括再生</button>\n  <button id="pause">❚❚ 一括停止</button>\n  <button id="sync">同期</button>\n  <button id="b-minus">右を−1秒</button>\n  <button id="b-plus">右を+1秒</button>\n</p>`,
      css: `#grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }\n.frame { aspect-ratio: 16 / 9; background: #111; }\n.frame iframe { width: 100%; height: 100%; }`,
      prompt: `<p>この章で作った関数を組み合わせて、2窓の同時再生を作ってみましょう。</p>
<ul>
<li>2つのプレイヤーを <code>createPlayer</code> で作り、<code>entries</code>(<code>{ player, offset }</code> の配列)に入れる。左の offset は 0、右は 30 とする</li>
<li>「一括再生」「一括停止」</li>
<li>「同期」… 左(基準)の今の位置を base にして seekAll</li>
<li>「右を±1秒」… nudge</li>
</ul>
<p>同じ動画を2つ並べると、「同期」を押したときに右がちょうど30秒遅れの位置になるのが確かめやすいです。</p>`,
      starter: `const tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nconst VIDEOS = [\n  { id: 'M7lc1UVf-VE', offset: 0 },\n  { id: 'M7lc1UVf-VE', offset: 30 }\n];\nlet entries = [];\n\n// createPlayer / seekAll / nudge をここに貼る\n\n\nasync function onYouTubeIframeAPIReady() {\n  // VIDEOS からプレイヤーを作って entries に入れる\n\n  console.log('準備完了');\n}\n\n// ボタンの処理\n`,
      checklist: ['2つのプレイヤーが並んで表示された', '一括再生・一括停止ができる', '「同期」で右が左より30秒遅れの位置になる', '±1秒で右だけ少しずれる', 'ずらしたあとに「同期」しても、そのずれが残る'],
      hints: ['<p>entries は <code>await Promise.all(VIDEOS.map(…))</code> で作れます。map の中で createPlayer を await して、<code>{ player, offset }</code> を返します。</p>', '<pre><code>entries = await Promise.all(VIDEOS.map(async (v, i) => {\n  const player = await createPlayer(\'p\' + (i + 1), v.id);\n  return { player, offset: v.offset };\n}));</code></pre>'],
      solution: `const tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nconst VIDEOS = [\n  { id: 'M7lc1UVf-VE', offset: 0 },\n  { id: 'M7lc1UVf-VE', offset: 30 }\n];\nlet entries = [];\n\nfunction createPlayer(elementId, videoId) {\n  return new Promise((resolve) => {\n    new YT.Player(elementId, {\n      videoId, playerVars: { playsinline: 1 },\n      events: { onReady: (e) => resolve(e.target) }\n    });\n  });\n}\nfunction seekAll(entries, base) {\n  entries.forEach((e) => e.player.seekTo(Math.max(0, base - e.offset), true));\n}\nfunction nudge(entry, delta) {\n  const now = entry.player.getCurrentTime();\n  entry.player.seekTo(Math.max(0, now + delta), true);\n  entry.offset -= delta;\n}\n\nasync function onYouTubeIframeAPIReady() {\n  entries = await Promise.all(VIDEOS.map(async (v, i) => {\n    const player = await createPlayer('p' + (i + 1), v.id);\n    return { player, offset: v.offset };\n  }));\n  console.log('準備完了');\n}\n\nconst $ = (s) => document.querySelector(s);\n$('#play').addEventListener('click', () => entries.forEach((e) => e.player.playVideo()));\n$('#pause').addEventListener('click', () => entries.forEach((e) => e.player.pauseVideo()));\n$('#sync').addEventListener('click', () => seekAll(entries, entries[0].player.getCurrentTime()));\n$('#b-minus').addEventListener('click', () => nudge(entries[1], -1));\n$('#b-plus').addEventListener('click', () => nudge(entries[1], 1));`,
      explain: `<p>これで、最終アプリの「プレイヤー部分」はほぼ完成です。あとは、VIDEOS を「URL入力から追加したもの」にし、offset を「GAS から受け取った開始時刻から計算したもの」にすれば、同時再生アプリになります。</p>`
    }
  ],
  connection: `<p>最終アプリの操作パネルは、この章の関数でできています。</p>
<ul>
<li>URLを追加 → <code>createPlayer</code> で枠の中にプレイヤーを作る</li>
<li>一括再生・一括停止 → <code>playAll</code> / <code>pauseAll</code></li>
<li>同期・一括シーク → <code>seekAll(entries, base)</code></li>
<li>各枠の ±1秒 → <code>nudge(entry, ±1)</code></li>
</ul>
<p>残るのは「offset をどうやって知るか」です。第7章で、GAS を使って YouTube から配信開始時刻を取ってきます。</p>`
});
