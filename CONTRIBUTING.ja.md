# Selected Line Tools への協力

[English](CONTRIBUTING.md)

関心を持っていただき、ありがとうございます。不具合の報告、アイデア、翻訳、プルリクエストを歓迎します。

## はじめに

- 不具合や要望は、まず [Issue](https://github.com/akiratamcat/joplin-plugin-selected-line-tools/issues) を作ってください。日本語でも英語でもかまいません。
- セキュリティの問題は、公開の Issue に書かないでください。[SECURITY.ja.md](SECURITY.ja.md) を見てください。
- `docs/` の文書は日本語だけで書いています。索引は [docs/README.md](docs/README.md) です。
  - `docs/01_requirements/`：要件書、そのレビュー、検討事項と決定の記録
  - `docs/02_design/`：設計書
  - `docs/03_test/`：Joplin の中で確かめる手動テストのチェックリスト
  - `docs/research/`：Joplin のプラグイン API の調査

## ビルドとテスト

必要なもの：Node.js 18 以降と npm。

```sh
npm install
npm test        # README.md を確かめてから、単体テスト（Jest）を実行する
npm run dist    # プラグインのファイル（.jpl）を publish/ に作る
```

`publish/io.github.akiratamcat.selected-line-tools.jpl` を、Joplin のプラグインの画面の「ファイルからインストール」で入れます。ビルドの仕組みの詳細は [GENERATOR_DOC.md](GENERATOR_DOC.md) を見てください。

単体テストは、Joplin の API と CodeMirror を使わない部分を確かめます。Joplin の中での動き（メニュー、元に戻す、設定、表示言語）は、[docs/03_test/manual-test-checklist.md](docs/03_test/manual-test-checklist.md) に沿って手で確かめます。

## ソースの構成

| パス | 内容 |
| --- | --- |
| `src/core/` | 選択範囲から対象行を決める処理、比較、空白、文字の幅、連結と改行、行の処理（Joplin と CodeMirror のコードを含まない）。`eastAsianWide.ts` は Unicode のデータから生成したもの |
| `src/contentScripts/` | CodeMirror 6 のコンテンツスクリプト。処理を 1 回のトランザクションでエディタに反映する |
| `src/index.ts`、`src/commands.ts`、`src/settings.ts` | プラグインの入口、コマンドとメニュー、設定 |
| `src/i18n/` | gettext の翻訳（`index.ts`）、言語の決定（`locale.ts`）、まとめた翻訳 |
| `locales/` | 翻訳（`.po`）とひな形（`.pot`） |
| `tests/` | 単体テスト |
| `scripts/` | `readme.mjs`（README.md の日本語部分を作る）、`compile-po.js`（翻訳）、`generate-east-asian-width.js`（Unicode の `EastAsianWidth.txt` から `src/core/eastAsianWide.ts` を作る。Unicode の版を上げるときだけ使い、THIRD_PARTY_NOTICES も直す） |

## 英語と日本語の文書

利用者向けの文書は、同じ内容の英語版と日本語版を置いています：`README.md` / `README.ja.md`、`CHANGELOG.md` / `CHANGELOG.ja.md`、`CONTRIBUTING.md` / `CONTRIBUTING.ja.md`、`SECURITY.md` / `SECURITY.ja.md`、`THIRD_PARTY_NOTICES.md` / `THIRD_PARTY_NOTICES.ja.md`。

`README.md` の日本語部分は `README.ja.md` から作ります。`README.ja.md` を直してから `npm run readme` を実行してください。`README.md` が古いままだと `npm test` が失敗します。

## 翻訳

画面の文言は gettext で翻訳しています。英語の文言はソース（`src/index.ts` と `src/settings.ts` の `_('...')`、`src/commands.ts` のラベル）にあり、翻訳は `locales/<locale>.po` にあります。ビルドのときに `src/i18n/generated/catalogs.ts` にまとめます（このファイルはコミットしません）。

- `npm run i18n:compile`：翻訳をまとめます（`npm test` と `npm run dist` でも実行されます）。`locales/selected-line-tools.pot` にない項目が `.po` ファイルにあると失敗します。
- `npm test` は、ソースの文言がひな形にないとき、ひな形に使われていない項目があるとき、`.po` ファイルに訳の抜けがあるときにも失敗します。

翻訳を直したり足したりするときは、PO エディタかテキストエディタで `.po` ファイルを編集してください。訳のない文言は英語で表示されます。ソースの文言を変えたときは、`locales/selected-line-tools.pot` とすべての `.po` ファイルを直してください。言語を増やすときは、`src/i18n/locale.ts` の `SUPPORTED_LOCALES` に加えてから、ひな形を `locales/<locale>.po` に写してください。

## プルリクエスト

- 1 つのプルリクエストには 1 つの変更だけを入れ、何をなぜ変えるのかを書いてください。
- 作る前に `npm test` と `npm run dist` を実行してください。
- 利用者が気づく変更は、`CHANGELOG.md` と `CHANGELOG.ja.md` の両方の「Unreleased」に書いてください。
- プラグインは、選択した行だけを、エディタを通して、1 回の「元に戻す」で戻せる形で変えてください。ノートのほかの部分を変えたり、ネットワーク通信を行ったりしてはいけません。
