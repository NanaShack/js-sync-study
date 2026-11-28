// 第5章 非同期処理とJSON
window.CHAPTERS.push({
  id: 'ch05',
  title: '非同期処理とJSON',
  goal: 'fetch で JSON を受け取り、読み込み中の表示と失敗したときの表示まで書ける',
  parts: ['fetch'],
  toc: ['「あとで終わる」処理', 'Promise', 'async / await', 'JSON', 'fetch でデータを受け取る', '失敗に備える', '読み込み中の表示'],
  sections: [
    { type: 'text', html: `
<h2>「あとで終わる」処理</h2>
<p>JavaScript には、すぐには終わらない処理があります。通信、タイマー、動画の読み込みなどです。こういう処理は「終わるまで待つ」のではなく、「終わったら知らせてもらう」形で書きます。これを<b>非同期処理</b>といいます。</p>
<p>次の例を実行して、表示される順番を見てください。</p>
` },
    { type: 'example', code: `console.log('1. 始め');

setTimeout(() => {
  console.log('3. 1秒後');
}, 1000);

console.log('2. 終わり(setTimeout を待たずに進む)');` },
    { type: 'text', html: `
<p class="gas">GASの Index.html で使った <code>google.script.run.withSuccessHandler(関数).サーバーの関数()</code> も非同期です。サーバーの処理が終わったら、withSuccessHandler に渡した関数が呼ばれました。</p>

<h2>Promise</h2>
<p><b>Promise</b> は「あとで結果が出る約束」を表すオブジェクトです。成功すると <code>.then()</code> に渡した関数が、失敗すると <code>.catch()</code> に渡した関数が呼ばれます。</p>
<p>自分で作るときは <code>new Promise((resolve, reject) => { … })</code> と書き、成功したら <code>resolve(結果)</code>、失敗したら <code>reject(エラー)</code> を呼びます。</p>
` },
    { type: 'example', code: `function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);   // ms ミリ秒後に「成功」にする
  });
}

console.log('待ちます');
sleep(500).then(() => {
  console.log('0.5秒たちました');
});` },
    { type: 'text', html: `
<h2>async / await</h2>
<p>.then をつなげていくと読みにくくなるので、ふつうは <code>async</code> / <code>await</code> を使います。</p>
<ul>
<li>関数の前に <code>async</code> を付けると、その中で <code>await</code> が使えます</li>
<li><code>await Promise</code> と書くと、その Promise が終わるまで<b>この関数の中だけ</b>待ってから次の行に進みます(ページ全体は止まりません)</li>
<li>async 関数は、いつも Promise を返します</li>
</ul>
` },
    { type: 'example', code: `function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('3');
  await sleep(300);
  console.log('2');
  await sleep(300);
  console.log('1');
  return 'スタート';
}

main().then((result) => console.log(result));
console.log('main を呼んだ直後(先に表示される)');` },
    { type: 'text', html: `
<h2>JSON</h2>
<p><b>JSON</b> は、データを文字列で表すための形式です。見た目は JavaScript のオブジェクトとほぼ同じですが、キーも文字列も必ずダブルクォート <code>"</code> で囲みます。</p>
<ul>
<li><code>JSON.parse(文字列)</code> … JSON の文字列 → オブジェクト</li>
<li><code>JSON.stringify(オブジェクト)</code> … オブジェクト → JSON の文字列</li>
</ul>
<p class="gas">GASの Web アプリから JSON を返すときは <code>ContentService.createTextOutput(JSON.stringify(データ))</code> と書きます(第7章)。受け取る側は、その文字列をオブジェクトに戻して使います。</p>
` },
    { type: 'example', code: `const text = '{"ok": true, "items": [{"id": "a1", "actualStartTime": "2026-05-01T12:00:05Z"}]}';
const data = JSON.parse(text);
console.log(data.ok, data.items[0].id);

const back = JSON.stringify({ id: 'b2', offset: 12 });
console.log(back, typeof back);

// きれいに整形したいとき
console.log(JSON.stringify(data, null, 2));` },
    { type: 'text', html: `
<h2>fetch でデータを受け取る</h2>
<p><code>fetch(URL)</code> は、URL にアクセスして結果を受け取る関数です。Promise を返すので await で待ちます。</p>
<ol>
<li><code>const response = await fetch(url);</code> … 返事(ヘッダーなど)が届くまで待つ</li>
<li><code>response.ok</code> … 成功(ステータス 200〜299)なら true</li>
<li><code>const data = await response.json();</code> … 中身を JSON として読んで、オブジェクトにする</li>
</ol>
<p>この学習アプリには、GAS が返すはずの形のデータ <code>data/videos.json</code> が置いてあります。</p>
` },
    { type: 'example', code: `async function main() {
  const response = await fetch('data/videos.json');
  console.log('ステータス:', response.status, response.ok);
  const data = await response.json();
  console.log(data.items.length, '本');
  for (const item of data.items) {
    console.log(item.id, item.actualStartTime);
  }
}
main();` },
    { type: 'text', html: `
<h2>失敗に備える</h2>
<p>通信は失敗することがあります。</p>
<ul>
<li><b>相手がエラーを返した</b>(404 など)… fetch 自体は成功し、<code>response.ok</code> が false になる</li>
<li><b>通信そのものができなかった</b>(ネットが切れている、URLのまちがい)… fetch がエラーを投げる</li>
</ul>
<p>どちらにも対応するには、<code>try { … } catch (e) { … }</code> で囲み、<code>response.ok</code> も確かめます。</p>
` },
    { type: 'example', code: `async function load(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.log('エラーが返ってきました:', response.status);
      return null;
    }
    return await response.json();
  } catch (e) {
    console.log('通信できませんでした:', e.message);
    return null;
  }
}

async function main() {
  console.log(await load('data/videos.json') !== null);
  console.log(await load('data/no-such-file.json'));
}
main();` },
    { type: 'text', html: `
<h2>読み込み中の表示</h2>
<p>通信には時間がかかることがあるので、「読み込み中…」と表示しておくと使う人が安心します。流れは、<b>表示を「読み込み中」にする → await で待つ → 結果を表示する</b> です。</p>
<p>複数の通信を同時に行って、全部終わるのを待つときは <code>await Promise.all([Promise1, Promise2, …])</code> を使います。結果は同じ順番の配列で返ってきます。</p>
` },
    { type: 'example', mode: 'dom', html: `<button id="load">読み込む</button><p id="status"></p><ul id="list"></ul>`, code: `const status = document.querySelector('#status');
const list = document.querySelector('#list');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

document.querySelector('#load').addEventListener('click', async () => {
  status.textContent = '読み込み中…';
  list.innerHTML = '';
  await sleep(800);                       // 通信が遅い場合のまね
  const response = await fetch('data/videos.json');
  const data = await response.json();
  for (const item of data.items) {
    const li = document.createElement('li');
    li.textContent = item.title;
    list.append(li);
  }
  status.textContent = \`\${data.items.length}件読み込みました\`;
});`, note: `<p>イベントの関数にも <code>async</code> を付けられます。</p>` }
  ],
  exercises: [
    {
      id: 'ch05-ex01',
      title: 'Promise で待つ関数を作る',
      prompt: `<p><code>ms</code> ミリ秒たったら成功する Promise を返す関数 <code>sleep(ms)</code> を作ってください。</p>
<p>使い方:<code>await sleep(500);</code> で0.5秒待てるようになります。</p>`,
      starter: `function sleep(ms) {\n  \n}\n\nconsole.log('待ちます');\nsleep(500).then(() => console.log('0.5秒たちました'));\n`,
      tests: [
        { name: 'Promise を返す', code: `expectTrue(sleep(1) instanceof Promise, 'Promise を返していません')` },
        { name: '指定した時間だけ待つ', code: `const t = Date.now(); await sleep(200); const d = Date.now() - t; expectTrue(d >= 190 && d < 1000, '待った時間が ' + d + 'ms でした')` }
      ],
      hints: ['<p><code>new Promise((resolve) => { … })</code> を return します。中で、ms ミリ秒後に resolve を呼びます。</p>', '<p>「ms ミリ秒後に呼ぶ」は <code>setTimeout(関数, ms)</code>。resolve そのものを渡せます。</p>', '<pre><code>return new Promise((resolve) => {\n  setTimeout(…, ms);\n});</code></pre>'],
      solution: `function sleep(ms) {\n  return new Promise((resolve) => {\n    setTimeout(resolve, ms);\n  });\n}`,
      explain: `<p>第6章では「プレイヤーの準備ができるまで待つ」Promise を作ります。考え方はこの sleep と同じで、「準備ができたら resolve を呼ぶ」だけです。</p>`
    },
    {
      id: 'ch05-ex02',
      title: 'async / await でカウントダウン',
      prompt: `<p><code>async function countdown()</code> を作ってください。</p>
<ol><li><code>3</code>、<code>2</code>、<code>1</code> を順に console.log する(数値でも文字列でもよい)</li><li>表示と表示の間に <code>sleep(100)</code> で0.1秒待つ</li><li>最後に文字列 <code>'スタート'</code> を返す</li></ol>
<p><code>sleep</code> は用意してあります。</p>`,
      starter: `function sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function countdown() {\n  \n}\n\ncountdown().then((r) => console.log(r));\n`,
      tests: [
        { name: '3, 2, 1 の順に表示して「スタート」を返す', code: `__logs.length = 0; const t = Date.now(); const r = await countdown(); const d = Date.now() - t; expectEqual(__logs.slice(0, 3), ['3', '2', '1'], '表示'); expectEqual(r, 'スタート', '戻り値'); expectTrue(d >= 180, '間で待っていないようです(' + d + 'ms)')` }
      ],
      hints: ['<p>async 関数の中では、<code>await sleep(100);</code> と書くと0.1秒待ってから次の行に進みます。</p>', '<pre><code>console.log(3);\nawait sleep(100);\nconsole.log(2);\n…\nreturn \'スタート\';</code></pre>'],
      solution: `function sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms));\n}\n\nasync function countdown() {\n  console.log(3);\n  await sleep(100);\n  console.log(2);\n  await sleep(100);\n  console.log(1);\n  return 'スタート';\n}`,
      explain: `<p>for を使って <code>for (const n of [3, 2, 1]) { console.log(n); await sleep(100); }</code> と書くこともできます(最後にも待ちが入りますが、正解です)。</p>`
    },
    {
      id: 'ch05-ex03',
      title: 'JSON から開始時刻を取り出す',
      prompt: `<p>GAS から返ってくる JSON の<b>文字列</b>を受け取って、<code>{ id, startTime }</code> の配列を返す関数 <code>parseStartTimes(text)</code> を作ってください。<code>startTime</code> には <code>actualStartTime</code> の値を入れます。</p>
<pre><code>// text の中身の例
{"ok": true, "items": [
  {"id": "aaaaaaaaaa1", "title": "…", "actualStartTime": "2026-05-01T12:00:05Z"},
  {"id": "bbbbbbbbbb2", "title": "…", "actualStartTime": "2026-05-01T11:59:53Z"}
]}</code></pre>`,
      starter: `function parseStartTimes(text) {\n  \n}\n\nconst sample = '{"ok": true, "items": [{"id": "aaaaaaaaaa1", "title": "A", "actualStartTime": "2026-05-01T12:00:05Z"}]}';\nconsole.log(parseStartTimes(sample));\n`,
      tests: [
        { name: '2本', code: `expectEqual(parseStartTimes('{"ok":true,"items":[{"id":"a","title":"A","actualStartTime":"2026-05-01T12:00:05Z"},{"id":"b","title":"B","actualStartTime":"2026-05-01T11:59:53Z"}]}'), [{ id: 'a', startTime: '2026-05-01T12:00:05Z' }, { id: 'b', startTime: '2026-05-01T11:59:53Z' }])` },
        { name: '0本', code: `expectEqual(parseStartTimes('{"ok":true,"items":[]}'), [])` }
      ],
      hints: ['<p>JSON.parse でオブジェクトにしてから、items を map で変換します。</p>', '<pre><code>const data = JSON.parse(text);\nreturn data.items.map((item) => ({ id: …, startTime: … }));</code></pre>'],
      solution: `function parseStartTimes(text) {\n  const data = JSON.parse(text);\n  return data.items.map((item) => ({\n    id: item.id,\n    startTime: item.actualStartTime\n  }));\n}`,
      explain: `<p>受け取ったデータの名前(<code>actualStartTime</code>)を、自分のアプリで使いやすい名前(<code>startTime</code>)に変えています。こうしておくと、第4章の <code>calcOffsets</code> にそのまま渡せます。</p>`
    },
    {
      id: 'ch05-ex04',
      title: 'fetch でJSONファイルを読む',
      prompt: `<p><code>data/videos.json</code> を fetch で読み込んで、その中の <code>items</code> 配列を返す <code>async function loadVideos()</code> を作ってください。</p>
<p>読み込みに失敗したとき(<code>response.ok</code> が false)は、<code>Error</code> を投げてください(<code>throw new Error('…')</code>)。</p>`,
      starter: `async function loadVideos() {\n  \n}\n\nloadVideos().then((items) => console.log(items.length, '本'));\n`,
      timeout: 6000,
      tests: [
        { name: 'items が3本', code: `const items = await loadVideos(); expectTrue(Array.isArray(items), '配列を返していません'); expectEqual(items.length, 3)` },
        { name: '1本目のID', code: `const items = await loadVideos(); expectEqual(items[0].id, 'aaaaaaaaaa1')` },
        { name: '失敗したら Error を投げる', code: `const orig = window.fetch; window.fetch = async () => new Response('not found', { status: 404 }); let threw = false; try { await loadVideos(); } catch (e) { threw = true; } finally { window.fetch = orig; } expectTrue(threw, '404 のときに Error を投げていません')` }
      ],
      hints: ['<p>3行で書けます。fetch して待つ → ok を確かめる → json() して待って items を返す。</p>', '<pre><code>const response = await fetch(\'data/videos.json\');\nif (!response.ok) throw new Error(…);\nconst data = await response.json();\nreturn …;</code></pre>'],
      solution: `async function loadVideos() {\n  const response = await fetch('data/videos.json');\n  if (!response.ok) {\n    throw new Error(\`読み込みに失敗しました(\${response.status})\`);\n  }\n  const data = await response.json();\n  return data.items;\n}`,
      explain: `<p>エラーを投げておくと、呼んだ側で <code>try / catch</code> を使ってまとめて受け止められます。「データを取ってくる関数」と「画面に表示する処理」を分けておくと、第8章で組み立てるときに見通しがよくなります。</p>`
    },
    {
      id: 'ch05-ex05',
      title: '失敗しても止まらない読み込み',
      prompt: `<p>URL を受け取って JSON を読み込む <code>async function loadSafe(url)</code> を作ってください。エラーを投げずに、いつも次の形のオブジェクトを返します。</p>
<table><tr><th>場合</th><th>返す値</th></tr>
<tr><td>成功</td><td><code>{ ok: true, data: 読み込んだオブジェクト }</code></td></tr>
<tr><td>エラーが返ってきた(response.ok が false)</td><td><code>{ ok: false, message: '読み込みに失敗しました(404)' }</code>(数字はステータス)</td></tr>
<tr><td>通信できなかった(fetch がエラー)</td><td><code>{ ok: false, message: '通信に失敗しました' }</code></td></tr></table>`,
      starter: `async function loadSafe(url) {\n  \n}\n\nloadSafe('data/videos.json').then((r) => console.log(r.ok));\nloadSafe('data/no-such-file.json').then((r) => console.log(r));\n`,
      timeout: 6000,
      tests: [
        { name: '成功', code: `const r = await loadSafe('data/videos.json'); expectEqual(r.ok, true); expectEqual(r.data.items.length, 3)` },
        { name: '404', code: `const r = await loadSafe('data/no-such-file.json'); expectEqual(r, { ok: false, message: '読み込みに失敗しました(404)' })` },
        { name: '通信できない', code: `const orig = window.fetch; window.fetch = () => Promise.reject(new TypeError('Failed to fetch')); let r; try { r = await loadSafe('x'); } finally { window.fetch = orig; } expectEqual(r, { ok: false, message: '通信に失敗しました' })` }
      ],
      hints: ['<p>全体を <code>try { … } catch (e) { … }</code> で囲みます。catch に来るのは「通信できなかった」場合です。</p>', '<p>try の中で <code>response.ok</code> を確かめ、false なら <code>return { ok: false, message: … }</code>。メッセージはテンプレート文字列で <code>response.status</code> を入れます。</p>', '<pre><code>try {\n  const response = await fetch(url);\n  if (!response.ok) {\n    return { ok: false, message: `読み込みに失敗しました(${response.status})` };\n  }\n  return { ok: true, data: await response.json() };\n} catch (e) {\n  …\n}</code></pre>'],
      solution: `async function loadSafe(url) {\n  try {\n    const response = await fetch(url);\n    if (!response.ok) {\n      return { ok: false, message: \`読み込みに失敗しました(\${response.status})\` };\n    }\n    return { ok: true, data: await response.json() };\n  } catch (e) {\n    return { ok: false, message: '通信に失敗しました' };\n  }\n}`,
      explain: `<p>練習4は「失敗したら Error を投げる」、この問題は「失敗も結果として返す」方式です。どちらもよく使われます。画面にメッセージを出すだけなら、こちらのほうが呼ぶ側のコードが簡単になります。</p>`
    },
    {
      id: 'ch05-ex06',
      title: '読み込み中の表示をする',
      mode: 'dom',
      html: `<button id="load">読み込む</button>\n<p id="status"></p>\n<ul id="list"></ul>`,
      prompt: `<p><code>#load</code> を押したら、次のようにしてください。</p>
<ol>
<li>すぐに <code>#status</code> を <code>読み込み中…</code> にする</li>
<li><code>data/videos.json</code> を fetch する</li>
<li>各動画の <code>title</code> を <code>&lt;li&gt;</code> にして <code>#list</code> に追加する</li>
<li><code>#status</code> を <code>3件読み込みました</code>(件数は実際の数)にする</li>
<li>失敗したら <code>#status</code> を <code>読み込みに失敗しました</code> にする</li>
</ol>`,
      starter: `const status = document.querySelector('#status');\nconst list = document.querySelector('#list');\n\ndocument.querySelector('#load').addEventListener('click', async () => {\n  \n});\n`,
      timeout: 6000,
      tests: [
        { name: '押した直後は「読み込み中…」', code: `clickAll('#load'); expectEqual(document.querySelector('#status').textContent, '読み込み中…')` },
        { name: '読み込んだら件数とタイトル', code: `await waitFor(() => document.querySelectorAll('#list li').length === 3, 3000, 'li が3つになりません'); expectEqual(document.querySelector('#status').textContent, '3件読み込みました'); expectEqual(document.querySelector('#list li').textContent, '【企画】みんなで脱出ゲーム Aさん視点')` },
        { name: '失敗したらメッセージ', code: `const orig = window.fetch; window.fetch = async () => new Response('x', { status: 500 }); try { clickAll('#load'); await waitFor(() => document.querySelector('#status').textContent === '読み込みに失敗しました', 2000, '失敗のメッセージが出ません'); } finally { window.fetch = orig; }` }
      ],
      hints: ['<p>練習4・5を組み合わせます。最初に status を変えてから await で fetch し、try / catch で失敗に備えます。</p>', '<p>response.ok が false のときも「失敗」なので、<code>throw new Error()</code> して catch に飛ばすと、失敗の処理を1か所にまとめられます。</p>', '<pre><code>status.textContent = \'読み込み中…\';\ntry {\n  const response = await fetch(\'data/videos.json\');\n  if (!response.ok) throw new Error(response.status);\n  const data = await response.json();\n  …\n} catch (e) {\n  status.textContent = \'読み込みに失敗しました\';\n}</code></pre>'],
      solution: `const status = document.querySelector('#status');\nconst list = document.querySelector('#list');\n\ndocument.querySelector('#load').addEventListener('click', async () => {\n  status.textContent = '読み込み中…';\n  list.innerHTML = '';\n  try {\n    const response = await fetch('data/videos.json');\n    if (!response.ok) throw new Error(response.status);\n    const data = await response.json();\n    for (const item of data.items) {\n      const li = document.createElement('li');\n      li.textContent = item.title;\n      list.append(li);\n    }\n    status.textContent = \`\${data.items.length}件読み込みました\`;\n  } catch (e) {\n    status.textContent = '読み込みに失敗しました';\n  }\n});`,
      explain: `<p><code>list.innerHTML = ''</code> で前回の結果を消してから表示しています。2回押したときに同じものが2重に並ばないようにするためです。</p>`
    }
  ],
  connection: `<p>最終アプリでは、動画を追加したら GAS の Web アプリに動画IDを送り、配信開始時刻を JSON で受け取ります。</p>
<pre><code>const response = await fetch(GAS_URL + '?ids=' + ids.join(','));
const data = await response.json();   // { ok: true, items: [{ id, actualStartTime, … }] }</code></pre>
<p>通信中は「開始時刻を取得中…」と表示し、失敗したら「開始時刻を取得できませんでした。手動で合わせてください」と表示する、といった作りにできます。GAS 側の作り方は第7章です。</p>`
});
