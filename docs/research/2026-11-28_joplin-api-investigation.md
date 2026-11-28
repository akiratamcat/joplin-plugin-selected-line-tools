# Joplin プラグイン API の調査（RS-1〜RS-7）

> 実施日：2026-11-28
> 対象：設計書 11 章の調査事項 RS-1〜RS-7
> 調べたもの：
> - `generator-joplin` 3.7.2 が生成する API の型定義（`api/*.d.ts`）と webpack の設定
> - Joplin 本体のソース（GitHub `laurent22/joplin` の `dev` ブランチ、2026-11-28 時点）
> - Node.js 24.22.2（ICU 78.3）での `Intl.Collator` の動作
> - ローカルにインストールされている Joplin：3.7.24

## 1. 結果の一覧

| ID | 確かめること | 結果 | 確かさ |
| --- | --- | --- | --- |
| RS-1 | CRLF が保たれるか | Joplin の Markdown エディタは `lineSeparator` を指定していない。CodeMirror 6 の既定の動作により、エディタの中では改行はすべて LF として扱われる。**設計の変更は不要** | ソースで確認。実機は結合テストで確認する |
| RS-2 | 親メニュー、子メニュー、区切り線 | `joplin.views.menus.create()` は、組み込みのメニューの下に子メニューを作る。`MenuItemLocation.Edit` と `MenuItemLocation.EditorContextMenu` がある。**区切り線は使えない。右クリックメニューには親メニューを出せない**（2.2 の訂正を参照） | 型定義とソースで確認。どちらも実機で発生 |
| RS-3 | コマンドの有効条件 | `markdownEditorPaneVisible`、`oneNoteSelected`、`noteIsReadOnly` が使える。`oneNoteSelected && markdownEditorPaneVisible && !noteIsReadOnly` を採用した | ソースで確認。実機は結合テストで確認する |
| RS-4 | `@codemirror/*` の共有、エディタコマンドと引数 | 雛形の webpack 設定で、`@codemirror/state`、`@codemirror/commands` などが外部モジュールになっている。`CodeMirrorControl` に `registerCommand()` があり、`editor.execCommand` の `args` で引数を渡せる | 型定義とビルド結果で確認 |
| RS-5 | リッチテキストエディタでの `editor.execCommand` | RS-3 の有効条件によって、リッチテキストエディタの表示中はコマンドが無効になる。実行されても、本プラグインのエディタコマンドは TinyMCE にないため、何も起きない想定 | 結合テストで確認する |
| RS-6 | `Intl.Collator('und')` がルートの照合順になるか | **ならない**。`und` は OS の既定の言語（例：`ja-JP`）に置き換えられる。代わりに `en` を使う | Node.js で確認 |
| RS-7 | 最低バージョン | 雛形（generator-joplin 3.7.2）の `app_min_version` は `3.7`。ローカルの Joplin 3.7.24 で動作を確かめる。**`3.7` を採用する** | 決定 |

## 2. 詳細

### 2.1 RS-1：改行文字（CRLF）の扱い

- Joplin の CodeMirror 6 エディタを作る処理（`packages/editor/CodeMirror/createEditor.ts`）では、`EditorState.lineSeparator` を指定していない。
- CodeMirror 6 は、`lineSeparator` が指定されていない場合、`\r\n`、`\r`、`\n` のどれでも行を分け、行をつなぐときは `\n`（`state.lineBreak`）を使う。
- このため、CRLF を含むノートでも、エディタの中では LF だけの文書として扱われる。エディタから保存されるときの改行は、Joplin 本体の動作で決まり、本プラグインとは関係しない。
- 本プラグインは行の内容だけを処理し、`state.lineBreak` でつなぎ直すので、エディタが扱う改行文字をそのまま保つ。設計（P-3）のとおりで良い。

### 2.2 RS-2：メニュー

- `create(id, label, menuItems, location)` の説明：「Creates a new menu from the provided menu items and place it at the given location. As of now, it is only possible to place the menu as a sub-menu of the application build-in menus.」
- つまり、`label` の名前の親メニューが、`location` で指定したメニューの子として作られる。
- ~~区切り線は `{ type: 'separator' }` で作れる（型定義の説明より）。~~
- **訂正（2026-11-28）**：区切り線は使えない。型定義の `MenuItem` には `type: 'separator'` があるが、デスクトップ版の `packages/app-desktop/gui/MenuBar.tsx` の `createPluginMenuTree()` は `submenu` と `commandName` しか見ず、`type` を無視する。区切り線の項目はコマンド名のない項目として `commandToMenuItem(undefined)` に渡り、メニューバー全体の組み立てが失敗する。その結果、Joplin のメニューバーが Electron の既定のメニュー（File / Edit / View / Window）になった（Windows の Joplin 3.7.24 で発生）。型定義だけで判断し、本体のソースを確かめなかったのが原因である。プラグインのメニューには、`commandName` を持つ項目だけを入れる。
- **訂正 2（2026-11-28）**：右クリックメニューには、`views.menus.create()` の親メニューは出ない（手動テスト M-2 が NG）。
  - メニューバー（`MenuBar.tsx`）は、`isContextMenuItemLocation()` が真の場所の `menu` を読み飛ばす。
  - エディタの右クリックメニュー（`packages/app-desktop/gui/NoteEditor/NoteBody/CodeMirror/utils/useContextMenu.ts`）は、`menuUtils.pluginContextMenuItems(plugins, MenuItemLocation.EditorContextMenu)` で項目を作る。この関数（`packages/lib/services/commands/MenuUtils.ts`）は `menuItem` の種類のビューだけを集め、`menu` の種類は見ない。
  - このほかに `joplin.workspace.filterEditorContextMenu` で項目を足す方法もあるが、作られる項目は単独の項目で、子メニューは作れない。
  - 追記（I-20 の実装時）：`filterEditorContextMenu` のフィルターは、`contextMenuUtils.ts` の `buildMenuItems()` からも呼ばれ、リッチテキストエディタ（`TinyMCE/utils/useContextMenu.ts`）の右クリックメニューにも項目が出る。フィルターで足した項目は、コマンドの有効条件で無効にならない（`handleEditorContextMenuFilter()` は `enabled` を設定しない）。Joplin の設定 `editor.codeView`（非公開の設定だが `joplin.settings.globalValues()` で読める）が `true` なら Markdown エディタなので、そのときだけ項目を足す。
  - 追記：設定画面の項目は、登録した順に並ぶ（`packages/lib/models/Setting.ts` の `keys()` が、設定の定義を登録順のまま返す）。
  - 結論：右クリックメニューに項目を出す方法は 2 つあり、どちらも親メニューの下にまとめることはできない。
    - `joplin.views.menuItems.create(id, commandName, MenuItemLocation.EditorContextMenu)`：起動時に登録する。項目の有効・無効はコマンドの有効条件で決まる（`MenuUtils` が `isEnabled()` を呼ぶ）。登録した項目はあとから消せない。
    - `joplin.workspace.filterEditorContextMenu`：右クリックのたびに項目を足せる。有効条件は効かない。
  - 採用：設定（ST-5〜ST-7）でオンにした機能だけを出し、変更をすぐ反映するため、`filterEditorContextMenu` を使う（I-20）。

### 2.3 RS-3：コマンドの有効条件

デスクトップ版の `stateToWhenClauseContext.ts` の定義：

```ts
markdownEditorVisible: !!windowState.editorCodeView && !state.settings['isSafeMode'],
richTextEditorVisible: !windowState.editorCodeView && !state.settings['isSafeMode'],
markdownEditorPaneVisible: windowState.editorCodeView && windowState.noteVisiblePanes.includes('editor'),
```

- `markdownEditorPaneVisible` は、Markdown エディタのモードで、しかもエディタの区画が表示されているとき（プレビューだけの表示ではないとき）に真になる。
- 共通の条件として、`oneNoteSelected`（ノートを 1 つだけ選んでいる）と `noteIsReadOnly`（読み取り専用のノート）がある。

### 2.4 RS-6：照合順のロケール

Node.js 24（ICU 78.3、OS の言語は日本語）での結果：

| 指定したロケール | 実際に使われたロケール |
| --- | --- |
| `und` | `ja-JP`（OS の既定の言語） |
| `root` | エラー |
| `zxx` | `ja-JP` |
| `en` | `en` |

`en` と `ja` での並べ替えの結果：

```
en: ["","😀","10","2","a","A","b","e","É","ss","ß","z","Ω","я","ぁ","あ","ア","カ","が","漢"]
ja: ["","😀","10","2","a","A","b","e","É","ss","ß","z","ぁ","あ","ア","カ","が","漢","Ω","я"]
```

- `ja` では、日本語の文字がギリシャ文字やキリル文字より前に来る。これは日本語に固有の並べ替え規則（テーラリング）であり、「言語固有の事情は考慮しない」に反する。
- CLDR では、`en` は独自の並べ替え規則を持たず、ルート（言語に依存しない標準）の照合順と同じである。このため `en` を使う。
- 単体テストでは、`resolvedOptions().locale` が `en` になることと、文字の種類ごとの順番（ラテン文字、ギリシャ文字、キリル文字、かな、漢字）を確かめている。

### 2.5 RS-7：最低バージョン

- `generator-joplin` 3.7.2 の雛形では、`manifest.json` の `app_min_version` が `3.7` になっている。同梱される API の型定義も 3.7 のもの。
- より古い版で動くかどうかは確かめていない。確かめられない版を対象にしないため、`3.7` とする。

## 3. 資料への反映

- 設計書：6.2（ロケールを `en` に変更）、4.1（有効条件）、5.1（`editor` と `cm6` の使い分け）、8 章（`globalValues`、翻訳の元データの構成）
- 検討事項一覧：I-10、I-11、I-15、I-17 の状態
