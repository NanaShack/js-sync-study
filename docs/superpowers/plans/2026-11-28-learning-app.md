# JS同時再生ラボ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 同時再生アプリを自力で作るための、ブラウザで動く9章構成のJS学習アプリを作る。

**Architecture:** `index.html` 1枚のハッシュルーティングSPA。教材は `chapters/*.js` が `window.CHAPTERS` に登録する。学習者コードは毎回作り直す同一オリジンの `runner.html` iframeで実行し、postMessageで結果とテスト結果を返す。

**Tech Stack:** 素のHTML/CSS/JS、CodeMirror 5.65.16(cdnjs)、開発時のみ Node(node:test)と Playwright。

**Spec:** `docs/superpowers/specs/2026-11-28-learning-app-design.md`

## Global Constraints
- ビルド不要。GitHub Pagesでそのまま公開できること。外部ライブラリはCodeMirror 5.65.16(cdnjs)のみ。読み込み失敗時はtextareaで代用する
- 文言は日本語。初心者向け。GASとの比較を使う
- localStorageのキーは `jssync:v1`、形式は spec §10 のとおり
- 900px以上で2カラム、それ未満で1カラム。入力欄の文字は16px以上。ページ全体に横スクロールを出さない
- ループガードの上限は100000回、実行の時間切れは既定2000ms
- 判定は結果のみで行う。関数名や要素idは問題文で指定する
- 第8章に全体の完成コードは置かない

## Review Focus
- localStorageが例外を投げる環境(Safariのプライベートブラウズ)→ バナーを出してアプリは動き続ける(Task 1のテスト)
- 無限ループ `while(true){}` → 固まらず「ループが多すぎます」のエラーになり、コードは保存済み(Task 1・2のテスト)
- 壊れたJSONや別アプリのJSONの読み込み → エラー表示のみで、既存データは変わらない(Task 1のテスト)
- 構文エラーのあるコード → 出力欄に日本語説明つきのエラーが出て、テストは全部✕(Task 2のテスト)
- 非同期コードで一度もresolveしない → 時間切れ表示が出て、次の実行は正常にできる(Task 2のテスト)

---

### Task 1: storage.js と loopguard.js(純粋なロジック)

**Files:** Create `js/storage.js`, `js/loopguard.js`, `tests/storage.test.mjs`, `tests/loopguard.test.mjs`, `package.json`(devのみ、`"test": "node --test tests/"`)

**Interfaces:**
- Produces: `window.Storage2 = { load(), save(state), getCode(exId), setCode(exId, code), setProgress(exId, patch), exportJSON(): string, importJSON(text, mode:"overwrite"|"merge"): {ok, error?}, available: boolean }`。Node向けには `module.exports` も用意する(UMD風)
- Produces: `window.loopGuard(code: string, limit=100000): string`。`for` / `while` / `do` の本体の先頭に `if(++__lg>limit) throw new Error("LOOP_LIMIT")` を差し込む。本体が `{}` でない1文のループは `{ guard; 文 }` に包む。文字列・コメント・テンプレートの中は書き換えない(簡易トークナイザで判定)
- [ ] テストを書く:無限ループが例外になる、文字列中の "for(" はそのまま、ネストしたループ、1文ループ、通常のループの結果が変わらない。storage:localStorageが例外を投げても `available=false` で動く、壊れたJSONの読み込みは `{ok:false}` で状態を変えない、mergeでは `clearedAt` が新しいほうを残す
- [ ] `npm test` で失敗を確認 → 実装 → 成功を確認 → コミット

### Task 2: 実行環境(runner)

**Files:** Create `runner.html`, `js/runner-guest.js`, `js/runner-host.js`, `tests/e2e/runner.spec.mjs`(Playwrightスクリプト。`python3 -m http.server` で配信)

**Interfaces:**
- Produces: `RunnerHost.run({code, html, tests, mode, timeout, container}) : Promise<{logs:[{level,text}], error:null|{message, line, ja}], tests:[{name, pass, message}], timedOut:boolean}>`
- guest側のグローバル:`expectEqual(a, e)`(深い比較)、`expectTrue(c, msg)`、`expectClose(a, b, tol)`、`wait(ms)`、`clickAll(sel, n)`
- 流れ:hostがiframe(`runner.html`)を作る → guestから "ready" → hostが `run` を送る → guestはhtmlを入れて、loopGuardを通したコードを `<script>` で実行 → 各テストを `new AsyncFunction` で順に実行 → "done" を返す
- 構文エラーはscriptのonerrorで捕まえる。ユーザーコードの行番号は、ガードによるずれを補正する(ガードは同じ行に入れるので行はずれない)
- 日本語のエラー説明:`errorJa(message)` で約10パターン(not defined、is not a function、Cannot read properties of undefined/null、Unexpected token、Unexpected end of input、Assignment to constant、is not iterable、LOOP_LIMIT、Failed to fetch、JSON の Unexpected token)
- [ ] e2eテスト:console.logが取れる / 構文エラーで ja が付く / while(true) がLOOP_LIMITになる / resolveしないPromiseで timedOut になり、次の実行は成功する / DOMテスト(clickAll)が通る
- [ ] 実装 → テストが通る → コミット

### Task 3: アプリの画面(index.html, app.js, editor.js, style.css)

**Files:** Create `index.html`, `js/app.js`, `js/editor.js`, `css/style.css`, `chapters/_registry.js`(`window.CHAPTERS=[]`)

**Interfaces:**
- Consumes: Task 1・2
- ルート:`#/`、`#/ch/:n`、`#/ch/:n/ex/:m`、`#/review`、`#/settings`(書き出し・読み込み・文字サイズ)
- 練習問題の画面:問題文、エディタ、[実行][判定][最初に戻す]、出力欄、テスト結果、ヒント(段階ごとに開く)、模範解答(確認つき)、manual/youtubeモードではチェックリスト、dom/youtubeではプレビュー用iframeを表示
- 例題:`runnable` なら小さなエディタ+実行ボタン
- 章の最後に「最終アプリとのつながり」と、最終アプリの完成図(枠の図)。その章の部分を `data-part` でハイライトする(SVGまたはHTMLの図)
- 自動保存は入力停止から1秒後と実行時
- [ ] Playwright:ホーム→章→問題で入力→再読み込みしてコードが残る / 判定の◯で進み具合が増える / 390px幅で横スクロールがない(`scrollWidth <= innerWidth`)
- [ ] コミット

### Task 4: 教材の全問チェックページ

**Files:** Create `dev/check.html`, `tests/e2e/content.spec.mjs`
- 全練習問題について:solutionでテストが全部通る、starterでは1つ以上落ちる(js/domモードのみ)。結果を表で出す
- [ ] Playwrightでcheck.htmlを開き、失敗0件を確認する。教材を追加するたびに実行する

### Task 5〜9: 教材(spec §11 に沿う)
- Task 5: `chapters/ch00.js`, `ch01.js`
- Task 6: `ch02.js`, `ch03.js`
- Task 7: `ch04.js`, `ch05.js`, `data/videos.json`
- Task 8: `ch06.js`, `ch07.js`, `data/gas-response.json`, `gas/Code.gs.example`(第7章で示すコードの全文)
- Task 9: `ch08.js`
- 各章:解説セクション、例題2つ以上、練習問題4〜6問(第0章と第8章はmanual中心)、つながり
- 各Taskの終わりにTask 4のチェックを実行し、失敗0件でコミット

### Task 10: 仕上げ
- `README.md`(使い方、GitHub Pagesでの公開手順、ファイル構成)
- Playwrightで1280px幅と390px幅のスクリーンショットを撮って崩れを確認する
- 不要な開発用ファイル(`tests/`, `package.json`)は残してよい(学習者が見ても害はない)。zipにまとめて渡す
