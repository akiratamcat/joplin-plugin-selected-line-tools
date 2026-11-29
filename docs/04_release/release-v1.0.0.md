# 公開の準備（1.0.0）

> 作成日：2026-11-29
> 状態：完了（2026-11-29 に公開。2026-11-30 に Joplin のプラグイン画面で検索できることと、joplin/plugins のプラグイン一覧への掲載を確認した）
> 参考：joplin-plugin-note-history-diff の公開物（紹介文、リリースノート、README の構成）

紹介文、紹介の短文、リリースノートは、joplin-plugin-note-history-diff と同じく **英語 / 日本語の併記** にする。短文は「英語 / 日本語」の 1 行、長文は英語の後に日本語を続ける。

## 1. 紹介文と紹介の短文

| 置き場所 | 文面 | 状態 |
| --- | --- | --- |
| `src/manifest.json` の `description`（Joplin の公式プラグインリポジトリとプラグイン画面に出る） | Sort, remove adjacent duplicates, trim, join and wrap the selected lines in the Markdown editor. / Markdown エディタで選択した行の並べ替え、連続した重複行と空白の削除、連結、指定位置での改行を行います。 | 反映済み |
| `package.json` の `description`（npm に出る） | Sort, remove adjacent duplicates, trim, join and wrap the selected lines in the Joplin Markdown editor. / Joplin の Markdown エディタで選択した行の並べ替え、連続した重複行と空白の削除、連結、指定位置での改行を行います。 | 反映済み |
| GitHub リポジトリの About の説明 | `package.json` の `description` と同じ文面 | 設定済み（2026-11-29） |
| GitHub リポジトリの Topics | `joplin`、`joplin-plugin`、`sort`、`uniq`、`trim`、`join`、`wrap`、`fold`、`text-processing` | 設定済み（2026-11-29） |
| README.md / README.ja.md の冒頭 | 英語：Sort, remove adjacent duplicates, trim, join and wrap the selected lines in the Joplin Markdown editor. 日本語：Joplin の Markdown エディタで、選択した行の並べ替え、連続した重複行と空白の削除、連結、指定位置での改行を行うプラグインです。 | 反映済み（README.md は英語の後に日本語。日本語部分は README.ja.md から生成） |

`src/manifest.json` には、ほかに次の項目を設定した。

| 項目 | 値 |
| --- | --- |
| `keywords` | `sort`、`uniq`、`trim`、`join`、`wrap`、`fold`、`lines`、`whitespace` |
| `categories` | `editor` |
| `platforms` | `desktop` |
| `screenshots` | 3 枚（3 章） |

## 2. リリースノートの下書き（GitHub Releases に貼る）

タイトル：`Selected Line Tools 1.0.0`　タグ：`v1.0.0`　添付：`publish/io.github.akiratamcat.selected-line-tools.jpl`

```markdown
First release. / 最初の公開版です。

## Added

- Commands for the selected lines in the Markdown editor: **Sort selected lines (ascending)**, **Sort selected lines (descending)**, **Remove adjacent duplicate lines**, **Remove leading whitespace**, **Remove trailing whitespace**, **Join selected lines** and **Wrap selected lines at the set width**. Every line that is even partly selected is processed.
- The commands are in **Edit > Selected Line Tools** and in the command palette. Commands turned on in the settings are also listed directly in the editor's right-click menu (none by default). They are disabled outside the Markdown editor.
- Each command is one undo step. The note is not modified when nothing would change.
- Sorting uses the language-independent Unicode collation (or code point order), with options to ignore case and to compare digit sequences as numbers.
- Joining puts one space (default), nothing or one vertical bar between the lines.
- Wrapping breaks long lines at the set width (default 80), counted in half-width equivalents (full-width characters count as 2) or in Unicode characters, either exactly at the width or after the last whitespace within it. Characters, including emoji sequences, are never split.
- User interface in 11 languages, translated with gettext: English, Japanese, Chinese (Simplified and Traditional), Korean, German, French, Spanish, Italian, Portuguese (Brazil) and Russian.

## 追加

- Markdown エディタで選択した行に対するコマンド：「選択行を昇順にソート」「選択行を降順にソート」「連続した重複行を削除」「行頭の空白文字を削除」「行末の空白文字を削除」「選択行を連結」「選択行を指定位置で改行」。一部でも選択されている行を処理する。
- コマンドは「編集」→「Selected Line Tools」とコマンドパレットから実行できる。設定でオンにしたコマンドは、エディタの右クリックメニューにも直接並ぶ（初期状態では何も追加しない）。Markdown エディタ以外では無効になる。
- 1 回のコマンドは 1 回の「元に戻す」で戻せる。結果が変わらないときは、ノートを変更しない。
- ソートは、言語に依存しない Unicode 照合順（またはコードポイント順）で行う。大文字と小文字を区別しない設定と、数字の並びを数値として比べる設定がある。
- 連結では、行と行の間に半角スペース 1 個（初期値）、なし、バーティカルバー 1 個のどれかを入れる。
- 改行では、長い行を指定した長さ（初期値は 80）で改行する。長さは半角換算（全角の文字は 2）か Unicode 文字単位で数え、改行する位置は指定した長さの位置か、指定した長さまでの最後の空白の後ろを選べる。絵文字の組み合わせなどの 1 文字を途中で分けない。
- 11 言語の画面（gettext で翻訳）：英語、日本語、中国語（簡体字・繁体字）、韓国語、ドイツ語、フランス語、スペイン語、イタリア語、ポルトガル語（ブラジル）、ロシア語。
```

## 3. スクリーンショット

利用者が撮った 3 枚を `docs/images/` に置いた（2026-11-29）。joplin-plugin-note-history-diff と同じく、README の冒頭に 1 枚を載せ、ほかは折りたたみ（`<details>`）に入れた。`manifest.json` の `screenshots` にも 3 枚を登録した（`label` は英語）。

| ファイル | 内容 | 使う場所 |
| --- | --- | --- |
| `main-window-light-theme-english.png` | 「Edit」→「Selected Line Tools」の子メニューと、右クリックメニュー（英語の UI） | README.md の冒頭、README.ja.md の折りたたみ、`manifest.json` |
| `main-window-light-theme-japanese.png` | 同じ画面（日本語の UI） | README.ja.md の冒頭、README.md の折りたたみ、`manifest.json` |
| `settings-light-theme-english.png` | 設定画面（英語の UI） | README の折りたたみ（英語版と日本語版）、`manifest.json` |

- 画像に個人の情報（ノートブックの名前など）が写っていないことを確かめた。

## 4. 公開の手順

| # | 作業 | 実施者 | 状態 |
| --- | --- | --- | --- |
| 1 | スクリーンショットを撮り、`docs/images/` に置く（3 章） | 利用者 | 済（2026-11-29） |
| 2 | README と `manifest.json` にスクリーンショットを追加する | Claude | 済（2026-11-29） |
| 3 | `CHANGELOG.md` / `CHANGELOG.ja.md` の「Unreleased」を「[1.0.0] - 公開日」に変え、比較用のリンクを直す | Claude | 済（2026-11-29） |
| 4 | GitHub にリポジトリ `akiratamcat/joplin-plugin-selected-line-tools` を作る（公開。About の説明と Topics は 1 章） | 利用者 | 済（2026-11-29） |
| 5 | リモートを設定して `main` を push する | Claude（指示があれば） | 済（2026-11-29） |
| 6 | リポジトリの設定で、非公開の脆弱性報告（Private vulnerability reporting）を有効にする（SECURITY.md の案内先） | 利用者 | 済（2026-11-29） |
| 7 | `npm run dist` で `.jpl` を作り直し、タグ `v1.0.0` を付けて push する | Claude（指示があれば） | 済（2026-11-29） |
| 8 | GitHub Releases に 2 章のリリースノートと `.jpl` を載せる | 利用者（または `gh` で Claude） | 済（2026-11-29） |
| 9 | npm に公開する（`npm publish`）。Joplin の公式プラグインリポジトリは、npm の `joplin-plugin` キーワードの付いたパッケージを自動で取り込む | 利用者（npm のアカウントが必要） | 済（2026-11-29） |
| 10 | Joplin のプラグイン画面で検索できることを確かめる | 利用者 | 済（2026-11-30） |
| 11 | joplin/plugins のプラグイン一覧（<https://github.com/joplin/plugins>）に載ったことを確かめる | 利用者 | 済（2026-11-30。英語 / 日本語の併記の説明、作者 akiratamcat で掲載） |

- 4〜10 は外部に公開する作業なので、それぞれ利用者の指示を受けてから行う。
- 公式プラグインリポジトリへの登録の方法（npm 経由で良いか）は、joplin-plugin-note-history-diff で行った方法に合わせる。違う場合は教えてもらう。
