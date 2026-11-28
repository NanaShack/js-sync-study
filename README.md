# JS同時再生ラボ

YouTube のアーカイブ同時再生アプリを**自分の手で書けるようになる**ための、JavaScript 学習アプリです。
HTML / CSS / JavaScript だけで動き、GitHub Pages でそのまま公開できます。

## 中身

| 章 | 内容 | 最終アプリでの役割 |
|---|---|---|
| 第0章 | 環境を整える(VS Code・Live Server・DevTools・Git・GitHub Pages) | 公開の場所と手順 |
| 第1章 | JavaScript の基本 | 動画リストのデータ |
| 第2章 | DOM 操作とイベント | URL 入力と追加・削除 |
| 第3章 | CSS Grid | プレイヤー枠の並び |
| 第4章 | 文字列・日付・時刻の計算 | 開始時刻のずれの計算 |
| 第5章 | 非同期処理と JSON | データの受け取り |
| 第6章 | YouTube IFrame Player API | 一括操作と ±1 秒 |
| 第7章 | GAS の Web アプリで JSON を返す | GAS の Web アプリ |
| 第8章 | 総仕上げ | 全部を組み立てる |

各章は「解説 → 例題 → 練習問題 → 答え合わせ」の順に進みます。練習問題は自動判定(◯✕)か、チェックリストでの自己判定です。
ヒントは3段階で、模範解答はクリアするか、ヒントをすべて開くと見られます。

## 使い方

- **PC**:新しい章を学び、エディタでコードを書いて実行・答え合わせをします(Ctrl+Enter で実行)
- **iPhone**:「復習」ページで、自分のコードと模範解答を見返します
- 進み具合と書いたコードは、そのブラウザの中(localStorage)に保存されます。PC と iPhone で受け渡すには、「保存と設定」で書き出して、もう一方で読み込みます

## 公開のしかた(第0章の練習を兼ねています)

1. この zip を展開したフォルダを VS Code で開く
2. 左の「ソース管理」で「リポジトリを初期化する」→ メッセージを書いて「コミット」
3. 「Branch の発行」→ public repository を選ぶ
4. GitHub のリポジトリで Settings → Pages → Branch を `main` / `(root)` にして Save
5. 1〜2分後に `https://ユーザー名.github.io/リポジトリ名/` で開けます

自分の PC で試すときは、`index.html` をダブルクリックで開くのではなく、VS Code の Live Server で開いてください(`file://` では一部の機能が動きません)。

## ファイル構成

```
index.html            学習アプリの入口
runner.html           書いたコードを実行するページ(iframe で使う)
css/style.css         見た目
js/app.js             画面の切り替えと表示
js/storage.js         保存(localStorage)と書き出し・読み込み
js/editor.js          コードエディタ(CodeMirror 5。読み込めないときは textarea)
js/runner-host.js     runner.html とのやりとり、エラーの日本語説明
js/runner-guest.js    runner.html の中で動く部分(console の取得、判定)
js/loopguard.js       無限ループで固まらないようにする
chapters/ch00〜08.js  教材(解説・例題・練習問題・テスト・ヒント・模範解答)
data/*.json           第5章・第7章の練習用データ(GAS が返す形)
gas/Code.gs.example   第7章で作る GAS のコードの完成形
dev/check.html        開発用:全問の模範解答が正しく判定されるかを確かめるページ
tests/                開発用の自動テスト(学習アプリの動作には不要)
docs/                 設計書と実装計画
```

第2章を終えたら、`js/app.js` を読んでみるのもよい練習になります。

## 開発用のテスト(任意)

Node.js と Playwright がある環境で:

```bash
npm install
npm test          # 保存・無限ループ対策などの単体テスト
npm run e2e       # ブラウザでの動作テスト(一部はネット接続が必要)
```

教材を追加・変更したら、Live Server で `dev/check.html` を開くと、全問の模範解答が通るか・最初のコードでは通らないかを一覧で確認できます。
