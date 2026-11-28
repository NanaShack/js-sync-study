// 第8章 総仕上げ:同時再生アプリを自分で組み立てる
window.CHAPTERS.push({
  id: 'ch08',
  title: '総仕上げ:同時再生アプリを組み立てる',
  goal: 'これまでの部品を自分のリポジトリで組み立てて、同時再生アプリを GitHub Pages で公開する',
  parts: ['host', 'data', 'input', 'grid', 'time', 'fetch', 'player', 'gas'],
  toc: ['進め方', '設計図', 'ステップ一覧'],
  sections: [
    { type: 'text', html: `
<h2>進め方</h2>
<p>この章では、学習アプリの中ではなく、第0章で作った <b><code>sync-player</code> リポジトリ</b>に、VS Code で書いていきます。学習アプリは「手順書とヒント」として使います。</p>
<ul>
<li>ステップごとに、まず自分で書いてみる → 動かなければヒントを1つずつ開く → それでも難しければ、そのステップの模範解答を見る</li>
<li>模範解答は<b>そのステップの部分だけ</b>です。全体を組み上げたコードはありません。つなぎ合わせるのがこの章の練習です</li>
<li>ステップが1つ終わるたびに、VS Code でコミットしましょう(動かなくなったときに戻れます)</li>
<li>Live Server で確かめながら進めます(YouTube と fetch は <code>file://</code> では動きません)</li>
</ul>

<h2>設計図</h2>
<p>アプリが持つデータは、プレイヤーごとのオブジェクトの配列 <code>entries</code> だけです。画面の操作はすべて「entries を変える → 画面に反映する」という形で書きます。</p>
` },
    { type: 'example', runnable: false, title: 'entries の形', code: `let entries = [
  {
    videoId: 'aaaaaaaaaa1',     // 第4章 extractVideoId
    frame: 枠の要素,             // 第2章
    player: YTのプレイヤー,      // 第6章 createPlayer
    startTime: '2026-05-01T12:00:05Z' または null,   // 第7章 fetchStartTimes
    offset: 12                  // 第4章 calcOffsets / 第6章 nudge
  },
  …
];` },
    { type: 'example', runnable: false, lang: 'text', title: 'main.js のおおまかな構成(上から順に書くと読みやすい)', code: `1. 設定       … GAS_URL, MAX = 4
2. 状態       … let entries = []
3. 小さな関数 … extractVideoId, formatTime, parseTime, calcOffsets など(第1・4章)
4. YouTube   … APIの読み込み, apiReady, createPlayer(第6章)
5. GAS       … fetchStartTimes(第7章)
6. 操作       … addVideo, removeVideo, playAll, pauseAll, seekAll, syncAll, nudge
7. 画面の反映 … updateLayout, renderOffsets, setStatus
8. イベント   … フォームの submit, ボタンの click` },
    { type: 'text', html: `
<h2>ステップ一覧</h2>
<p>下の「練習問題」が各ステップです。①〜⑧の順に進めましょう。④と⑥の一部は、学習アプリ上で自動判定できる関数の問題です。</p>
<p class="note">どうしてもつまずいたら、該当する章の練習問題を復習ページで見返しましょう。各ステップに「使う章」を書いてあります。</p>
` }
  ],
  exercises: [
    {
      id: 'ch08-ex01',
      title: '① 画面の骨組み(HTML と CSS)',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第0章・第3章</p>
<p>sync-player の <code>index.html</code> と <code>style.css</code> に、次の部品を置いてください。まだ動かなくて大丈夫です。</p>
<ul>
<li>URL入力のフォーム <code>#add-form</code>(中に入力欄 <code>#url</code> と「追加」ボタン)</li>
<li>状態を表示する <code>#status</code></li>
<li>プレイヤー枠を並べる <code>#grid</code>(CSS Grid。single / duo / quad のクラスで列を変える)</li>
<li>操作ボタン:<code>#play-all</code>(一括再生)、<code>#pause-all</code>(一括停止)、<code>#sync</code>(同期)、シーク用の入力欄 <code>#seek-input</code> とボタン <code>#seek-btn</code></li>
</ul>`,
      checklist: ['フォーム・状態表示・#grid・操作ボタンが画面に出ている', '#grid に single / duo / quad のCSSを書いた', '.frame は 16:9 で、中の iframe が枠いっぱいに広がるCSSを書いた', 'スマホ幅で縦1列になるメディアクエリを書いた', 'コミットした'],
      hints: ['<p>まず HTML だけを書いて、ブラウザで部品が全部見えることを確かめてから CSS に進みましょう。</p>', '<p>CSS は第3章の「最終アプリとのつながり」にあるコードがほぼそのまま使えます。ボタンや入力欄は、とりあえず見た目を気にしなくて大丈夫です。</p>', '<p>HTML の例(body の中):</p><pre><code data-lang="html">&lt;h1&gt;同時再生&lt;/h1&gt;\n&lt;form id="add-form"&gt;\n  &lt;input id="url" placeholder="YouTube の URL"&gt;\n  &lt;button&gt;追加&lt;/button&gt;\n&lt;/form&gt;\n&lt;p id="status"&gt;&lt;/p&gt;\n&lt;div id="grid" class="empty"&gt;&lt;/div&gt;\n&lt;div id="controls"&gt;\n  &lt;button id="play-all"&gt;▶ 一括再生&lt;/button&gt;\n  …\n&lt;/div&gt;</code></pre>'],
      solution: `<!-- index.html の body の中(このステップの部分) -->\n<h1>同時再生</h1>\n<form id="add-form">\n  <input id="url" placeholder="YouTube の URL を入れて Enter">\n  <button>追加</button>\n</form>\n<p id="status"></p>\n<div id="grid" class="empty"></div>\n<div id="controls">\n  <button id="play-all">▶ 一括再生</button>\n  <button id="pause-all">❚❚ 一括停止</button>\n  <button id="sync">同期</button>\n  <input id="seek-input" placeholder="1:02:03" size="8">\n  <button id="seek-btn">へ移動</button>\n</div>\n<script src="main.js"></script>\n\n/* style.css(このステップの部分) */\n#grid { display: grid; gap: 8px; margin: 12px 0; }\n#grid.single { grid-template-columns: 1fr; }\n#grid.duo, #grid.quad { grid-template-columns: repeat(2, 1fr); }\n.frame { position: relative; aspect-ratio: 16 / 9; background: #111; }\n.frame iframe { width: 100%; height: 100%; display: block; }\n@media (max-width: 600px) {\n  #grid.duo, #grid.quad { grid-template-columns: 1fr; }\n}`,
      lang: 'html',
      explain: `<p>id は、あとで JavaScript から querySelector で探すための名前です。HTML と main.js で名前がずれないように、メモしておきましょう。</p>`
    },
    {
      id: 'ch08-ex02',
      title: '② URL を入れたら枠が増える・×で消える',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第1章(addVideo)・第2章(フォーム、削除)・第3章(updateLayout)・第4章(extractVideoId)</p>
<p>まだプレイヤーは入れずに、枠だけを作ります。</p>
<ul>
<li>フォームの submit で URL を受け取り、<code>extractVideoId</code> で動画IDにする。null なら <code>#status</code> に「YouTube の URL を入れてください」</li>
<li>4つあるとき・同じ動画がすでにあるときは追加しない(メッセージを出す)</li>
<li>枠 <code>.frame</code> を作って <code>#grid</code> に追加。枠には×ボタン <code>.del</code> を付ける</li>
<li>entries に <code>{ videoId, frame, player: null, startTime: null, offset: 0 }</code> を追加</li>
<li>×で枠を消し、entries からも取り除く</li>
<li>追加・削除のあとに <code>updateLayout()</code></li>
</ul>`,
      checklist: ['URL を入れて Enter で枠が増える', 'URL でない文字や YouTube 以外の URL ではメッセージが出る', '5つ目と、同じ動画の2回目は追加されない', '×でその枠が消え、entries からも消える', '枠の数でレイアウトが変わる', 'コミットした'],
      hints: ['<p>「entries を変える関数(addVideo / removeVideo)」と「イベントの処理」を分けて書くと整理しやすくなります。</p>', '<p>entries から取り除くには <code>entries = entries.filter((e) => e !== 消すentry)</code>。どの entry かは、×ボタンの <code>closest(\'.frame\')</code> と <code>entries.find((e) => e.frame === frame)</code> で探せます。</p>', '<pre><code>function removeVideo(entry) {\n  entry.frame.remove();\n  entries = entries.filter((e) => e !== entry);\n  updateLayout();\n}</code></pre>'],
      solution: `// このステップの部分(extractVideoId, updateLayout は前の章のものを使う)\nconst MAX = 4;\nlet entries = [];\nconst grid = document.querySelector('#grid');\nconst statusEl = document.querySelector('#status');\n\nfunction setStatus(text) {\n  statusEl.textContent = text;\n}\n\nfunction addVideo(videoId) {\n  if (entries.length >= MAX) return setStatus('最大4つまでです');\n  if (entries.some((e) => e.videoId === videoId)) return setStatus('その動画はもう追加されています');\n  const frame = document.createElement('div');\n  frame.className = 'frame';\n  frame.innerHTML = '<button class="del" aria-label="閉じる">×</button>';\n  grid.append(frame);\n  const entry = { videoId, frame, player: null, startTime: null, offset: 0 };\n  entries.push(entry);\n  updateLayout();\n  return entry;\n}\n\nfunction removeVideo(entry) {\n  entry.frame.remove();\n  entries = entries.filter((e) => e !== entry);\n  updateLayout();\n}\n\ndocument.querySelector('#add-form').addEventListener('submit', (event) => {\n  event.preventDefault();\n  const input = document.querySelector('#url');\n  const id = extractVideoId(input.value);\n  if (!id) return setStatus('YouTube の URL を入れてください');\n  setStatus('');\n  addVideo(id);\n  input.value = '';\n});\n\ngrid.addEventListener('click', (event) => {\n  if (!event.target.matches('.del')) return;\n  const frame = event.target.closest('.frame');\n  const entry = entries.find((e) => e.frame === frame);\n  if (entry) removeVideo(entry);\n});`,
      explain: `<p><code>entries.some(…)</code> は「1つでも条件に合うものがあれば true」を返すメソッドです。第1章の includes の「オブジェクト版」として使えます。</p><p><code>return setStatus(…)</code> は「メッセージを出して関数を終わる」を1行で書いています。</p>`
    },
    {
      id: 'ch08-ex03',
      title: '③ 枠の中にプレイヤーを作る',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第5章(Promise)・第6章(createPlayer)</p>
<ul>
<li>YouTube の API を読み込み、準備ができたら resolve する Promise <code>apiReady</code> を作る</li>
<li>addVideo で枠を作ったら、枠の中に <code>&lt;div&gt;</code> を置き、<code>await apiReady</code> してから <code>createPlayer</code> でプレイヤーを作って <code>entry.player</code> に入れる</li>
<li>×で消すときは <code>entry.player.destroy()</code> も呼ぶ</li>
</ul>
<p class="warn">ページを開いてすぐに URL を追加すると、YouTube の API がまだ読み込まれていないことがあります。apiReady を待つのはそのためです。</p>`,
      checklist: ['URL を追加すると、枠の中にプレイヤーが表示される', 'ページを開いてすぐ追加してもエラーにならない', '×で消したあと、同じ動画をもう一度追加できる', 'コミットした'],
      hints: ['<p>createPlayer には「要素の id」が必要です。枠ごとにちがう id(例:<code>\'player-\' + 連番</code>)を付けた div を作りましょう。<code>new YT.Player</code> には id の代わりに要素そのものを渡すこともできます。</p>', '<p>apiReady は次の形で作れます。<code>onYouTubeIframeAPIReady</code> に resolve をそのまま入れるのがポイントです。</p><pre><code>const apiReady = new Promise((resolve) => {\n  window.onYouTubeIframeAPIReady = resolve;\n});</code></pre><p>この行は、script タグを追加する<b>前</b>に書きます。</p>', '<pre><code>async function attachPlayer(entry) {\n  const holder = document.createElement(\'div\');\n  entry.frame.prepend(holder);\n  await apiReady;\n  entry.player = await createPlayer(holder, entry.videoId);\n}</code></pre>'],
      solution: `// このステップの部分\nconst apiReady = new Promise((resolve) => {\n  window.onYouTubeIframeAPIReady = resolve;\n});\nconst tag = document.createElement('script');\ntag.src = 'https://www.youtube.com/iframe_api';\ndocument.head.append(tag);\n\nfunction createPlayer(elementOrId, videoId) {\n  return new Promise((resolve) => {\n    new YT.Player(elementOrId, {\n      videoId,\n      playerVars: { playsinline: 1 },\n      events: { onReady: (e) => resolve(e.target) }\n    });\n  });\n}\n\nasync function attachPlayer(entry) {\n  const holder = document.createElement('div');\n  entry.frame.prepend(holder);\n  await apiReady;\n  entry.player = await createPlayer(holder, entry.videoId);\n}\n\n// addVideo の最後で attachPlayer(entry) を呼ぶ\n// removeVideo の最初で:\n//   if (entry.player) entry.player.destroy();`,
      explain: `<p>×ボタンは枠の右上に重ねたいので、style.css で <code>.del { position: absolute; top: 4px; right: 4px; z-index: 1; }</code> のように置きます(.frame に <code>position: relative</code> が必要)。</p><p>プレイヤーの準備中に×を押されると <code>entry.player</code> がまだ null のことがあるので、destroy の前に確かめています。</p>`
    },
    {
      id: 'ch08-ex04',
      title: '④-1 「1:02:03」を秒にする(自動判定)',
      prompt: `<p><b>使う章:</b>第1章(formatTime の逆)・第4章(split)</p>
<p>一括シークの入力欄のために、時刻の文字列を秒数にする関数 <code>parseTime(text)</code> を作ってください。</p>
<table><tr><th>入力</th><th>結果</th></tr>
<tr><td><code>"1:02:03"</code></td><td><code>3723</code></td></tr>
<tr><td><code>"2:05"</code></td><td><code>125</code></td></tr>
<tr><td><code>"90"</code></td><td><code>90</code></td></tr>
<tr><td><code>" 0:30 "</code>(前後に空白)</td><td><code>30</code></td></tr>
<tr><td><code>"abc"</code>、<code>""</code>、<code>"1:2:3:4"</code>、<code>"1:-5"</code></td><td><code>null</code></td></tr></table>`,
      starter: `function parseTime(text) {\n  \n}\n\nconsole.log(parseTime('1:02:03'));\n`,
      tests: [
        { name: '時:分:秒', code: `expectEqual(parseTime('1:02:03'), 3723)` },
        { name: '分:秒', code: `expectEqual(parseTime('2:05'), 125)` },
        { name: '秒だけ', code: `expectEqual(parseTime('90'), 90)` },
        { name: '前後の空白', code: `expectEqual(parseTime(' 0:30 '), 30)` },
        { name: '正しくないものは null', code: `expectEqual(parseTime('abc'), null); expectEqual(parseTime(''), null); expectEqual(parseTime('1:2:3:4'), null); expectEqual(parseTime('1:-5'), null); expectEqual(parseTime('1::2'), null)` }
      ],
      hints: ['<p>trim して <code>split(\':\')</code> で分け、部品が1〜3個かを確かめます。各部品が数字だけでできているかは <code>/^\\d+$/.test(部品)</code> で調べられます。</p>', '<p>左から順に「今までの合計 × 60 + 次の数」をくり返すと、何個でも同じ書き方で計算できます(1:02:03 → 1 → 1×60+2 = 62 → 62×60+3 = 3723)。</p>', '<pre><code>const parts = String(text).trim().split(\':\');\nif (parts.length < 1 || parts.length > 3) return null;\nlet total = 0;\nfor (const p of parts) {\n  if (!/^\\d+$/.test(p)) return null;\n  total = total * 60 + Number(p);\n}\nreturn total;</code></pre>'],
      solution: `function parseTime(text) {\n  const parts = String(text).trim().split(':');\n  if (parts.length > 3) return null;\n  let total = 0;\n  for (const p of parts) {\n    if (!/^\\d+$/.test(p)) return null;\n    total = total * 60 + Number(p);\n  }\n  return total;\n}`,
      explain: `<p><code>''.split(':')</code> は <code>['']</code>(空文字が1つ)になるので、parts.length のチェックだけでは空文字を弾けません。各部品を正規表現で確かめているので、空文字もここで null になります。</p>`
    },
    {
      id: 'ch08-ex05',
      title: '④-2 一括再生・一括停止・一括シーク',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第6章(playAll / pauseAll / seekAll)</p>
<ul>
<li><code>#play-all</code> / <code>#pause-all</code> で全プレイヤーを再生・停止</li>
<li><code>#seek-input</code> に「1:02:03」のように入れて <code>#seek-btn</code> を押すと、<b>基準の動画</b>がその位置になるように全員をシーク(他の動画は offset の分ずれた位置)</li>
<li>入力が正しくなければ <code>#status</code> にメッセージ</li>
</ul>
<p>この時点では offset はすべて 0 なので、全員が同じ位置に移動すれば正解です。</p>`,
      checklist: ['一括再生・一括停止ができる', '「1:00」と入れて移動すると、全員が1分の位置になる', '正しくない入力ではメッセージが出る', 'プレイヤーの準備前(player が null)の entry があってもエラーにならない', 'コミットした'],
      hints: ['<p>player がまだない entry を飛ばすために、<code>const ready = () => entries.filter((e) => e.player);</code> のような関数を作っておくと便利です。</p>', '<pre><code>document.querySelector(\'#seek-btn\').addEventListener(\'click\', () => {\n  const sec = parseTime(document.querySelector(\'#seek-input\').value);\n  if (sec === null) return setStatus(\'時刻は 1:02:03 の形で入れてください\');\n  seekAll(ready(), sec);\n});</code></pre>'],
      solution: `// このステップの部分\nconst ready = () => entries.filter((e) => e.player);\n\nfunction seekAll(list, base) {\n  list.forEach((e) => e.player.seekTo(Math.max(0, base - e.offset), true));\n}\n\ndocument.querySelector('#play-all').addEventListener('click', () => {\n  ready().forEach((e) => e.player.playVideo());\n});\ndocument.querySelector('#pause-all').addEventListener('click', () => {\n  ready().forEach((e) => e.player.pauseVideo());\n});\ndocument.querySelector('#seek-btn').addEventListener('click', () => {\n  const sec = parseTime(document.querySelector('#seek-input').value);\n  if (sec === null) return setStatus('時刻は 1:02:03 の形で入れてください');\n  seekAll(ready(), sec);\n});`,
      explain: `<p>一括再生は、必ずボタンのクリックの中で <code>playVideo()</code> を呼ぶようにしましょう(第6章の自動再生の注意点)。</p>`
    },
    {
      id: 'ch08-ex06',
      title: '⑤ GAS から開始時刻を取ってくる',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第5章(読み込み中の表示)・第7章(fetchStartTimes)</p>
<ul>
<li>main.js の先頭に、第7章でデプロイした <code>GAS_URL</code> を書く</li>
<li>動画を追加するたびに、entries 全員の videoId で <code>fetchStartTimes</code> を呼ぶ</li>
<li>結果を各 entry の <code>startTime</code> に入れる(見つからなければ null のまま)</li>
<li>取得中は <code>#status</code> に「開始時刻を取得中…」、失敗したら「開始時刻を取得できませんでした(手動で合わせてください)」</li>
</ul>`,
      checklist: ['GAS_URL を設定した', '動画を追加すると、開始時刻を取得中… と表示される', 'console.log で entries の startTime を見ると、配信アーカイブの時刻が入っている', 'GAS_URL をわざとまちがえると、失敗のメッセージが出る(確認したら戻す)', 'コミットした'],
      hints: ['<p>「全員分をもう一度取ってくる」関数 <code>refreshStartTimes()</code> を作り、addVideo のあとに呼びます。毎回全員分を取り直すほうが、順番の管理が簡単です。</p>', '<pre><code>async function refreshStartTimes() {\n  setStatus(\'開始時刻を取得中…\');\n  try {\n    const times = await fetchStartTimes(GAS_URL, entries.map((e) => e.videoId));\n    entries.forEach((e) => { e.startTime = times[e.videoId] ?? null; });\n    setStatus(\'\');\n  } catch (err) {\n    setStatus(\'開始時刻を取得できませんでした(手動で合わせてください)\');\n  }\n}</code></pre>'],
      solution: `// このステップの部分(fetchStartTimes は第7章 練習6のもの)\nconst GAS_URL = 'https://script.google.com/macros/s/……/exec';\n\nasync function refreshStartTimes() {\n  if (entries.length === 0) return;\n  setStatus('開始時刻を取得中…');\n  try {\n    const times = await fetchStartTimes(GAS_URL, entries.map((e) => e.videoId));\n    entries.forEach((e) => {\n      e.startTime = times[e.videoId] ?? null;\n    });\n    setStatus('');\n  } catch (err) {\n    console.error(err);\n    setStatus('開始時刻を取得できませんでした(手動で合わせてください)');\n  }\n}`,
      explain: `<p>開始時刻の取得とプレイヤーの準備は、どちらも時間がかかります。お互いを待つ必要はないので、addVideo の中で <code>attachPlayer(entry)</code> と <code>refreshStartTimes()</code> を両方呼び、それぞれ勝手に進めてかまいません。</p>`
    },
    {
      id: 'ch08-ex07',
      title: '⑥-1 開始時刻からずれを当てはめる(自動判定)',
      prompt: `<p><b>使う章:</b>第4章(calcOffsets)</p>
<p>entries の配列を受け取って、各 entry の <code>offset</code> を開始時刻から計算して書きこむ関数 <code>applyOffsets(entries)</code> を作ってください。</p>
<ul>
<li><code>startTime</code> がある entry だけで「一番早い開始時刻」を求め、そこからのずれ(秒)を offset にする</li>
<li><code>startTime</code> が null の entry は offset を 0 にする</li>
<li>entry の他のプロパティ(player など)はそのまま。<b>entry オブジェクトそのものを書きかえてよい</b>(戻り値はなくてよい)</li>
</ul>`,
      starter: `function applyOffsets(entries) {\n  \n}\n\nconst entries = [\n  { videoId: 'A', startTime: '2026-05-01T12:00:05Z', offset: 0 },\n  { videoId: 'B', startTime: '2026-05-01T11:59:53Z', offset: 0 },\n  { videoId: 'X', startTime: null, offset: 5 }\n];\napplyOffsets(entries);\nconsole.log(entries.map((e) => e.videoId + ': ' + e.offset));\n`,
      tests: [
        { name: 'ずれが入る', code: `const es = [{ videoId: 'A', startTime: '2026-05-01T12:00:05Z', offset: 0 }, { videoId: 'B', startTime: '2026-05-01T11:59:53Z', offset: 0 }, { videoId: 'C', startTime: '2026-05-01T12:00:46Z', offset: 0 }]; applyOffsets(es); expectEqual(es.map((e) => e.offset), [12, 0, 53])` },
        { name: 'startTime が null なら 0', code: `const es = [{ videoId: 'A', startTime: '2026-05-01T12:00:05Z', offset: 3 }, { videoId: 'X', startTime: null, offset: 5 }]; applyOffsets(es); expectEqual(es.map((e) => e.offset), [0, 0])` },
        { name: '他のプロパティはそのまま', code: `const p = {}; const es = [{ videoId: 'A', startTime: '2026-05-01T12:00:05Z', offset: 0, player: p }]; applyOffsets(es); expectTrue(es[0].player === p, 'player が変わっています')` },
        { name: '全部 null・空でもエラーにならない', code: `const es = [{ videoId: 'X', startTime: null, offset: 9 }]; applyOffsets(es); expectEqual(es[0].offset, 0); applyOffsets([]);` }
      ],
      hints: ['<p>①startTime がある entry だけを filter で取り出す ②その開始時刻のミリ秒の最小を求める ③forEach で全員の offset を書く、の3段階です。</p>', '<p>startTime がない entry は <code>e.offset = 0</code>。ある entry は <code>(new Date(e.startTime).getTime() - earliest) / 1000</code>。</p>', '<pre><code>const known = entries.filter((e) => e.startTime);\nconst earliest = Math.min(...known.map((e) => new Date(e.startTime).getTime()));\nentries.forEach((e) => {\n  e.offset = e.startTime ? … : 0;\n});</code></pre>'],
      solution: `function applyOffsets(entries) {\n  const known = entries.filter((e) => e.startTime);\n  if (known.length === 0) {\n    entries.forEach((e) => { e.offset = 0; });\n    return;\n  }\n  const earliest = Math.min(...known.map((e) => new Date(e.startTime).getTime()));\n  entries.forEach((e) => {\n    e.offset = e.startTime ? (new Date(e.startTime).getTime() - earliest) / 1000 : 0;\n  });\n}`,
      explain: `<p>第4章の calcOffsets は「新しい配列を返す」作りでしたが、最終アプリの entries にはプレイヤーや枠の要素が入っているので、オブジェクトそのものを書きかえる方が扱いやすくなります。どちらが良いかは場面によります。</p><p>±1秒で微調整したずれは、この関数を呼ぶとリセットされます。refreshStartTimes のあとにだけ呼ぶようにしましょう。</p>`
    },
    {
      id: 'ch08-ex08',
      title: '⑥-2 同期ボタンと、ずれの表示',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第4章・第6章(seekAll)</p>
<ul>
<li>refreshStartTimes で開始時刻を取ったら、<code>applyOffsets(entries)</code> を呼ぶ</li>
<li>各枠の左下に、その動画の offset(例:<code>+12秒</code>)を表示する(<code>renderOffsets()</code>)。開始時刻がわからない動画は「時刻不明」</li>
<li><code>#sync</code> を押したら、<b>基準の動画</b>(offset が 0 の動画)の今の位置を base にして seekAll</li>
</ul>`,
      checklist: ['同じ企画の配信アーカイブを2〜3本追加すると、各枠にずれの秒数が表示される', '基準の動画を好きな位置まで再生してから「同期」を押すと、他の動画が同じ場面にそろう', '開始時刻がわからない動画は「時刻不明」と表示される', 'コミットした'],
      hints: ['<p>基準の動画は <code>entries.find((e) => e.player && e.offset === 0)</code> で探せます。見つからなければ、最初の entry を基準にしてもかまいません。</p>', '<p>ずれの表示は、枠ごとに <code>&lt;span class="offset"&gt;</code> を1つ持たせておき、renderOffsets でその文字を書きかえるようにすると簡単です。</p>', '<pre><code>function syncAll() {\n  const base = entries.find((e) => e.player && e.offset === 0) || ready()[0];\n  if (!base) return;\n  seekAll(ready(), base.player.getCurrentTime() + base.offset);\n}</code></pre><p>(<code>+ base.offset</code> は、基準の offset が 0 でない場合にも正しく動くようにするためです)</p>'],
      solution: `// このステップの部分\nfunction renderOffsets() {\n  entries.forEach((e) => {\n    let label = e.frame.querySelector('.offset');\n    if (!label) {\n      label = document.createElement('span');\n      label.className = 'offset';\n      e.frame.append(label);\n    }\n    label.textContent = e.startTime ? \`+\${e.offset}秒\` : '時刻不明';\n  });\n}\n\nfunction syncAll() {\n  const base = entries.find((e) => e.player && e.offset === 0) || ready()[0];\n  if (!base) return;\n  seekAll(ready(), base.player.getCurrentTime() + base.offset);\n}\n\ndocument.querySelector('#sync').addEventListener('click', syncAll);\n\n// refreshStartTimes の try の中、startTime を入れたあとに:\n//   applyOffsets(entries);\n//   renderOffsets();\n\n/* style.css に追加 */\n/* .offset { position: absolute; left: 6px; bottom: 6px; background: rgba(0,0,0,.7); color: #fff; padding: 0 6px; border-radius: 4px; font-size: 12px; } */`,
      explain: `<p>ここまでできれば、同時再生アプリとしての中心の機能は完成です。</p>`
    },
    {
      id: 'ch08-ex09',
      title: '⑦ 枠ごとの ±1秒ボタン',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第2章(イベント委譲)・第6章(nudge)</p>
<ul>
<li>各枠に「−1秒」「+1秒」のボタンを付ける(例:<code>&lt;button class="nudge" data-delta="-1"&gt;</code>)</li>
<li>押したら、その枠の entry に <code>nudge(entry, delta)</code> を呼び、ずれの表示も更新する</li>
<li>微調整したあとに「同期」を押しても、そのずれが残ることを確かめる</li>
</ul>`,
      checklist: ['各枠に ±1秒ボタンがある', '押すとその動画だけが1秒ずれる', '表示されている offset も変わる', '微調整後に「同期」を押しても、ずれが残る', 'コミットした'],
      hints: ['<p>×ボタンと同じく、#grid の click イベント1つでまとめて処理できます。<code>event.target.matches(\'.nudge\')</code> で判定し、<code>Number(event.target.dataset.delta)</code> で数にします。</p>', '<pre><code>if (event.target.matches(\'.nudge\')) {\n  const entry = entries.find((e) => e.frame === event.target.closest(\'.frame\'));\n  if (entry && entry.player) {\n    nudge(entry, Number(event.target.dataset.delta));\n    renderOffsets();\n  }\n}</code></pre>'],
      solution: `// このステップの部分\nfunction nudge(entry, delta) {\n  const now = entry.player.getCurrentTime();\n  entry.player.seekTo(Math.max(0, now + delta), true);\n  entry.offset -= delta;\n}\n\n// 枠を作るとき(addVideo)の innerHTML に追加:\n//   <button class="nudge" data-delta="-1">−1秒</button>\n//   <button class="nudge" data-delta="1">+1秒</button>\n\n// #grid の click の中に追加:\nif (event.target.matches('.nudge')) {\n  const entry = entries.find((e) => e.frame === event.target.closest('.frame'));\n  if (entry && entry.player) {\n    nudge(entry, Number(event.target.dataset.delta));\n    renderOffsets();\n  }\n}`,
      explain: `<p>offset が小数やマイナスになることもあるので、表示は <code>\${e.offset >= 0 ? '+' : ''}\${e.offset}秒</code> のようにするとより正確です。</p><p>ボタンが枠の中のプレイヤーと重なると押しにくいので、枠の下にボタン用の行を作るか、position: absolute で右下に置きましょう。</p>`
    },
    {
      id: 'ch08-ex10',
      title: '⑧ 公開と仕上げ',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><b>使う章:</b>第0章</p>
<ul>
<li>sync-player を GitHub Pages で公開する</li>
<li>PC の Chrome と iPhone の Safari で開いて、動作を確かめる</li>
<li>README.md に、使い方(URL を入れる → 同期 → ±1秒で微調整)を書く</li>
</ul>
<h3>発展課題(できそうなものから)</h3>
<ul>
<li>URL に <code>?v=ID1,ID2</code> を付けて開くと、その動画が最初から並ぶようにする(<code>new URL(location.href).searchParams</code>)。「共有用URLをコピー」ボタンも作る</li>
<li>音を出すプレイヤーを1つだけ選べるようにする(他は mute)</li>
<li>再生中は1秒ごとに基準の位置を <code>formatTime</code> で表示する</li>
<li>開始時刻を手で入力して、GAS なしでもずれを合わせられるようにする</li>
<li>配信中(ライブ)の同時視聴:アーカイブではなく、配信中の動画を並べる。ライブはそれぞれが最新の位置を再生するので、同期ボタンの代わりに「ライブの先頭へ」(<code>seekTo(getDuration(), true)</code>)を作る</li>
</ul>`,
      checklist: ['GitHub Pages で公開した', 'PC で、2〜4本のアーカイブを同時再生して同期できた', 'iPhone で開いて、表示が崩れていないことを確かめた', 'README.md に使い方を書いた', '発展課題に1つ以上取り組んだ'],
      hints: ['<p>公開ページで動かないのに Live Server では動くときは、ファイル名の大文字・小文字(GitHub Pages は区別します)や、GAS_URL の設定を確認しましょう。</p>', '<p>iPhone では音ありの複数同時再生ができないことがあります。それはアプリのバグではなく iPhone の制限です(第6章)。</p>'],
      solution: '', explain: `<p>おつかれさまでした。これで、最初の目標だった同時再生アプリを、自分の手で作って公開できました。</p><p>ここまで来たら、JavaScript の基本・DOM・CSS Grid・日付の計算・非同期・外部API・GAS 連携という、Web アプリ作りの主な道具はひととおり使えるようになっています。次に作りたいものも、同じように「部品に分けて、1つずつ作って、組み立てる」で進められます。</p>`
    }
  ],
  connection: `<p>この章で、最終アプリのすべての部分がつながりました。</p>
<ul>
<li>第0章:公開の場所と手順</li>
<li>第1章:entries の配列、上限と重複のチェック、時刻の表示</li>
<li>第2章:URL入力フォーム、枠の追加・削除、ボタンのまとめ処理</li>
<li>第3章:1〜4窓のレイアウトとスマホ対応</li>
<li>第4章:URLから動画ID、開始時刻からずれ、再生位置の計算</li>
<li>第5章:fetch と読み込み中・失敗の表示</li>
<li>第6章:プレイヤーの生成と一括操作、±1秒</li>
<li>第7章:GAS の Web アプリで安全にデータを取得</li>
</ul>`
});
