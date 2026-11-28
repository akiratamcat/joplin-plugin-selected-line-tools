# Joplin コミュニティフォーラムへの紹介の投稿（案）

> 作成日：2026-11-30
> 投稿先：Joplin Forum（https://discourse.joplinapp.org/）の「Plugins」カテゴリ
> 方針：シンプルに。外部リンクは GitHub リポジトリだけ。英語 / 日本語の併記（英語の後に日本語）

## タイトル

```text
Selected Line Tools: sort, remove duplicates, trim, join and wrap the selected lines
```

## 本文

```markdown
Hello everyone,

I have published **Selected Line Tools**, a plugin that works on the selected lines in the Markdown editor.

**Commands**

- Sort selected lines (ascending / descending)
- Remove adjacent duplicate lines
- Remove leading / trailing whitespace
- Join selected lines
- Wrap selected lines at the set width

You can run them from **Edit > Selected Line Tools** or the command palette, and add the ones you like to the editor's right-click menu in the settings. Each command can be undone in one step.

Lines in any language, including mixed languages, are handled with the same rules. Wrapping can count full-width characters as 2.

Requires Joplin 3.7 or later (desktop). Install it by searching for "Selected Line Tools" on the plugin screen.

GitHub: https://github.com/akiratamcat/joplin-plugin-selected-line-tools

Feedback and bug reports are welcome. Thank you!

---

**Selected Line Tools** を公開しました。Markdown エディタで選択した行を処理するプラグインです。

**機能**

- 選択行のソート（昇順・降順）
- 連続した重複行の削除
- 行頭・行末の空白文字の削除
- 選択行の連結
- 選択行の指定位置での改行

「編集」→「Selected Line Tools」やコマンドパレットから実行でき、設定で好きな機能を右クリックメニューに追加できます。どの機能も 1 回の「元に戻す」で戻せます。

英語とそれ以外の言語が混ざった行も、同じ規則で処理します。改行では、全角の文字を 2 と数えることもできます。

Joplin 3.7 以降のデスクトップ版で動きます。プラグインの画面で「Selected Line Tools」を検索してインストールしてください。

ご意見や不具合の報告をお待ちしています。
```

## 投稿するときのメモ

- スクリーンショットを 1 枚添えると、機能が伝わりやすい。候補は `docs/images/main-window-light-theme-english.png`（編集メニューと右クリックメニュー）。フォーラムの投稿画面に画像を直接アップロードする（外部リンクにはならない）。
- 日本語の部分には GitHub のリンクを重ねて載せていない（英語の部分に 1 回だけ）。
