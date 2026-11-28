// 第7章 GASのWebアプリでJSONを返す
(function () {
  // 練習用:にせものの YouTube と ContentService(GAS の代わり)
  var GAS_MOCK = [
    'window.__ytCalls = [];',
    'window.YouTube = { Videos: { list: function (part, opts) {',
    '  window.__ytCalls.push([part, opts]);',
    '  var ids = String(opts && opts.id || "").split(",").filter(Boolean);',
    '  return { items: ids.filter(function (id) { return id !== "zzzzzzzzzzz"; }).map(function (id) {',
    '    var v = { id: id, snippet: { title: "タイトル " + id, channelTitle: "チャンネル " + id } };',
    '    if (id !== "dddddddddd4") v.liveStreamingDetails = { actualStartTime: "2026-05-01T12:00:05Z", actualEndTime: "2026-05-01T14:00:00Z" };',
    '    return v;',
    '  }) };',
    '} } };',
    'window.ContentService = {',
    '  MimeType: { JSON: "application/json", TEXT: "text/plain" },',
    '  createTextOutput: function (s) { return { _c: s, _m: "text/plain",',
    '    setMimeType: function (m) { this._m = m; return this; },',
    '    getContent: function () { return this._c; }, getMimeType: function () { return this._m; } }; }',
    '};',
    'window.Logger = { log: function () { console.log.apply(console, arguments); } };'
  ].join('\n');

  window.CHAPTERS.push({
    id: 'ch07',
    title: 'GASのWebアプリでJSONを返す',
    goal: 'YouTube Data API で配信開始時刻を取得し、JSON で返す GAS の Web アプリを作って、GitHub Pages から呼べる',
    parts: ['gas', 'fetch'],
    toc: ['全体の構成', 'なぜ GAS を使うのか', 'YouTube Data API を GAS で使う', 'doGet で JSON を返す', 'デプロイと更新', 'GitHub Pages から呼ぶ', 'よくあるつまずき'],
    sections: [
      { type: 'text', html: `
<h2>全体の構成</h2>
<p>最終アプリのデータの流れは次のとおりです。</p>
<ol>
<li>GitHub Pages の画面で、動画のURLを入れる</li>
<li>画面の JavaScript が、GAS の Web アプリのURLに <code>?ids=動画ID,動画ID</code> を付けて fetch する</li>
<li>GAS の <code>doGet(e)</code> が呼ばれ、YouTube Data API で動画の情報を取得する</li>
<li>GAS が <code>{ ok: true, items: [{ id, actualStartTime, … }] }</code> を JSON で返す</li>
<li>画面側で offset を計算して(第4章)、プレイヤーをそろえる(第6章)</li>
</ol>

<h2>なぜ GAS を使うのか</h2>
<p>YouTube Data API をブラウザから直接呼ぶには <b>APIキー</b>が必要です。しかし GitHub Pages に置いたコードは誰でも見られるので、APIキーを書くと盗まれてしまいます。</p>
<p>GAS の「拡張サービス」を使うと、<b>APIキーなしで</b>、あなたの Google アカウントの権限で YouTube Data API を呼べます。GAS のコードは公開されないので安全です。</p>

<h2>YouTube Data API を GAS で使う</h2>
<ol>
<li><a href="https://script.google.com/" target="_blank" rel="noopener">script.google.com</a> で「新しいプロジェクト」を作り、名前を「sync-player-api」などにします</li>
<li>エディタ左の「サービス」の <b>+</b> を押し、「YouTube Data API v3」を選んで「追加」(ID は <code>YouTube</code> のまま)</li>
<li>これで、コードの中で <code>YouTube.Videos.list(…)</code> が使えるようになります</li>
</ol>
<p>動画の情報は次のように取得します。1つ目の引数で「どの部分がほしいか」、2つ目で動画ID(カンマ区切りで最大50個)を指定します。</p>
` },
      { type: 'example', runnable: false, lang: 'gs', title: 'GAS エディタで実行してみる(Code.gs)', code: `function testList() {
  const res = YouTube.Videos.list('snippet,liveStreamingDetails', { id: 'M7lc1UVf-VE' });
  Logger.log(JSON.stringify(res, null, 2));
}`, note: `<p>初めて実行すると「承認が必要です」と出るので、自分のアカウントを選んで許可します(「このアプリは Google で確認されていません」と出たら「詳細」→「(安全ではないページ)に移動」)。</p>` },
      { type: 'example', runnable: false, lang: 'js', title: '返ってくるデータ(必要な部分だけ)', code: `{
  "items": [
    {
      "id": "動画ID",
      "snippet": {
        "title": "【企画】みんなで脱出ゲーム Aさん視点",
        "channelTitle": "Aさんチャンネル"
      },
      "liveStreamingDetails": {
        "actualStartTime": "2026-05-01T12:00:05Z",
        "actualEndTime": "2026-05-01T14:31:40Z",
        "scheduledStartTime": "2026-05-01T12:00:00Z"
      }
    }
  ]
}`, note: `<p><b>liveStreamingDetails は、ライブ配信だった動画にしかありません。</b>ふつうの動画では、このプロパティ自体がないので、そのまま <code>.actualStartTime</code> を読むとエラーになります。また、存在しない・非公開の動画IDは items に入ってきません。</p>` },
      { type: 'text', html: `
<h2>doGet で JSON を返す</h2>
<p>Web アプリとして公開すると、URL にアクセスされたときに <code>doGet(e)</code> が呼ばれます。</p>
<ul>
<li><code>e.parameter.ids</code> … URL の <code>?ids=…</code> の値(文字列)。なければ undefined</li>
<li>JSON を返すには <code>ContentService.createTextOutput(JSON.stringify(データ)).setMimeType(ContentService.MimeType.JSON)</code></li>
</ul>
<p class="gas">以前作ったスプレッドシートのアプリでは <code>doGet</code> で <code>HtmlService.createHtmlOutputFromFile('Index')</code> を返して画面を表示していたはずです。今回は画面は GitHub Pages が担当するので、GAS はデータ(JSON)だけを返します。</p>
` },
      { type: 'example', runnable: false, lang: 'gs', title: 'doGet の基本形', code: `function doGet(e) {
  const ids = e.parameter.ids;   // "aaa,bbb" のような文字列
  const data = { ok: true, received: ids };
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}` },
      { type: 'text', html: `
<h2>デプロイと更新</h2>
<ol>
<li>右上の「デプロイ」→「新しいデプロイ」→ 歯車から「ウェブアプリ」</li>
<li>次のユーザーとして実行:<b>自分</b> / アクセスできるユーザー:<b>全員</b></li>
<li>「デプロイ」を押すと、<code>https://script.google.com/macros/s/……/exec</code> という URL が発行されます</li>
<li>ブラウザでその URL に <code>?ids=M7lc1UVf-VE</code> を付けて開くと、JSON が表示されます</li>
</ol>
<p class="warn">コードを直したあと、<b>「新しいデプロイ」をすると URL が変わってしまいます</b>。同じ URL のまま更新するには、「デプロイ」→「デプロイを管理」→ 鉛筆アイコン → バージョンを「新バージョン」にして「デプロイ」します。<br>保存しただけでは /exec の URL には反映されません(/dev の URL は最新のコードで動きますが、自分しか使えません)。</p>
<p class="note">「全員」にすると、URL を知っている人なら誰でも呼べます。呼ばれるたびにあなたの YouTube Data API の利用枠(1日10,000ユニット。videos.list は1回1ユニット)を使うので、受け取る ID の数に上限を設けておきましょう。</p>

<h2>GitHub Pages から呼ぶ</h2>
<p>画面側は第5章の fetch そのままです。</p>
<pre><code>const GAS_URL = 'https://script.google.com/macros/s/……/exec';
const response = await fetch(GAS_URL + '?ids=' + encodeURIComponent(ids.join(',')));
const data = await response.json();</code></pre>
<ul>
<li>GAS の Web アプリは、別のサイト(GitHub Pages)からの fetch にも答えてくれます。ただし<b>ふつうの GET で、余計なヘッダー(Content-Type など)を付けない</b>のが条件です。ヘッダーを付けると、ブラウザが事前確認(プリフライト)を送り、GAS がそれに答えられずに失敗します。</li>
<li>GAS は内部で別の URL に転送(リダイレクト)してから JSON を返しますが、fetch は自動でついていくので気にしなくて大丈夫です。</li>
</ul>

<h2>よくあるつまずき</h2>
<table>
<tr><th>症状</th><th>原因と対策</th></tr>
<tr><td>JSON ではなく Google のログイン画面の HTML が返ってくる</td><td>アクセスできるユーザーが「全員」になっていない</td></tr>
<tr><td>直したのに結果が変わらない</td><td>「デプロイを管理」で新バージョンにしていない</td></tr>
<tr><td>Console に CORS のエラーが出る</td><td>fetch にヘッダーを付けている / doGet の中でエラーが起きている(GAS の「実行数」画面でエラーを確認)</td></tr>
<tr><td><code>YouTube is not defined</code></td><td>サービスに YouTube Data API v3 を追加していない</td></tr>
<tr><td>actualStartTime が null</td><td>ライブ配信ではない動画、またはまだ始まっていない配信</td></tr>
</table>
<p>完成形のコードは、この学習アプリのリポジトリの <code>gas/Code.gs.example</code> にあります。練習問題を解いてから見比べましょう。</p>
` }
    ],
    exercises: [
      {
        id: 'ch07-ex01',
        title: 'GAS で YouTube Data API を呼んでみる',
        noEditor: true,
        mode: 'manual',
        prompt: `<p>解説の「YouTube Data API を GAS で使う」の手順で、GAS のプロジェクトを作り、サービスに YouTube Data API v3 を追加して、<code>testList</code> を実行してください。</p>
<p>実行ログに、動画のタイトルや <code>snippet</code> が表示されれば成功です。可能なら、好きな配信アーカイブの動画IDに変えて、<code>liveStreamingDetails.actualStartTime</code> が入っていることも確かめましょう。</p>`,
        checklist: ['GAS のプロジェクトを作った', 'サービスに YouTube Data API v3 を追加した', 'testList を実行して、権限を許可した', '実行ログに動画の情報が出た', '配信アーカイブの actualStartTime を確認した'],
        hints: ['<p>「サービス」は、エディタ左側の「ファイル」「ライブラリ」の下にあります。</p>', '<p>実行ログは、実行ボタンを押すと画面下に自動で開きます。閉じてしまったら「実行ログ」ボタンで開けます。</p>'],
        solution: '', explain: `<p>エラー <code>ReferenceError: YouTube is not defined</code> が出るときは、サービスの追加ができていません。追加したときの「ID」が <code>YouTube</code> になっているかも確認しましょう。</p>`
      },
      {
        id: 'ch07-ex02',
        title: 'YouTube のデータをアプリ用の形に変える',
        setup: GAS_MOCK,
        prompt: `<p>ここからは GAS に貼るコードを、この学習アプリで練習します(GAS もブラウザも同じ JavaScript なので、このまま動きます)。</p>
<p><code>YouTube.Videos.list</code> の結果の1件 <code>video</code> を受け取って、次の形のオブジェクトを返す関数 <code>toItem(video)</code> を作ってください。</p>
<pre><code>{
  id: video.id,
  title: snippet の title,
  channelTitle: snippet の channelTitle,
  actualStartTime: liveStreamingDetails の actualStartTime(なければ null),
  actualEndTime: liveStreamingDetails の actualEndTime(なければ null)
}</code></pre>
<p><b>liveStreamingDetails がない動画</b>でもエラーにならないようにします。</p>`,
        starter: `function toItem(video) {\n  \n}\n\nconsole.log(toItem({\n  id: 'aaaaaaaaaa1',\n  snippet: { title: '配信A', channelTitle: 'Aさん' },\n  liveStreamingDetails: { actualStartTime: '2026-05-01T12:00:05Z', actualEndTime: '2026-05-01T14:31:40Z' }\n}));\nconsole.log(toItem({ id: 'dddddddddd4', snippet: { title: 'ふつうの動画', channelTitle: 'Dさん' } }));\n`,
        tests: [
          { name: '配信の動画', code: `expectEqual(toItem({ id: 'a', snippet: { title: 'T', channelTitle: 'C', description: '…' }, liveStreamingDetails: { actualStartTime: 'S', actualEndTime: 'E', scheduledStartTime: 'X' } }), { id: 'a', title: 'T', channelTitle: 'C', actualStartTime: 'S', actualEndTime: 'E' })` },
          { name: 'liveStreamingDetails がない', code: `expectEqual(toItem({ id: 'd', snippet: { title: 'T', channelTitle: 'C' } }), { id: 'd', title: 'T', channelTitle: 'C', actualStartTime: null, actualEndTime: null })` },
          { name: '配信中(終了時刻がまだない)', code: `expectEqual(toItem({ id: 'l', snippet: { title: 'T', channelTitle: 'C' }, liveStreamingDetails: { actualStartTime: 'S' } }).actualEndTime, null)` }
        ],
        hints: ['<p>まず <code>const live = video.liveStreamingDetails || {};</code> と書くと、ないときは空のオブジェクトになり、<code>live.actualStartTime</code> を読んでもエラーになりません(undefined になる)。</p>', '<p>undefined を null にするには <code>live.actualStartTime || null</code> か <code>live.actualStartTime ?? null</code>。</p>', '<pre><code>const live = video.liveStreamingDetails || {};\nreturn {\n  id: video.id,\n  title: video.snippet.title,\n  …\n};</code></pre>'],
        solution: `function toItem(video) {\n  const live = video.liveStreamingDetails || {};\n  return {\n    id: video.id,\n    title: video.snippet.title,\n    channelTitle: video.snippet.channelTitle,\n    actualStartTime: live.actualStartTime || null,\n    actualEndTime: live.actualEndTime || null\n  };\n}`,
        explain: `<p><code>video.liveStreamingDetails?.actualStartTime ?? null</code> と書くこともできます(<code>?.</code> は「左がなければ undefined にする」)。GAS でも V8 ランタイム(今の標準)なら使えます。</p>`
      },
      {
        id: 'ch07-ex03',
        title: 'URL の ids を読み取る',
        prompt: `<p><code>e.parameter.ids</code> の文字列(例:<code>"aaaaaaaaaa1,bbbbbbbbbb2"</code>)を受け取って、動画IDの配列を返す関数 <code>parseIds(param)</code> を作ってください。</p>
<ul>
<li>カンマで区切り、前後の空白を取り除く</li>
<li>11文字の動画IDの形(英数字と <code>-</code> <code>_</code>)でないものは捨てる</li>
<li>同じIDは1つにする</li>
<li>最大 <code>MAX_IDS</code>(4)個まで</li>
<li><code>param</code> が空文字や undefined なら空の配列</li>
</ul>`,
        starter: `const MAX_IDS = 4;\nconst ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;\n\nfunction parseIds(param) {\n  \n}\n\nconsole.log(parseIds('aaaaaaaaaa1, bbbbbbbbbb2,bad,aaaaaaaaaa1'));\n`,
        tests: [
          { name: '2つ', code: `expectEqual(parseIds('aaaaaaaaaa1,bbbbbbbbbb2'), ['aaaaaaaaaa1', 'bbbbbbbbbb2'])` },
          { name: '空白・不正・重複', code: `expectEqual(parseIds(' aaaaaaaaaa1 , bad, aaaaaaaaaa1,bbbbbbbbbb2,'), ['aaaaaaaaaa1', 'bbbbbbbbbb2'])` },
          { name: '最大4個', code: `expectEqual(parseIds('aaaaaaaaaa1,bbbbbbbbbb2,cccccccccc3,dddddddddd4,eeeeeeeeee5').length, 4)` },
          { name: '空・undefined', code: `expectEqual(parseIds(''), []); expectEqual(parseIds(undefined), [])` }
        ],
        hints: ['<p>まず「空なら [] を返す」。次に <code>split(\',\')</code> で分けて、for...of で1つずつ trim → 形のチェック → 重複チェックをして、結果の配列に push します。</p>', '<p>形のチェックは <code>ID_PATTERN.test(id)</code>、重複は <code>result.includes(id)</code>。4個たまったら <code>break</code> でループを抜けます。</p>', '<pre><code>if (!param) return [];\nconst result = [];\nfor (const raw of String(param).split(\',\')) {\n  const id = raw.trim();\n  …\n}\nreturn result;</code></pre>'],
        solution: `const MAX_IDS = 4;\nconst ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;\n\nfunction parseIds(param) {\n  if (!param) return [];\n  const result = [];\n  for (const raw of String(param).split(',')) {\n    const id = raw.trim();\n    if (ID_PATTERN.test(id) && !result.includes(id)) result.push(id);\n    if (result.length >= MAX_IDS) break;\n  }\n  return result;\n}`,
        explain: `<p>Web アプリは誰からでも呼べるので、<b>受け取った値は信用せずにチェックする</b>のが大切です。形の正しいIDだけを、決まった数だけ YouTube に問い合わせるようにしておけば、変な値で利用枠を使い切られる心配が減ります。</p>`
      },
      {
        id: 'ch07-ex04',
        title: 'doGet を完成させる',
        setup: GAS_MOCK,
        prompt: `<p>練習2・3の関数を使って、<code>doGet(e)</code> を完成させてください(<code>parseIds</code>・<code>toItem</code>・<code>json</code> は書いてあります)。</p>
<ol>
<li><code>e.parameter.ids</code> を <code>parseIds</code> で配列にする</li>
<li>空なら <code>json({ ok: false, error: 'ids が指定されていません' })</code> を返す</li>
<li><code>YouTube.Videos.list('snippet,liveStreamingDetails', { id: カンマでつないだID })</code> を呼ぶ</li>
<li>結果の <code>items</code> を <code>toItem</code> で変換して、<code>json({ ok: true, items: … })</code> を返す</li>
</ol>
<p>判定では、にせものの <code>YouTube</code> と <code>ContentService</code> を使います。</p>`,
        starter: `const MAX_IDS = 4;\nconst ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;\n\nfunction doGet(e) {\n  \n}\n\nfunction parseIds(param) {\n  if (!param) return [];\n  const result = [];\n  for (const raw of String(param).split(',')) {\n    const id = raw.trim();\n    if (ID_PATTERN.test(id) && !result.includes(id)) result.push(id);\n    if (result.length >= MAX_IDS) break;\n  }\n  return result;\n}\n\nfunction toItem(video) {\n  const live = video.liveStreamingDetails || {};\n  return {\n    id: video.id,\n    title: video.snippet.title,\n    channelTitle: video.snippet.channelTitle,\n    actualStartTime: live.actualStartTime || null,\n    actualEndTime: live.actualEndTime || null\n  };\n}\n\nfunction json(obj) {\n  return ContentService.createTextOutput(JSON.stringify(obj))\n    .setMimeType(ContentService.MimeType.JSON);\n}\n\n// GAS エディタの「テスト用の関数」のつもりで試す\nconst out = doGet({ parameter: { ids: 'aaaaaaaaaa1,dddddddddd4' } });\nconsole.log(out && out.getContent());\n`,
        tests: [
          { name: 'JSON で返す', code: `const out = doGet({ parameter: { ids: 'aaaaaaaaaa1' } }); expectTrue(out && out.getContent, 'ContentService の出力を返していません'); expectEqual(out.getMimeType(), 'application/json', 'MimeType')` },
          { name: 'items が正しい', code: `const data = JSON.parse(doGet({ parameter: { ids: 'aaaaaaaaaa1,dddddddddd4' } }).getContent()); expectEqual(data.ok, true); expectEqual(data.items.map((i) => [i.id, i.actualStartTime]), [['aaaaaaaaaa1', '2026-05-01T12:00:05Z'], ['dddddddddd4', null]])` },
          { name: 'YouTube に正しく問い合わせている', code: `__ytCalls.length = 0; doGet({ parameter: { ids: 'aaaaaaaaaa1, bbbbbbbbbb2' } }); expectEqual(__ytCalls, [['snippet,liveStreamingDetails', { id: 'aaaaaaaaaa1,bbbbbbbbbb2' }]])` },
          { name: 'ids がないとき', code: `__ytCalls.length = 0; const data = JSON.parse(doGet({ parameter: {} }).getContent()); expectEqual(data, { ok: false, error: 'ids が指定されていません' }); expectEqual(__ytCalls.length, 0, 'YouTube を呼んではいけません')` }
        ],
        hints: ['<p>流れのとおりに4〜6行で書けます。配列をカンマでつなぐのは <code>ids.join(\',\')</code>。</p>', '<pre><code>const ids = parseIds(e.parameter.ids);\nif (ids.length === 0) {\n  return json({ ok: false, error: \'ids が指定されていません\' });\n}\nconst res = YouTube.Videos.list(\'snippet,liveStreamingDetails\', { id: ids.join(\',\') });\nreturn json({ ok: true, items: … });</code></pre>'],
        solution: `const MAX_IDS = 4;\nconst ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;\n\nfunction doGet(e) {\n  const ids = parseIds(e.parameter.ids);\n  if (ids.length === 0) {\n    return json({ ok: false, error: 'ids が指定されていません' });\n  }\n  const res = YouTube.Videos.list('snippet,liveStreamingDetails', { id: ids.join(',') });\n  return json({ ok: true, items: (res.items || []).map(toItem) });\n}\n\nfunction parseIds(param) {\n  if (!param) return [];\n  const result = [];\n  for (const raw of String(param).split(',')) {\n    const id = raw.trim();\n    if (ID_PATTERN.test(id) && !result.includes(id)) result.push(id);\n    if (result.length >= MAX_IDS) break;\n  }\n  return result;\n}\n\nfunction toItem(video) {\n  const live = video.liveStreamingDetails || {};\n  return {\n    id: video.id,\n    title: video.snippet.title,\n    channelTitle: video.snippet.channelTitle,\n    actualStartTime: live.actualStartTime || null,\n    actualEndTime: live.actualEndTime || null\n  };\n}\n\nfunction json(obj) {\n  return ContentService.createTextOutput(JSON.stringify(obj))\n    .setMimeType(ContentService.MimeType.JSON);\n}`,
        explain: `<p><code>res.items || []</code> は、items がない場合(該当する動画が1つもない)に備えています。</p><p>完成形(<code>gas/Code.gs.example</code>)では、YouTube の呼び出しを <code>try / catch</code> で囲んで、失敗したときも <code>{ ok: false, error: … }</code> を返すようにしています。GAS の中でエラーが起きると、画面側には CORS エラーのようなわかりにくい形で届くので、自分でエラーを JSON にして返すほうが原因を見つけやすくなります。</p>`
      },
      {
        id: 'ch07-ex05',
        title: 'Web アプリとしてデプロイする',
        noEditor: true,
        mode: 'manual',
        prompt: `<p>練習4の doGet(またはリポジトリの <code>gas/Code.gs.example</code>)を GAS の Code.gs に貼り付けて、Web アプリとしてデプロイしてください。</p>
<p>発行された URL の最後に <code>?ids=M7lc1UVf-VE</code> を付けてブラウザで開き、<code>{"ok":true,"items":[…]}</code> が表示されれば成功です。</p>`,
        checklist: ['Code.gs に doGet を貼り付けて保存した', '「新しいデプロイ」でウェブアプリとしてデプロイした(実行:自分 / アクセス:全員)', 'URL に ?ids=… を付けて開くと JSON が表示された', '?ids を付けずに開くと ok: false のエラーが返った', 'コードを少し変えて「デプロイを管理」から新バージョンにし、同じ URL で反映されるのを確認した'],
        hints: ['<p>JSON ではなくログイン画面が出るときは、「アクセスできるユーザー」が「全員」になっているか確認しましょう(「Google アカウントを持つ全員」ではなく「全員」)。</p>', '<p>エラーの詳細は、GAS エディタ左の「実行数」で確認できます。</p>'],
        solution: '', explain: `<p>この URL はあとで最終アプリの <code>GAS_URL</code> に書きます。URL 自体は公開しても大丈夫です(APIキーとちがって、それだけではあなたのアカウントを操作できません)。ただし利用枠を使われる可能性はあるので、むやみに広めないようにしましょう。</p>`
      },
      {
        id: 'ch07-ex06',
        title: '画面側:開始時刻を受け取る関数',
        timeout: 6000,
        prompt: `<p>GAS の URL と動画IDの配列を受け取って、<b>動画ID → 開始時刻</b>のオブジェクトを返す <code>async function fetchStartTimes(baseUrl, ids)</code> を作ってください。</p>
<ul>
<li><code>baseUrl + '?ids=' + encodeURIComponent(ids.join(','))</code> を fetch する</li>
<li>返ってきた JSON の <code>ok</code> が false なら、<code>data.error</code> をメッセージにして <code>Error</code> を投げる</li>
<li><code>response.ok</code> が false のときも Error を投げる</li>
<li>actualStartTime が null の動画は結果に入れない</li>
</ul>
<pre><code>await fetchStartTimes(GAS_URL, ['aaaaaaaaaa1', 'bbbbbbbbbb2', 'dddddddddd4'])
// → { aaaaaaaaaa1: '2026-05-01T12:00:05Z', bbbbbbbbbb2: '2026-05-01T11:59:53Z' }</code></pre>
<p>練習では、GAS の代わりに <code>data/gas-response.json</code>(成功)と <code>data/gas-error.json</code>(失敗)を使います。</p>`,
        starter: `async function fetchStartTimes(baseUrl, ids) {\n  \n}\n\nfetchStartTimes('data/gas-response.json', ['aaaaaaaaaa1', 'bbbbbbbbbb2', 'dddddddddd4'])\n  .then((r) => console.log(r))\n  .catch((e) => console.log('エラー:', e.message));\n`,
        tests: [
          { name: '開始時刻のオブジェクト', code: `const r = await fetchStartTimes('data/gas-response.json', ['aaaaaaaaaa1', 'bbbbbbbbbb2', 'dddddddddd4']); expectEqual(r, { aaaaaaaaaa1: '2026-05-01T12:00:05Z', bbbbbbbbbb2: '2026-05-01T11:59:53Z' })` },
          { name: 'URL に ids を付けている', code: `const orig = window.fetch; let called = ''; window.fetch = (u) => { called = String(u); return orig('data/gas-response.json'); }; try { await fetchStartTimes('https://example.com/exec', ['aaaaaaaaaa1', 'bbbbbbbbbb2']); } finally { window.fetch = orig; } expectEqual(called, 'https://example.com/exec?ids=aaaaaaaaaa1%2Cbbbbbbbbbb2')` },
          { name: 'ok: false なら Error', code: `let msg = null; try { await fetchStartTimes('data/gas-error.json', ['x']); } catch (e) { msg = e.message; } expectEqual(msg, 'ids が指定されていません')` },
          { name: 'response.ok が false なら Error', code: `let threw = false; try { await fetchStartTimes('data/no-such-file.json', ['x']); } catch (e) { threw = true; } expectTrue(threw, '404 のときに Error を投げていません')` }
        ],
        hints: ['<p>第5章の練習4と同じ流れに、「data.ok を確かめる」と「オブジェクトに詰める」が加わります。</p>', '<p>空のオブジェクト <code>const result = {};</code> を作り、for...of で <code>result[item.id] = item.actualStartTime;</code> と入れていきます(null のものは飛ばす)。</p>', '<pre><code>const response = await fetch(baseUrl + \'?ids=\' + encodeURIComponent(ids.join(\',\')));\nif (!response.ok) throw new Error(…);\nconst data = await response.json();\nif (!data.ok) throw new Error(data.error);\nconst result = {};\nfor (const item of data.items) {\n  …\n}\nreturn result;</code></pre>'],
        solution: `async function fetchStartTimes(baseUrl, ids) {\n  const url = baseUrl + '?ids=' + encodeURIComponent(ids.join(','));\n  const response = await fetch(url);\n  if (!response.ok) {\n    throw new Error(\`通信に失敗しました(\${response.status})\`);\n  }\n  const data = await response.json();\n  if (!data.ok) {\n    throw new Error(data.error);\n  }\n  const result = {};\n  for (const item of data.items) {\n    if (item.actualStartTime) {\n      result[item.id] = item.actualStartTime;\n    }\n  }\n  return result;\n}`,
        explain: `<p><code>encodeURIComponent</code> は、URL に入れられない文字を <code>%2C</code> のような形に変換します。カンマはそのままでも動くことが多いですが、変換しておくのが安全です。</p><p>「ID → 値」のオブジェクトにしておくと、最終アプリで <code>startTimes[entry.videoId]</code> のように、動画IDからすぐ開始時刻を取り出せます。</p>`
      },
      {
        id: 'ch07-ex07',
        title: '自分の GAS を学習アプリから呼んでみる(任意)',
        mode: 'manual',
        timeout: 15000,
        prompt: `<p>練習5でデプロイした自分の GAS の URL を <code>GAS_URL</code> に入れて「実行」し、本物の配信開始時刻が取得できるか確かめましょう。<code>IDS</code> には、同じ企画に参加した配信者のアーカイブの動画IDを入れてみてください。</p>
<p>うまくいったら、取得した開始時刻を第4章の <code>calcOffsets</code> に通して、ずれを表示してみましょう。</p>`,
        starter: `const GAS_URL = 'https://script.google.com/macros/s/ここを自分のURLに/exec';\nconst IDS = ['M7lc1UVf-VE'];\n\nasync function fetchStartTimes(baseUrl, ids) {\n  const response = await fetch(baseUrl + '?ids=' + encodeURIComponent(ids.join(',')));\n  if (!response.ok) throw new Error(\`通信に失敗しました(\${response.status})\`);\n  const data = await response.json();\n  if (!data.ok) throw new Error(data.error);\n  console.log('GAS からの返事:', data);\n  const result = {};\n  for (const item of data.items) {\n    if (item.actualStartTime) result[item.id] = item.actualStartTime;\n  }\n  return result;\n}\n\nfetchStartTimes(GAS_URL, IDS)\n  .then((r) => console.log('開始時刻:', r))\n  .catch((e) => console.log('エラー:', e.message));\n`,
        checklist: ['自分の GAS から JSON を受け取れた', '配信アーカイブの開始時刻が表示された', '(発展)calcOffsets でずれを計算できた'],
        hints: ['<p>「通信に失敗しました」や <code>Failed to fetch</code> になるときは、URL のまちがい、デプロイのアクセス設定(全員)、GAS 側のエラー(実行数の画面)を確認しましょう。</p>'],
        solution: '', explain: `<p>ここまでで、最終アプリに必要な部品はすべてそろいました。第8章で組み立てましょう。</p>`
      }
    ],
    connection: `<p>最終アプリのデータ取得部分ができました。</p>
<ul>
<li><b>GAS 側</b>:<code>doGet</code> → <code>parseIds</code> → <code>YouTube.Videos.list</code> → <code>toItem</code> → <code>json</code></li>
<li><b>画面側</b>:<code>fetchStartTimes(GAS_URL, ids)</code> → 第4章の <code>calcOffsets</code> → 第6章の <code>seekAll</code></li>
</ul>
<p>APIキーを画面側に書かずに YouTube のデータを使える、安全な構成になっています。</p>`
  });
})();
