// 第4章 文字列・日付・時刻の計算
window.CHAPTERS.push({
  id: 'ch04',
  title: '文字列・日付・時刻の計算',
  goal: 'YouTubeのURLから動画IDを取り出し、配信開始時刻の差から各動画の再生位置を計算できる',
  parts: ['time'],
  toc: ['文字列の便利なメソッド', 'URL オブジェクト', 'YouTube の URL の形', 'Date と ISO 形式の時刻', '時刻の差を秒で求める', '再生位置をそろえる考え方'],
  sections: [
    { type: 'text', html: `
<h2>文字列の便利なメソッド</h2>
<table>
<tr><th>メソッド</th><th>例</th><th>結果</th></tr>
<tr><td><code>includes(s)</code></td><td><code>'youtu.be/abc'.includes('youtu.be')</code></td><td><code>true</code></td></tr>
<tr><td><code>startsWith(s)</code></td><td><code>'/live/abc'.startsWith('/live/')</code></td><td><code>true</code></td></tr>
<tr><td><code>split(s)</code></td><td><code>'/live/abc'.split('/')</code></td><td><code>['', 'live', 'abc']</code></td></tr>
<tr><td><code>slice(開始, 終わり)</code></td><td><code>'abcdef'.slice(1, 3)</code></td><td><code>'bc'</code></td></tr>
<tr><td><code>replace(a, b)</code></td><td><code>'/abc'.replace('/', '')</code></td><td><code>'abc'</code></td></tr>
<tr><td><code>trim()</code></td><td><code>'  abc '.trim()</code></td><td><code>'abc'</code></td></tr>
</table>
` },
    { type: 'example', code: `const path = '/live/AbCdEfGhIjK';
console.log(path.split('/'));
console.log(path.split('/')[2]);
console.log(path.startsWith('/live/'));
console.log(path.slice(6));` },
    { type: 'text', html: `
<h2>URL オブジェクト</h2>
<p>URLを文字列のまま分解するのは大変です。<code>new URL(文字列)</code> を使うと、部品ごとに取り出せます。</p>
<p>URLとして正しくない文字列を渡すとエラーになるので、<code>try { … } catch { … }</code> で受け止めます。</p>
` },
    { type: 'example', code: `const u = new URL('https://www.youtube.com/watch?v=AbCdEfGhIjK&t=120s');
console.log(u.hostname);               // www.youtube.com
console.log(u.pathname);               // /watch
console.log(u.searchParams.get('v'));  // AbCdEfGhIjK
console.log(u.searchParams.get('t'));  // 120s
console.log(u.searchParams.get('x'));  // ない → null

try {
  new URL('これはURLではない');
} catch (e) {
  console.log('エラー:', e.message);
}` },
    { type: 'text', html: `
<h2>YouTube の URL の形</h2>
<p>同じ動画でも、URLにはいくつかの形があります。動画ID は英数字と <code>-</code> <code>_</code> の11文字です。</p>
<table>
<tr><th>形</th><th>例</th><th>IDの場所</th></tr>
<tr><td>ふつう</td><td><code>https://www.youtube.com/watch?v=ID</code></td><td>クエリの v</td></tr>
<tr><td>短縮</td><td><code>https://youtu.be/ID</code></td><td>パスの1つ目</td></tr>
<tr><td>ライブ</td><td><code>https://www.youtube.com/live/ID</code></td><td>/live/ の後ろ</td></tr>
<tr><td>ショート</td><td><code>https://www.youtube.com/shorts/ID</code></td><td>/shorts/ の後ろ</td></tr>
<tr><td>埋め込み</td><td><code>https://www.youtube.com/embed/ID</code></td><td>/embed/ の後ろ</td></tr>
<tr><td>スマホ</td><td><code>https://m.youtube.com/watch?v=ID</code></td><td>クエリの v</td></tr>
</table>
<p>うしろに <code>?si=…</code> や <code>&amp;t=…</code> が付くこともありますが、URL オブジェクトを使えば気にせず取り出せます。</p>

<h2>Date と ISO 形式の時刻</h2>
<p>YouTube Data API は、配信開始時刻を <code>"2026-05-01T12:00:05Z"</code> のような <b>ISO 8601 形式</b>で返します。</p>
<ul>
<li><code>T</code> は日付と時刻の区切り</li>
<li>最後の <code>Z</code> は「世界標準時(UTC)」という意味。日本時間はこれに9時間足したもの(つまり上の例は日本時間 21:00:05)</li>
<li><code>+09:00</code> のように、時差が書いてあることもある</li>
</ul>
<p><code>new Date(ISO文字列)</code> で日時のオブジェクトになり、<code>getTime()</code> で「1970年1月1日からのミリ秒」という1つの数になります。数になれば、引き算で差がわかります。</p>
` },
    { type: 'example', code: `const a = new Date('2026-05-01T12:00:05Z');
const b = new Date('2026-05-01T21:00:17+09:00');   // 日本時間で書いた同じ日の 21:00:17

console.log(a.getTime());            // ミリ秒の数
console.log(b.getTime() - a.getTime(), 'ミリ秒');
console.log((b.getTime() - a.getTime()) / 1000, '秒');

console.log(a.toISOString());        // いつも Z の形で出る
console.log(a.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }));

// 正しくない文字列は Invalid Date(getTime() が NaN)になる
console.log(new Date('abc').getTime());`, note: `<p class="gas">GASで <code>new Date()</code> を使うと、スクリプトのタイムゾーン設定で表示されました。ブラウザでは見ている人のPCのタイムゾーンで表示されます。<b>計算はいつも getTime() のミリ秒で行い</b>、表示するときだけ日本時間に直すと、タイムゾーンで混乱しません。</p>` },
    { type: 'text', html: `
<h2>再生位置をそろえる考え方</h2>
<p>同じ企画に参加した3人の配信が、少しずつずれて始まったとします。</p>
<table>
<tr><th>配信</th><th>開始時刻(UTC)</th><th>一番早い配信からのずれ(offset)</th></tr>
<tr><td>Bさん</td><td>11:59:53</td><td>0秒(基準)</td></tr>
<tr><td>Aさん</td><td>12:00:05</td><td>12秒</td></tr>
<tr><td>Cさん</td><td>12:00:46</td><td>53秒</td></tr>
</table>
<p>「同じ瞬間」を見るには、Bさんの動画を <b>100秒</b> の位置で見ているとき、Aさんは <b>100 − 12 = 88秒</b>、Cさんは <b>100 − 53 = 47秒</b> の位置にすればよいことになります。</p>
<p class="note"><b>位置 = 基準の位置 − offset</b>。これが自動同期の計算のすべてです。計算結果がマイナスになる場合は、その配信はまだ始まっていない時間なので、0秒にしておきます。</p>
` },
    { type: 'example', code: `const starts = {
  A: '2026-05-01T12:00:05Z',
  B: '2026-05-01T11:59:53Z',
  C: '2026-05-01T12:00:46Z'
};
const ms = Object.values(starts).map((s) => new Date(s).getTime());
const earliest = Math.min(...ms);    // ... で配列を展開して最小を求める

for (const [name, s] of Object.entries(starts)) {
  const offset = (new Date(s).getTime() - earliest) / 1000;
  console.log(name, 'のずれ', offset, '秒 → 基準100秒のとき', Math.max(0, 100 - offset), '秒');
}`, note: `<p><code>Object.entries(obj)</code> は <code>[キー, 値]</code> の組の配列を返します。<code>for (const [name, s] of …)</code> のように、組を2つの変数に分けて受け取れます(分割代入)。</p>` }
  ],
  exercises: [
    {
      id: 'ch04-ex01',
      title: 'URL から動画IDを取り出す',
      prompt: `<p>YouTube の URL を受け取って、動画ID(11文字)を返す関数 <code>extractVideoId(url)</code> を作ってください。</p>
<ul>
<li>解説の表にある形(watch?v= / youtu.be / live / shorts / embed、m.youtube.com も)に対応する</li>
<li>前後の空白は無視する</li>
<li>11文字のIDだけが渡されたときは、そのまま返す</li>
<li>YouTube 以外のURL、URLではない文字列、IDが見つからないときは <code>null</code> を返す</li>
</ul>`,
      starter: `function extractVideoId(url) {\n  \n}\n\nconsole.log(extractVideoId('https://youtu.be/AbCdEfGhIjK?si=xyz'));\n`,
      tests: [
        { name: 'watch?v=', code: `expectEqual(extractVideoId('https://www.youtube.com/watch?v=AbCdEfGhIjK'), 'AbCdEfGhIjK')` },
        { name: 'watch?v= と &t=', code: `expectEqual(extractVideoId('https://www.youtube.com/watch?v=AbCdEfGhIjK&t=120s'), 'AbCdEfGhIjK')` },
        { name: 'youtu.be', code: `expectEqual(extractVideoId('https://youtu.be/AbCdEfGhIjK?si=xyz'), 'AbCdEfGhIjK')` },
        { name: '/live/', code: `expectEqual(extractVideoId('https://www.youtube.com/live/Ab-dEf_hIjK?si=1'), 'Ab-dEf_hIjK')` },
        { name: '/shorts/ と /embed/', code: `expectEqual(extractVideoId('https://youtube.com/shorts/AbCdEfGhIjK'), 'AbCdEfGhIjK'); expectEqual(extractVideoId('https://www.youtube.com/embed/AbCdEfGhIjK'), 'AbCdEfGhIjK')` },
        { name: 'm.youtube.com と前後の空白', code: `expectEqual(extractVideoId('  https://m.youtube.com/watch?v=AbCdEfGhIjK  '), 'AbCdEfGhIjK')` },
        { name: 'IDだけならそのまま', code: `expectEqual(extractVideoId('AbCdEfGhIjK'), 'AbCdEfGhIjK')` },
        { name: 'YouTube 以外は null', code: `expectEqual(extractVideoId('https://example.com/watch?v=AbCdEfGhIjK'), null)` },
        { name: 'URLでなければ null', code: `expectEqual(extractVideoId('こんにちは'), null); expectEqual(extractVideoId(''), null)` },
        { name: 'IDがなければ null', code: `expectEqual(extractVideoId('https://www.youtube.com/'), null); expectEqual(extractVideoId('https://www.youtube.com/watch?v=short'), null)` }
      ],
      hints: [
        '<p>順番に考えます:①trim する ②11文字のIDそのものなら返す ③new URL で分解(失敗したら null)④hostname で YouTube か確かめる ⑤形ごとにIDを取り出す ⑥取り出したものが11文字のIDの形か確かめる。</p>',
        '<p>「11文字のIDの形か」は正規表現 <code>/^[A-Za-z0-9_-]{11}$/.test(文字列)</code> で調べられます。youtu.be はパスの1つ目、live/shorts/embed は <code>pathname.split(\'/\')</code> の2つ目と3つ目を見ます。</p>',
        '<pre><code>let u;\ntry { u = new URL(s); } catch { return null; }\nconst host = u.hostname.replace(/^(www|m)\\./, \'\');\nlet id = null;\nif (host === \'youtu.be\') id = u.pathname.split(\'/\')[1];\nelse if (host === \'youtube.com\') {\n  const parts = u.pathname.split(\'/\');\n  if (parts[1] === \'watch\') id = u.searchParams.get(\'v\');\n  else if ([\'live\', \'shorts\', \'embed\'].includes(parts[1])) id = parts[2];\n}</code></pre>'
      ],
      solution: `const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;\n\nfunction extractVideoId(url) {\n  const s = String(url).trim();\n  if (ID_PATTERN.test(s)) return s;\n\n  let u;\n  try {\n    u = new URL(s);\n  } catch {\n    return null;\n  }\n\n  const host = u.hostname.replace(/^(www|m)\\./, '');\n  let id = null;\n  if (host === 'youtu.be') {\n    id = u.pathname.split('/')[1];\n  } else if (host === 'youtube.com') {\n    const parts = u.pathname.split('/');\n    if (parts[1] === 'watch') {\n      id = u.searchParams.get('v');\n    } else if (['live', 'shorts', 'embed'].includes(parts[1])) {\n      id = parts[2];\n    }\n  }\n  return id && ID_PATTERN.test(id) ? id : null;\n}`,
      explain: `<p>正規表現 <code>/^(www|m)\\./</code> は「先頭の www. か m.」という意味です。これを消すと、www.youtube.com も m.youtube.com も youtube.com として同じに扱えます。</p><p>最後に11文字の形か確かめているので、変な文字列がIDとして通ってしまうことを防げます。最終アプリでは、null が返ったら「YouTube の URL を入れてください」と表示しましょう。</p>`
    },
    {
      id: 'ch04-ex02',
      title: '2つの時刻の差を秒で求める',
      prompt: `<p>ISO形式の時刻の文字列を2つ受け取って、<b>b − a</b> を秒で返す関数 <code>diffSeconds(a, b)</code> を作ってください。</p>
<ul>
<li><code>diffSeconds('2026-05-01T12:00:00Z', '2026-05-01T12:00:30Z')</code> → <code>30</code></li>
<li>b のほうが早ければマイナスになる</li>
<li><code>+09:00</code> 付きの時刻も正しく計算する</li>
</ul>`,
      starter: `function diffSeconds(a, b) {\n  \n}\n\nconsole.log(diffSeconds('2026-05-01T12:00:00Z', '2026-05-01T12:00:30Z'));\n`,
      tests: [
        { name: '30秒の差', code: `expectEqual(diffSeconds('2026-05-01T12:00:00Z', '2026-05-01T12:00:30Z'), 30)` },
        { name: 'マイナスになる', code: `expectEqual(diffSeconds('2026-05-01T12:00:30Z', '2026-05-01T12:00:00Z'), -30)` },
        { name: '日付をまたぐ', code: `expectEqual(diffSeconds('2026-05-01T23:59:50Z', '2026-05-02T00:00:10Z'), 20)` },
        { name: '+09:00 付き', code: `expectEqual(diffSeconds('2026-05-01T12:00:05Z', '2026-05-01T21:00:17+09:00'), 12)` },
        { name: 'ミリ秒付き', code: `expectEqual(diffSeconds('2026-05-01T12:00:00.000Z', '2026-05-01T12:00:01.500Z'), 1.5)` }
      ],
      hints: ['<p>文字列のままでは引き算できません。Date にしてから、ミリ秒の数にします。</p>', '<p><code>new Date(a).getTime()</code> でミリ秒。差を 1000 で割ると秒です。</p>', '<pre><code>return (new Date(b).getTime() - …) / 1000;</code></pre>'],
      solution: `function diffSeconds(a, b) {\n  return (new Date(b).getTime() - new Date(a).getTime()) / 1000;\n}`,
      explain: `<p>Date 同士は <code>b - a</code> と直接引き算しても数になりますが、<code>getTime()</code> を書いておくほうが「ミリ秒で計算している」ことがはっきりして読みやすくなります。</p>`
    },
    {
      id: 'ch04-ex03',
      title: '一番早い配信からのずれを計算する',
      prompt: `<p>動画の配列を受け取って、各動画に <code>offset</code>(一番早く始まった配信から何秒遅れて始まったか)を付けた<b>新しい配列</b>を返す関数 <code>calcOffsets(videos)</code> を作ってください。</p>
<pre><code>calcOffsets([
  { id: 'A', startTime: '2026-05-01T12:00:05Z' },
  { id: 'B', startTime: '2026-05-01T11:59:53Z' }
])
// → [
//   { id: 'A', startTime: '2026-05-01T12:00:05Z', offset: 12 },
//   { id: 'B', startTime: '2026-05-01T11:59:53Z', offset: 0 }
// ]</code></pre>
<ul><li>順番は元のまま</li><li>元の配列とオブジェクトは変更しない</li><li>空の配列なら空の配列を返す</li></ul>`,
      starter: `function calcOffsets(videos) {\n  \n}\n\nconsole.log(calcOffsets([\n  { id: 'A', startTime: '2026-05-01T12:00:05Z' },\n  { id: 'B', startTime: '2026-05-01T11:59:53Z' },\n  { id: 'C', startTime: '2026-05-01T12:00:46Z' }\n]));\n`,
      tests: [
        { name: '3本のずれ', code: `const r = calcOffsets([{ id: 'A', startTime: '2026-05-01T12:00:05Z' }, { id: 'B', startTime: '2026-05-01T11:59:53Z' }, { id: 'C', startTime: '2026-05-01T12:00:46Z' }]); expectEqual(r.map((v) => [v.id, v.offset]), [['A', 12], ['B', 0], ['C', 53]])` },
        { name: '他のプロパティも残る', code: `const r = calcOffsets([{ id: 'A', startTime: '2026-05-01T12:00:00Z', title: 't' }]); expectEqual(r, [{ id: 'A', startTime: '2026-05-01T12:00:00Z', title: 't', offset: 0 }])` },
        { name: '元のオブジェクトを変えない', code: `const v = { id: 'A', startTime: '2026-05-01T12:00:00Z' }; calcOffsets([v]); expectEqual(v, { id: 'A', startTime: '2026-05-01T12:00:00Z' }, '元のオブジェクト')` },
        { name: '空なら空', code: `expectEqual(calcOffsets([]), [])` }
      ],
      hints: ['<p>2段階です。①全部の開始時刻をミリ秒にして、一番小さいもの(earliest)を求める ②map で、各動画に offset を付けた新しいオブジェクトを作る。</p>', '<p>最小は <code>Math.min(...配列)</code>。元を変えずにプロパティを足すには <code>{ ...v, offset: 数 }</code>。</p>', '<pre><code>const times = videos.map((v) => new Date(v.startTime).getTime());\nconst earliest = Math.min(...times);\nreturn videos.map((v) => ({ ...v, offset: … }));</code></pre>'],
      solution: `function calcOffsets(videos) {\n  if (videos.length === 0) return [];\n  const times = videos.map((v) => new Date(v.startTime).getTime());\n  const earliest = Math.min(...times);\n  return videos.map((v) => ({\n    ...v,\n    offset: (new Date(v.startTime).getTime() - earliest) / 1000\n  }));\n}`,
      explain: `<p>アロー関数でオブジェクトを返すときは <code>(v) => ({ … })</code> のように<b>( ) で囲みます</b>。囲まないと { } が関数の中身の波カッコだと解釈されてしまいます。</p><p><code>Math.min()</code> に空の配列を展開すると <code>Infinity</code> になるので、最初に空の場合を外しています(この問題では外さなくても空配列が返りますが、安全のため)。</p>`
    },
    {
      id: 'ch04-ex04',
      title: '基準の位置から各動画の再生位置を出す',
      prompt: `<p>基準の動画(offset が 0 の動画)の再生位置 <code>basePosition</code>(秒)と、offset の配列を受け取って、各動画を何秒の位置にすればよいかの配列を返す関数 <code>syncPositions(basePosition, offsets)</code> を作ってください。</p>
<ul>
<li>位置 = basePosition − offset</li>
<li>マイナスになるときは 0 にする</li>
</ul>
<p>例:<code>syncPositions(100, [0, 12, 53])</code> → <code>[100, 88, 47]</code></p>`,
      starter: `function syncPositions(basePosition, offsets) {\n  \n}\n\nconsole.log(syncPositions(100, [0, 12, 53]));\n`,
      tests: [
        { name: '100秒のとき', code: `expectEqual(syncPositions(100, [0, 12, 53]), [100, 88, 47])` },
        { name: 'マイナスは 0', code: `expectEqual(syncPositions(30, [0, 12, 53]), [30, 18, 0])` },
        { name: '小数もそのまま', code: `expectEqual(syncPositions(10.5, [0, 0.5]), [10.5, 10])` },
        { name: '空', code: `expectEqual(syncPositions(10, []), [])` }
      ],
      hints: ['<p>offsets を1つずつ変換した配列を返す = map です。</p>', '<p>2つのうち大きいほうは <code>Math.max(a, b)</code>。<code>Math.max(0, 計算結果)</code> でマイナスを 0 にできます。</p>'],
      solution: `function syncPositions(basePosition, offsets) {\n  return offsets.map((offset) => Math.max(0, basePosition - offset));\n}`,
      explain: `<p>最終アプリでは「基準の動画の <code>getCurrentTime()</code>」を basePosition にして、それぞれのプレイヤーを <code>seekTo(位置)</code> で動かします(第6章)。</p><p>基準を「一番早い配信」にしているので offset はいつも 0 以上です。もし基準を別の動画にすると offset がマイナスになることもありますが、式は同じで動きます。</p>`
    },
    {
      id: 'ch04-ex05',
      title: '日本時間で表示する',
      prompt: `<p>ISO形式の時刻を受け取って、<b>日本時間</b>の <code>"2026/05/01 21:00:05"</code> の形の文字列を返す関数 <code>formatJst(iso)</code> を作ってください。</p>
<p>見ている人のPCのタイムゾーンに関係なく、いつも日本時間になるようにします。</p>`,
      starter: `function formatJst(iso) {\n  \n}\n\nconsole.log(formatJst('2026-05-01T12:00:05Z'));\n`,
      tests: [
        { name: 'UTC 12:00:05 → 21:00:05', code: `expectEqual(formatJst('2026-05-01T12:00:05Z'), '2026/05/01 21:00:05')` },
        { name: '日付が変わる', code: `expectEqual(formatJst('2026-12-31T15:30:00Z'), '2027/01/01 00:30:00')` },
        { name: '+09:00 付きでも同じ', code: `expectEqual(formatJst('2026-05-01T21:00:05+09:00'), '2026/05/01 21:00:05')` }
      ],
      hints: [
        '<p>方法は2つあります。A:ミリ秒に9時間分を足してから <code>toISOString()</code> で文字列にして、形を整える。B:<code>toLocaleString(\'ja-JP\', { timeZone: \'Asia/Tokyo\', … })</code> を使う。A のほうが、どのブラウザでも同じ結果になります。</p>',
        '<p>9時間は <code>9 * 60 * 60 * 1000</code> ミリ秒。<code>new Date(ミリ秒).toISOString()</code> は <code>"2026-05-01T21:00:05.000Z"</code> の形なので、<code>slice</code> で日付と時刻を取り出し、<code>-</code> を <code>/</code> に置きかえます。</p>',
        '<pre><code>const s = new Date(new Date(iso).getTime() + 9 * 60 * 60 * 1000).toISOString();\n// s = "2026-05-01T21:00:05.000Z"\nreturn s.slice(0, 10).replaceAll(\'-\', \'/\') + \' \' + s.slice(11, 19);</code></pre>'
      ],
      solution: `const JST_OFFSET_MS = 9 * 60 * 60 * 1000;\n\nfunction formatJst(iso) {\n  const s = new Date(new Date(iso).getTime() + JST_OFFSET_MS).toISOString();\n  return s.slice(0, 10).replaceAll('-', '/') + ' ' + s.slice(11, 19);\n}`,
      explain: `<p>toISOString() はいつも UTC で文字列にします。そこで「先に9時間進めてから UTC として表示する」と、日本時間の数字が出てきます。日本には夏時間がないので、この方法で正しく計算できます。</p>`
    }
  ],
  connection: `<p>この章が、最終アプリの<b>心臓部</b>です。</p>
<ol>
<li>URL入力欄の文字 → <code>extractVideoId</code> で動画IDにする</li>
<li>GAS から受け取った <code>actualStartTime</code>(第5章・第7章)→ <code>calcOffsets</code> で各動画のずれを求める</li>
<li>一括シークのとき → 基準の動画の再生位置から <code>syncPositions</code> で各動画の位置を決める</li>
<li>開始時刻を画面に出すとき → <code>formatJst</code></li>
</ol>
<p>±1秒の微調整ボタンは、この offset に +1 や −1 するだけで作れます(第6章)。</p>`
});
