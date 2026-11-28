// 第0章 環境を整える
window.CHAPTERS.push({
  id: 'ch00',
  title: '環境を整える',
  goal: '自分のPCでHTMLを書いて確認し、GitHub Pagesに自分の手で公開できる',
  parts: ['host'],
  toc: ['全体の地図', 'VS Code と Live Server', 'Chrome の開発者ツール', 'Git と GitHub', 'GitHub Pages で公開', '最終アプリ用の場所を作る'],
  sections: [
    { type: 'text', html: `
<h2>全体の地図</h2>
<p>これから使う道具は5つです。GASのときは「スクリプトエディタ」の中で書いて、保存して、デプロイしていました。これからは、その役割を次のように分担します。</p>
<table>
<tr><th>道具</th><th>役割</th><th>GASでいうと</th></tr>
<tr><td>VS Code</td><td>コードを書くエディタ</td><td>スクリプトエディタ</td></tr>
<tr><td>Live Server(VS Codeの拡張機能)</td><td>書いたHTMLを自分のPCでブラウザ表示する</td><td>「テストデプロイ」で開く画面</td></tr>
<tr><td>Chrome の開発者ツール</td><td>エラーや console.log を見る</td><td>実行ログ(Logger.log)</td></tr>
<tr><td>Git</td><td>変更の記録(セーブポイント)を作る</td><td>「版」の管理</td></tr>
<tr><td>GitHub / GitHub Pages</td><td>コードを置く場所 / それを公開するサーバー</td><td>「デプロイ」してURLを発行する</td></tr>
</table>
<p class="note">この章は、学習アプリの中ではなく<b>自分のPC</b>で進めます。各練習問題は「できたらチェック」する形です。</p>

<h2>VS Code と Live Server</h2>
<ol>
<li><a href="https://code.visualstudio.com/" target="_blank" rel="noopener">code.visualstudio.com</a> から Windows 版をダウンロードしてインストールします。途中の「PATHへの追加」と「エクスプローラーのコンテキストメニューに[Code で開く]アクションを追加する」にはチェックを入れておくと便利です。</li>
<li>VS Code を開き、左の四角いアイコン(拡張機能)で <code>Japanese Language Pack</code> を検索してインストール → 再起動で日本語になります。</li>
<li>同じく拡張機能で <code>Live Server</code>(作者 Ritwick Dey)をインストールします。</li>
<li>ドキュメントフォルダなどに <code>js-practice</code> というフォルダを作り、VS Code の「ファイル → フォルダーを開く」で開きます。</li>
<li>左のエクスプローラーで新しいファイル <code>index.html</code> を作り、<kbd>!</kbd> と打って <kbd>Tab</kbd> を押すと、HTMLのひな形が一瞬で入ります(Emmet という機能)。</li>
<li><code>&lt;body&gt;</code> の中に <code>&lt;h1&gt;Hello&lt;/h1&gt;</code> と書いて保存(<kbd>Ctrl</kbd>+<kbd>S</kbd>)。</li>
<li>右下の「Go Live」を押すと、ブラウザで <code>http://127.0.0.1:5500/index.html</code> が開きます。ファイルを保存するたびに自動で再読み込みされます。</li>
</ol>
<p class="warn">HTMLファイルをダブルクリックして開く(<code>file://</code> で始まるURL)と、第5章の fetch や第6章の YouTube が動きません。必ず Live Server で開く習慣をつけましょう。</p>
` },
    { type: 'example', title: 'ひな形(! + Tab で入るもの)', runnable: false, lang: 'html', code: `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>練習</title>
</head>
<body>
  <h1>Hello</h1>
  <script src="main.js"></script>
</body>
</html>` , note: `<p><code>lang="en"</code> になっていたら <code>ja</code> に直しましょう。JavaScript は <code>main.js</code> という別ファイルに書き、<code>&lt;/body&gt;</code> の直前で読み込むのが基本です(HTMLが読み終わってから動くので、要素を探すときに困らない)。</p>` },
    { type: 'text', html: `
<h2>Chrome の開発者ツール</h2>
<p>ブラウザで <kbd>F12</kbd>(または右クリック →「検証」)を押すと開発者ツールが開きます。まず使うのは <b>Console</b> タブだけで十分です。</p>
<ul>
<li><code>console.log(値)</code> で出した内容がここに表示されます。</li>
<li>エラーは赤字で表示され、右端の <code>main.js:12</code> のような部分を押すと、その行に飛べます。</li>
<li>Console に直接 <code>1 + 2</code> と打って Enter を押すと、その場で計算結果が出ます。ちょっと試すのに便利です。</li>
</ul>
<p class="gas"><code>Logger.log()</code> はGASの「実行ログ」に出ましたが、ブラウザでは <code>console.log()</code> を使い、開発者ツールの Console で見ます。GASでも <code>console.log()</code> は使えるので、こちらに慣れておくとどちらでも使えます。</p>
<p>この学習アプリでは、「実行」を押すと右側の出力欄に console.log の内容が出ます。開発者ツールと同じ役割です。</p>
` },
    { type: 'example', title: 'console.log を使ってみる', code: `console.log('Hello');
console.log(1 + 2);
console.log('配信は', 4, '窓まで');` },
    { type: 'text', html: `
<h2>Git と GitHub</h2>
<p><b>Git</b> は「ファイルの変更の記録(セーブポイント)」を作る道具です。<b>GitHub</b> はその記録ごとコードを置いておけるWebサービスです。</p>
<p>覚える言葉は3つだけです。</p>
<table>
<tr><th>言葉</th><th>意味</th><th>VS Code での操作</th></tr>
<tr><td>コミット</td><td>今の状態にメッセージをつけてセーブポイントを作る</td><td>ソース管理パネルでメッセージを書いて「コミット」</td></tr>
<tr><td>プッシュ</td><td>PCのセーブポイントを GitHub に送る</td><td>「変更の同期」または「Branch の発行」</td></tr>
<tr><td>リポジトリ</td><td>プロジェクト1つ分の保管場所(フォルダ+記録)</td><td>「リポジトリを初期化する」</td></tr>
</table>
<h3>準備(最初の1回だけ)</h3>
<ol>
<li><a href="https://github.com/" target="_blank" rel="noopener">github.com</a> でアカウントを作ります(すでにあればそれを使います)。</li>
<li><a href="https://git-scm.com/download/win" target="_blank" rel="noopener">git-scm.com</a> から Git for Windows をインストールします。設定はすべて初期値のままで大丈夫です。</li>
<li>VS Code を再起動し、メニューの「ターミナル → 新しいターミナル」で次の2行を実行して、自分の名前とメールを登録します(コミットに記録される名前です。GitHubで表示してよい名前にします)。</li>
</ol>
` },
    { type: 'example', title: 'ターミナルで1回だけ実行する', runnable: false, lang: 'bash', code: `git config --global user.name "あなたの名前"
git config --global user.email "GitHubに登録したメールアドレス"`, note: `<p>メールアドレスを公開したくない場合は、GitHub の Settings → Emails にある <code>…@users.noreply.github.com</code> の形のアドレスを使えます。</p>` },
    { type: 'text', html: `
<h3>VS Code のボタンでコミットとプッシュ</h3>
<ol>
<li>左の枝分かれしたアイコン(ソース管理)を開き、「リポジトリを初期化する」を押します。</li>
<li>変更されたファイルの一覧が出ます。上のメッセージ欄に「最初のページ」などと書いて「コミット」を押します(「ステージされている変更がありません…すべてステージしますか」と聞かれたら「はい」)。</li>
<li>「Branch の発行」を押すと、GitHub へのサインインを求められます。ブラウザでサインインして許可します。</li>
<li>「public repository」を選ぶと、GitHub にリポジトリが作られて、コードが送られます。</li>
<li>以後は、ファイルを変えるたびに「メッセージを書いてコミット → 変更の同期」の2ステップです。</li>
</ol>
<p class="note">ボタンの裏では、次のコマンドが実行されています。今は覚えなくて大丈夫ですが、ネットで調べたときに出てくるので、対応だけ知っておきましょう。</p>
<table>
<tr><th>ボタン</th><th>コマンド</th></tr>
<tr><td>リポジトリを初期化する</td><td><code>git init</code></td></tr>
<tr><td>変更をステージ(+ボタン)</td><td><code>git add .</code></td></tr>
<tr><td>コミット</td><td><code>git commit -m "メッセージ"</code></td></tr>
<tr><td>Branch の発行 / 変更の同期</td><td><code>git push</code>(同期は <code>git pull</code> もする)</td></tr>
</table>

<h2>GitHub Pages で公開</h2>
<ol>
<li>GitHub でリポジトリのページを開き、上のタブの <b>Settings</b> → 左の <b>Pages</b> を開きます。</li>
<li>「Build and deployment」の Source を <b>Deploy from a branch</b>、Branch を <b>main</b> / <b>(root)</b> にして Save。</li>
<li>1〜2分待つと、<code>https://ユーザー名.github.io/リポジトリ名/</code> で公開されます(同じ画面の上に表示されます)。</li>
<li>以後は、プッシュするたびに自動で更新されます(反映まで1分ほどかかります)。</li>
</ol>
<p class="warn">GitHub Pages は誰でも見られる公開ページです。APIキーやパスワードは絶対にコードに書かないでください。第7章で、YouTube の API キーを GAS 側に置く理由がこれです。</p>

<h2>最終アプリ用の場所を作る</h2>
<p>最後に、第8章で同時再生アプリを組み立てる場所を先に作っておきます。名前は <code>sync-player</code> にしましょう。中身は <code>index.html</code>・<code>style.css</code>・<code>main.js</code> の3ファイルから始めます。</p>
` },
    { type: 'example', title: '最終アプリのフォルダ構成(最初の形)', runnable: false, lang: 'text', code: `sync-player/
├─ index.html   … 画面の骨組み
├─ style.css    … 見た目(第3章で CSS Grid を書く)
└─ main.js      … 動き(第2章以降で少しずつ書く)` }
  ],
  exercises: [
    {
      id: 'ch00-ex01',
      title: 'この学習アプリで Hello と出す',
      prompt: `<p>右のエディタに、<code>console.log</code> を使って <code>Hello</code> と表示するコードを書き、「実行」で出力を確かめてから「答え合わせ」を押してください。</p>
<p>文字列は <code>'Hello'</code> のように <code>'</code>(シングルクォート)か <code>"</code>(ダブルクォート)で囲みます。</p>`,
      starter: `// ここに console.log を書きます\n`,
      tests: [{ name: 'Hello と表示している', code: `expectTrue(__logs.indexOf('Hello') >= 0, '「Hello」が表示されていません(大文字・小文字も同じにしましょう)。表示された内容: ' + JSON.stringify(__logs))` }],
      hints: ['<p>表示するには <code>console.log( )</code> の ( ) の中に、表示したいものを入れます。</p>', '<p>文字は引用符で囲んで「文字列」にします。<code>\'Hello\'</code></p>', '<pre><code>console.log(…);</code></pre><p>… のところに文字列を入れましょう。</p>'],
      solution: `console.log('Hello');`,
      explain: `<p><code>console.log</code> は、これから毎日使う「確認の道具」です。値がどうなっているかわからないときは、まず console.log で出してみる、が基本です。</p>`
    },
    {
      id: 'ch00-ex02',
      title: 'VS Code と Live Server でページを表示する',
      noEditor: true,
      mode: 'manual',
      prompt: `<p>解説の「VS Code と Live Server」の手順で、自分のPCに <code>js-practice/index.html</code> を作り、Live Server で表示してください。</p>
<p>さらに <code>main.js</code> を作って <code>console.log('つながった');</code> と書き、index.html から読み込んで、開発者ツールの Console に表示されるところまで確認しましょう。</p>`,
      checklist: ['VS Code を日本語で使える', 'Live Server の「Go Live」でブラウザに Hello が表示された', 'index.html を保存すると、ブラウザが自動で更新される', 'main.js の console.log が開発者ツールの Console に出た'],
      hints: ['<p>Go Live のボタンが見当たらないときは、VS Code の右下(ステータスバー)を見ます。拡張機能を入れた直後は VS Code の再起動が必要なこともあります。</p>', '<p>main.js は index.html と同じフォルダに置き、<code>&lt;script src="main.js"&gt;&lt;/script&gt;</code> を <code>&lt;/body&gt;</code> の直前に書きます。</p>'],
      solution: '', explain: `<p>Console に何も出ないときは、①ファイル名のまちがい(main.js と Main.js など) ②script タグの書き忘れ ③保存し忘れ(タブに●が付いている)を確認しましょう。Console に赤字で <code>404 (Not Found)</code> と出ていれば、ファイルの場所か名前がちがいます。</p>`
    },
    {
      id: 'ch00-ex03',
      title: '開発者ツールでエラーを読む',
      noEditor: true,
      mode: 'manual',
      prompt: `<p>わざとエラーを起こして、エラーの読み方に慣れておきます。</p>
<ol><li>main.js に <code>consle.log('typo');</code>(o が抜けている)と書いて保存します。</li>
<li>開発者ツールの Console に赤字で <code>Uncaught ReferenceError: consle is not defined</code> と出ることを確認します。</li>
<li>右端の <code>main.js:1</code> を押して、エラーの行に飛べることを確認します。</li>
<li>正しく直して、エラーが消えることを確認します。</li></ol>`,
      checklist: ['赤字のエラーが Console に出た', 'エラーの右端のリンクから、その行に飛べた', '直したらエラーが消えた'],
      hints: ['<p><code>is not defined</code> は「その名前のものが見つからない」という意味です。ほとんどがスペルのまちがいです。</p>'],
      solution: '', explain: `<p>よく見るエラーの意味はこの学習アプリでも日本語で説明します。英語のエラー文も、<code>is not defined</code>(見つからない)、<code>is not a function</code>(関数ではない)、<code>Cannot read properties of null</code>(null の中身を読もうとした)の3つを覚えておくと、大半に対応できます。</p>`
    },
    {
      id: 'ch00-ex04',
      title: 'GitHub Pages で公開する',
      noEditor: true,
      mode: 'manual',
      prompt: `<p>解説の「Git と GitHub」「GitHub Pages で公開」の手順で、<code>js-practice</code> を GitHub に送り、GitHub Pages で公開してください。</p>
<p>公開できたら、iPhone の Safari でも <code>https://ユーザー名.github.io/js-practice/</code> を開いて Hello が見えることを確かめましょう。</p>`,
      checklist: ['git config で名前とメールを登録した', 'VS Code のソース管理パネルでコミットできた', '「Branch の発行」で GitHub にリポジトリができた', 'Settings → Pages で公開設定をした', 'iPhone で公開URLを開けた', 'index.html を少し変えて、コミット → 同期 → 公開ページに反映されるのを確認した'],
      hints: ['<p>「Branch の発行」ボタンがないときは、まだコミットしていないか、Git がインストールされていない可能性があります。VS Code を再起動してみましょう。</p>', '<p>公開URLを開いて 404 になるときは、①1〜2分待つ ②Pages の設定が main / (root) になっているか ③index.html がリポジトリの一番上の階層にあるか、を確認します。</p>'],
      solution: '', explain: `<p>これで「書く → 確認 → 記録 → 公開」の流れが一通りできました。以前AIにやってもらった部分を、自分の手でできるようになっています。</p>`
    },
    {
      id: 'ch00-ex05',
      title: '最終アプリ用のリポジトリを作る',
      noEditor: true,
      mode: 'manual',
      prompt: `<p><code>sync-player</code> というフォルダを作り、<code>index.html</code>・<code>style.css</code>・<code>main.js</code> の3つの空ファイルを置いて、GitHub に発行しておきましょう。</p>
<p>index.html には、ひな形と <code>&lt;h1&gt;同時再生&lt;/h1&gt;</code>、style.css と main.js の読み込みだけ書いておきます。中身は章が進むごとに増やしていきます。</p>`,
      checklist: ['sync-player フォルダに3つのファイルがある', 'index.html から style.css と main.js を読み込んでいる', 'GitHub に sync-player リポジトリができた'],
      hints: ['<p>CSS の読み込みは <code>&lt;head&gt;</code> の中に <code>&lt;link rel="stylesheet" href="style.css"&gt;</code> と書きます。</p>'],
      solution: '', explain: `<p>Pages の公開設定は、第8章で完成に近づいてからで大丈夫です。</p>`
    }
  ],
  connection: `<p>最終アプリは、この章で作った <code>sync-player</code> リポジトリに置き、GitHub Pages で公開します。URL を友達に送れば、PCやスマホのブラウザからすぐ使えます。</p>
<p>また、YouTube のプレイヤー(第6章)と fetch(第5章)は <code>file://</code> では動かないため、Live Server で確認する習慣がここで役に立ちます。</p>`
});
