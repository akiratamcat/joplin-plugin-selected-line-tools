# 設計書

> 作成日：2026-11-28
> 更新：2026-11-28 調査（RS-1〜RS-7）の結果と、実装の内容を反映
> 状態：第 2 版（実装済み。結合テストは未実施）
> 入力：[../01_requirements/requirements.md](../01_requirements/requirements.md)、[../01_requirements/open-issues.md](../01_requirements/open-issues.md)、[../research/2026-11-28_joplin-api-investigation.md](../research/2026-11-28_joplin-api-investigation.md)

## 1. 設計の方針

| # | 方針 | 理由 |
| --- | --- | --- |
| P-1 | テキストの処理（対象行の決定、ソート、重複削除、空白削除）は、Joplin にも CodeMirror にも依存しない純粋な関数にまとめる（`src/core/`） | 単体テストで確かめやすくする（NFR-8）。仕様が変わったときの修正範囲を小さくする |
| P-2 | エディタの操作は、CodeMirror 6 のコンテンツスクリプトの中で、1 回のトランザクションで行う | 1 回の Undo で戻せるようにする（NFR-1）。ノートの保存は Joplin 本体に任せる（NFR-4） |
| P-3 | 改行文字そのものは扱わない。エディタが返す「行の内容」の配列を処理し、エディタの改行文字（`state.lineBreak`）でつなぎ直す | 改行の種類や、最終行の改行の有無を変えない（NFR-3）。設定項目を増やさない。Joplin のエディタの中では改行は LF に統一されている（RS-1） |
| P-4 | 置き換える範囲は「最初の対象行の先頭」から「最後の対象行の末尾（改行文字の手前）」までとする | 対象行の後ろの改行文字に触れないため、文書の末尾の改行の有無が変わらない（NFR-3） |
| P-5 | 結果が元と同じなら、トランザクションを発行しない | ノートを変更せず、Undo の履歴も増やさない（NFR-2） |

## 2. 全体の構成

Joplin のプラグインは、2 つの実行環境に分かれて動く。

```
┌──────────────────────────────────────┐        ┌───────────────────────────────────────────┐
│ プラグイン本体（src/index.ts）         │        │ エディタ側（コンテンツスクリプト）           │
│ ・翻訳の初期化（i18n）                 │        │ src/contentScripts/codeMirror6.ts          │
│ ・設定の登録と読み出し                 │ editor │ ・エディタコマンド applyLineOperation       │
│ ・コマンドの登録（5 つ）               │ .exec  │   1. 対象行を決める（core/selection）       │
│ ・メニューの登録（編集／右クリック）   │Command │   2. 行を処理する（core/operations）        │
│                                        │ ─────▶ │   3. 変化があれば 1 トランザクションで置換  │
│ 利用者の操作 → コマンド実行            │        │   4. カーソルを処理範囲の末尾へ             │
└──────────────────────────────────────┘        └───────────────────────────────────────────┘
                                                    ▲ CodeMirror 6 の EditorView
```

### 2.1 処理の流れ

1. 利用者が、メニューまたはコマンドパレットから機能を選ぶ。
2. プラグイン本体のコマンドが動き、設定を読み出す（設定の変更を次の実行から反映するため、毎回読む）。
3. プラグイン本体が、`joplin.commands.execute('editor.execCommand', { name: 'selectedLineTools.applyLineOperation', args: [request] })` で、エディタ側にコマンドを送る。`request` には、操作の種類と、その操作で使う設定値を入れる（4.2）。
4. エディタ側のコマンドが、要求の形式を確かめ、対象行を決め、処理し、エディタの内容を置き換える。
5. 処理できない状況では、どの段階でも何もせずに終える（UI-6）。例外はログに出すだけで、利用者には知らせない。

## 3. ディレクトリとファイルの構成

リポジトリ全体の構成は [../README.md](../README.md) を参照。雛形（`generator-joplin` 3.7.2）が作ったファイルに、次のファイルを加えた。

```
src/
├── index.ts                     … プラグインの入口。翻訳、設定、コンテンツスクリプト、コマンド、メニューを登録する
├── manifest.json                … id、名前、バージョン、最低バージョン（3.7）など（ENV-3、ENV-4）
├── constants.ts                 … プラグイン本体とコンテンツスクリプトで共有する ID
├── commands.ts                  … 5 つのコマンドの定義表と、有効条件
├── settings.ts                  … 設定の登録と読み出し（7 章）
├── i18n/
│   ├── index.ts                 … 翻訳関数 _()（gettext）
│   ├── locale.ts                … 表示言語の決定（対応言語の一覧と別名表）
│   └── generated/catalogs.ts    … PO ファイルから生成した翻訳表（ビルド時に生成。git の管理外）
├── contentScripts/
│   └── codeMirror6.ts           … CodeMirror 6 のコンテンツスクリプト（5 章）
└── core/                        … Joplin と CodeMirror に依存しない純粋な処理
    ├── types.ts                 … 共通の型、既定値、要求の検証
    ├── selection.ts             … 対象行の決定（FR-0）
    ├── compare.ts               … 比較関数（FR-1-2〜FR-1-4）
    ├── whitespace.ts            … 空白文字の定義と削除（FR-5-1）
    ├── width.ts                 … 文字の幅（半角換算）と書記素クラスタへの分割（FR-7-1、FR-7-2）
    ├── eastAsianWide.ts         … East Asian Width が F と W の文字の範囲の表（Unicode 17.0.0 から生成。手で編集しない）
    ├── wrap.ts                  … 選択行の連結と、指定位置での改行（FR-6、FR-7）
    └── operations.ts            … 各処理の振り分け（FR-1〜FR-7）
locales/                         … 翻訳（リポジトリ直下。プラグインのパッケージには入らない）
├── selected-line-tools.pot      … 翻訳のひな形（英語の原文の一覧）
└── <言語>.po                    … 言語ごとの訳（ja、zh_CN、zh_TW、ko、de、fr、es、pt_BR、it、ru）
scripts/
├── compile-po.js                … locales/*.po を src/i18n/generated/catalogs.ts に変換する
├── readme.mjs                   … README.ja.md から README.md の日本語部分を作る（--check で確認）
└── generate-east-asian-width.js … Unicode の EastAsianWidth.txt から src/core/eastAsianWide.ts を作る（Unicode の版を上げるときだけ使う）
tests/
├── core/                        … core/ の単体テスト
└── i18n.test.ts                 … UI の文字列と翻訳ファイルの整合性のテスト
```

- コンテンツスクリプトは、`plugin.config.json` の `extraScripts` に登録し、別のファイル（`dist/contentScripts/codeMirror6.js`）としてビルドする。
- npm スクリプト：`npm run dist`（翻訳の生成とビルド、`.jpl` の作成）、`npm test`（翻訳の生成、README.md の確認、単体テスト）、`npm run typecheck`（型チェック）、`npm run i18n:compile`（翻訳の生成）、`npm run readme`（README.md の日本語部分の生成）。
- `LICENSE`、`THIRD_PARTY_NOTICES.md`、`THIRD_PARTY_NOTICES.ja.md` は、webpack の設定でプラグインのパッケージ（`.jpl`）にも同梱する。
- 基本文書（README、CHANGELOG、CONTRIBUTING、SECURITY、THIRD_PARTY_NOTICES）の構成は、joplin-plugin-note-history-diff に合わせ、英語版と日本語版（`.ja.md`）を対で置く。
- TypeScript の設定は `strict: true`、`target: es2020`、`lib: es2022` とした（Joplin 3.7 の Electron で動く範囲。`Intl.Segmenter` の型を使うため `es2022` の lib を含める）。

## 4. プラグイン本体

### 4.1 コマンド

| コマンド名 | ラベル（英語） | ラベル（日本語） | 操作の種類 | 要件 |
| --- | --- | --- | --- | --- |
| `selectedLineTools.sortAscending` | Sort selected lines (ascending) | 選択行を昇順にソート | `sortAscending` | FR-1 |
| `selectedLineTools.sortDescending` | Sort selected lines (descending) | 選択行を降順にソート | `sortDescending` | FR-2 |
| `selectedLineTools.removeAdjacentDuplicates` | Remove adjacent duplicate lines | 連続した重複行を削除 | `uniq` | FR-3 |
| `selectedLineTools.trimLeading` | Remove leading whitespace | 行頭の空白文字を削除 | `trimLeading` | FR-4 |
| `selectedLineTools.trimTrailing` | Remove trailing whitespace | 行末の空白文字を削除 | `trimTrailing` | FR-5 |
| `selectedLineTools.join` | Join selected lines | 選択行を連結 | `join` | FR-6 |
| `selectedLineTools.wrap` | Wrap selected lines at the set width | 選択行を指定位置で改行 | `wrap` | FR-7 |

- `joplin.commands.register()` で登録する。登録したコマンドは、コマンドパレットに表示される（UI-4）。
- キーボードショートカット（`accelerator`）は指定しない（UI-5）。
- 有効条件（`enabledCondition`）は `oneNoteSelected && markdownEditorPaneVisible && !noteIsReadOnly` とする（I-11、RS-3）。Markdown エディタの区画が表示されていて、書き込めるノートを 1 つだけ開いているときだけ有効になる。リッチテキストエディタやプレビューだけの表示では、メニューが無効（グレー表示）になる。

### 4.2 エディタ側に渡す要求

```ts
type LineOperation = 'sortAscending' | 'sortDescending' | 'uniq' | 'trimLeading' | 'trimTrailing';

interface LineOperationRequest {
  operation: LineOperation;
  sort: {
    mode: 'unicode' | 'codepoint';  // ST-1
    ignoreCase: boolean;            // ST-2（mode が 'unicode' のときだけ使う）
    numeric: boolean;               // ST-3（mode が 'unicode' のときだけ使う）
  };
  whitespace: 'unicode' | 'ascii';  // ST-4
  join: { separator: 'space' | 'none' | 'bar' };  // ST-12
  wrap: {
    width: number;                   // ST-10（1 以上の整数）
    unit: 'halfWidth' | 'grapheme';  // ST-11
    mode: 'width' | 'whitespace';    // ST-13
  };
}
```

- 設定値はプラグイン本体で読み、要求に入れて渡す。エディタ側からは設定 API を使わない（エディタ側を単純に保つ）。
- 要求は実行環境の境界を越えるので、エディタ側で `isLineOperationRequest()` によって形式を確かめる。形式が正しくなければ何もしない。

### 4.3 メニュー

- 編集メニュー（UI-1）：`joplin.views.menus.create()` で、`MenuItemLocation.Edit` に親メニュー（名前はプラグイン名「Selected Line Tools」。どの言語でも翻訳しない）と、その下の 5 つのコマンドを作る（UI-3、I-10、RS-2）。
- 右クリックメニュー（UI-2）：`joplin.workspace.filterEditorContextMenu()` にフィルター（`index.ts` の `addContextMenuItems()`）を登録し、右クリックのたびに、設定（ST-5〜ST-7）でオンにした機能の項目を `{ commandName, label }` の形で足す（I-20）。
  - 足すコマンドは `commands.ts` の `contextMenuCommands()` で決める（ソートの 2 つ、連続重複行の削除、空白の削除の 2 つの 3 グループ）。既定はすべてオフで、何も足さない。
  - 右クリックのたびに設定を読むので、設定の変更はすぐ反映される。`views.menuItems.create()` で登録した項目はあとから消せないため、この方式にした。
  - Joplin（3.7）のエディタの右クリックメニューは親メニューに対応していないため、項目は直接並ぶ（RS-2。手動テスト M-2 で発覚）。Joplin 本体の項目の後ろに、区切り線をはさんで並ぶ。
  - このフィルターはリッチテキストエディタの右クリックメニューでも呼ばれ、フィルターで足した項目にはコマンドの有効条件が効かない。そのため、Joplin の設定 `editor.codeView` が `true`（Markdown エディタ）のときだけ項目を足す（RS-5）。
  - ラベルは `_()` で翻訳したコマンドのラベルを付ける。
  - 右クリックメニューから実行したときに有効条件を通らない場合に備え、エディタ側でも読み取り専用の文書（`state.readOnly`）は変更しない（5.2）。
- 子メニューの順番は 4.1 の表の順とする。区切り線は入れない（`commands.ts` の `buildMenuItems()`）。Joplin デスクトップ版（3.7）は、プラグインのメニュー項目の `type` を見ずに `commandName` だけで組み立てるため、`{ type: 'separator' }` を入れるとメニューバー全体の組み立てが失敗し、Electron の既定のメニュー（File / Edit / View / Window）になる（RS-2。2026-11-28 に実機で発生し、修正した）。

### 4.4 コマンドの実行

```ts
async function runOperation(operation: LineOperation): Promise<void> {
  try {
    const request = { operation, ...(await readSettings()) };
    await joplin.commands.execute('editor.execCommand', { name: EDITOR_COMMAND, args: [request] });
  } catch (error) {
    console.error('[selected-line-tools]', error); // 利用者には知らせない（UI-6）
  }
}
```

## 5. エディタ側（CodeMirror 6 のコンテンツスクリプト）

### 5.1 登録

- `joplin.contentScripts.register(ContentScriptType.CodeMirrorPlugin, 'selectedLineTools.codeMirror6', './contentScripts/codeMirror6.js')` で登録する。
- コンテンツスクリプトは、`codeMirrorWrapper.cm6` が存在する（CodeMirror 6 である）ときだけ、エディタコマンド `selectedLineTools.applyLineOperation` を `codeMirrorWrapper.registerCommand()` で登録する（ENV-2）。
- エディタの `EditorView` は `codeMirrorWrapper.editor` から得る。
- `@codemirror/state` と `@codemirror/commands` は、Joplin 本体が持っているものを使う（雛形の webpack 設定で外部モジュールとして扱われる。RS-4）。devDependencies の `@codemirror/*` は型の参照のためだけに使い、プラグインには同梱しない。

### 5.2 処理の手順

`applyLineOperation(view, request)`（`src/contentScripts/codeMirror6.ts`）：

1. 文書が読み取り専用（`state.readOnly`）なら何もしない。
2. `resolveTargetLines()` で対象行を決める。`null` なら何もしない（FR-0）。
3. 対象行の内容（改行文字を含まない `line.text`）を配列に取り出す。
4. `applyOperation()` で処理する。結果が元と同じなら何もしない（P-5、NFR-2）。
5. 最初の対象行の先頭（`line.from`）から、最後の対象行の末尾（`line.to`、改行文字の手前）までを、結果を `state.lineBreak` でつないだ文字列で置き換える（P-3、P-4）。
6. 同じトランザクションで、選択を解除し、カーソルを処理した範囲の末尾に置く（UI-7、I-12）。
7. トランザクションには `isolateHistory.of('full')` を付け、直前や直後の入力と 1 つの Undo にまとめられないようにする（NFR-1）。`userEvent` は `input.selectedLineTools`。
8. エディタにフォーカスを戻す。

戻り値（処理したかどうか）は、ログやテストのためだけに使う。利用者には知らせない（UI-6）。

## 6. 純粋な処理（`src/core/`）

### 6.1 対象行の決定（`selection.ts`、FR-0）

```ts
function resolveTargetLines(
  ranges: readonly SelRange[],
  lineNumberAt: (pos: number) => number,
  lineStart: (lineNumber: number) => number,
): TargetLines | null; // 行番号は 1 から
```

| 手順 | 内容 | 要件 |
| --- | --- | --- |
| 1 | 選択範囲が 1 つでなければ `null` | FR-0-4 |
| 2 | 選択範囲が空（`from === to`）なら `null` | FR-0-3 |
| 3 | `firstLine = lineNumberAt(from)`、`lastLine = lineNumberAt(to)` | FR-0-1 |
| 4 | `lastLine > firstLine` かつ `to === lineStart(lastLine)` なら、`lastLine -= 1` | FR-0-2 |
| 5 | `{ firstLine, lastLine }` を返す | |

- 文書の位置を関数として受け取るため、CodeMirror がなくてもテストできる。
- 後ろ向きの選択（`from > to`）にも対応する。

### 6.2 比較関数（`compare.ts`、FR-1-2〜FR-1-4）

- **コードポイント順**（`compareCodePoints`）：文字列をコードポイントの単位で先頭から比べる。JavaScript の `<` は UTF-16 のコード単位で比べるため、U+10000 以上の文字と U+E000〜U+FFFF の文字の順番が逆になる。そのため `codePointAt()` で 1 文字ずつ比べる（NFR-5）。この順番は、UTF-8 のバイト列で比べた順番（`LC_ALL=C sort`）と同じになる（単体テストで確認）。
- **Unicode 照合順**：`Intl.Collator` を使う。

```ts
new Intl.Collator('en', {             // RS-6：'und' は OS の言語に置き換えられるため使わない
  usage: 'sort',
  sensitivity: ignoreCase ? 'accent' : 'variant', // ST-2：'accent' は大文字と小文字だけを区別しない
  numeric,                            // ST-3：自然順
  ignorePunctuation: false,           // 記号も比較に使う
});
```

- ロケールは `en` とする。CLDR では `en` は独自の並べ替え規則を持たず、言語に依存しない標準の照合順と同じであるため（RS-6）。
- 比べ直し（FR-1-4）：比較の結果が 0 なら、`compareCodePoints` で比べ直す。

```ts
const ascending = mode === 'codepoint'
  ? compareCodePoints
  : (a, b) => collator.compare(a, b) || compareCodePoints(a, b);
```

- 降順（FR-2）は `(a, b) => ascending(b, a)` とする。比べ直しまで含めて逆にするので、降順の結果は昇順の結果をちょうど逆にしたものになる。
- コードポイント順のときは、ST-2 と ST-3 を使わない（I-06）。
- `Intl.Collator` は Joplin（Electron）に含まれる ICU を使う。ICU のバージョンによって、ごくまれに結果が変わる可能性があるが、許容する（レビューの R-11）。
- 1 回の実行の中では、`Intl.Collator` を 1 つだけ作って使い回す（NFR-6）。

### 6.3 空白文字の定義（`whitespace.ts`、FR-5-1）

| 設定値 | 対象の文字 |
| --- | --- |
| `unicode` | U+0009（タブ）、U+000B、U+000C、U+0020（半角スペース）、U+00A0（NBSP）、U+1680、U+2000〜U+200A、U+202F、U+205F、U+3000（全角スペース） |
| `ascii` | U+0009（タブ）、U+0020（半角スペース） |

- `unicode` は、Unicode の `White_Space` 属性を持つ文字から、改行に当たる文字（U+000A、U+000D、U+0085、U+2028、U+2029）を除いたものである。U+000B と U+000C は、エディタでは行の中の文字として扱われるため、空白として削除する（JavaScript の `trim` と同じ）。
- U+200B（ゼロ幅スペース）と U+FEFF（BOM）は含まない（FR-5-2）。
- 削除は、行の端から 1 文字ずつ調べるループで行う。正規表現の `[...]+$` は、行の途中に長い空白の連なりがあると処理時間が大きく延びる（バックトラック）ため使わない。対象の文字はすべて BMP の中にあるので、UTF-16 のコード単位で調べてよい。

### 6.4 行の処理（`operations.ts`）

| 操作 | 処理 | 要件 |
| --- | --- | --- |
| `sortAscending` | `[...lines].sort(createLineComparator(options, false))` | FR-1 |
| `sortDescending` | `[...lines].sort(createLineComparator(options, true))` | FR-2 |
| `uniq` | 先頭から見て、直前に残した行と `===` で一致する行を除く | FR-3 |
| `trimLeading` | 各行の行頭の空白を削除する | FR-4 |
| `trimTrailing` | 各行の行末の空白を削除する | FR-5 |
| `join` | `joinLines()`（6.5） | FR-6 |
| `wrap` | `wrapLines()`（6.5） | FR-7 |

- `===` による一致は、UTF-16 のコード単位が完全に同じ場合であり、UTF-8 のバイト列が同じ場合と一致する（`uniq` と同じ。FR-3-2）。
- 処理はすべて、入力の配列を変えずに新しい配列を返す。

### 6.5 連結と指定位置での改行（`wrap.ts`、`width.ts`）

**連結（`joinLines()`、FR-6）**

- 対象行を、ST-12 の区切り（`space`：半角スペース 1 個、`none`：なし、`bar`：`|`）でつないで 1 行にする（`lines.join(separator)`）。
- 行の内容は変えない。行頭・行末の空白も空行もそのまま（FR-6-2、FR-6-3）。対象行が 1 行なら変化しない。
- 行数が減るので、置き換えた後の範囲は 1 行になる。カーソルはその行の末尾に置く（5.2 の手順のまま）。

**文字の幅（`width.ts`、FR-7-1、FR-7-2）**

- 行は `Intl.Segmenter`（`granularity: 'grapheme'`）で書記素クラスタ（見た目の 1 文字）に分け、クラスタ単位で数える。クラスタは途中で分けない。
- 「Unicode 文字単位」（`grapheme`）：どのクラスタも 1。
- 「半角換算」（`halfWidth`）：クラスタの幅は、含まれるコードポイントの幅の最大値とする。
  - コードポイントの幅：一般カテゴリが Mn、Me、Cf（結合文字、ZWJ、ゼロ幅スペース、異体字セレクタなど）なら 0。East Asian Width が F または W なら 2。それ以外（曖昧 A、半角 H、狭 Na、中立 N、タブ）は 1（I-24）。
  - 絵文字の表示を指定する U+FE0F を含むクラスタと、国旗（地域指示記号 2 つ）は 2。
  - F と W の判定には、Unicode 17.0.0 の `EastAsianWidth.txt` から生成した範囲の表（`eastAsianWide.ts`、123 範囲）を二分探索で引く。JavaScript の正規表現では East Asian Width の属性を使えないため、表を持つ。表は Unicode License V3 のデータから作ったので、THIRD_PARTY_NOTICES に表示を載せる。

**改行（`wrapLine()`、FR-7）**

1. 行をクラスタに分け、それぞれの幅（ST-11 の数え方）と、Unicode の空白かどうか（6.3 の `unicode` の文字）を求める。
2. 行の先頭から、幅の合計が ST-10 を超えない範囲でクラスタを取る。ただし、取り出す範囲の最初のクラスタは、幅が ST-10 を超えていても必ず取る（全角の文字 1 つが指定した長さより広い場合でも、先に進むため）。
3. ST-13 が「指定した長さまでの最後の空白の後ろ」（`whitespace`）で、まだ行の残りがあるときは、取った範囲の最後の空白（範囲の最初の文字を除く）の後ろまでに範囲を縮める。空白がなければ縮めない（`fold -s` と同じ）。
4. 取った範囲を 1 行として出力し、残りについて 2. から繰り返す。

- 全角の文字が指定した長さをまたぐ場合は、その文字は次の行に送られる（2. の条件による）。
- 改行した位置の空白は取り除かない（FR-7-4）。`whitespace` のときは、空白は前の行の末尾に残る（`fold -s` と同じ）。
- 指定した長さ以下の行は、そのまま 1 行で出力される。
- 1 万行の処理時間は単体テストで確かめる（NFR-6。書記素クラスタへの分割があるため、ソートより遅い。目安は 3 秒以内）。

## 7. 設定（`settings.ts`、要件書 6 章の ST-1〜ST-13）

| 要件 | キー | 型 | 選択肢 | 既定値 |
| --- | --- | --- | --- | --- |
| ST-1 | `selectedLineTools.sortMode` | 文字列（列挙） | `unicode`：Unicode 照合順 / `codepoint`：コードポイント順 | `unicode` |
| ST-2 | `selectedLineTools.sortIgnoreCase` | 真偽値 | — | `false` |
| ST-3 | `selectedLineTools.sortNumeric` | 真偽値 | — | `false` |
| ST-4 | `selectedLineTools.whitespace` | 文字列（列挙） | `unicode`：Unicode の空白すべて / `ascii`：半角スペースとタブだけ | `unicode` |
| ST-5 | `selectedLineTools.contextMenuSort` | 真偽値 | — | `false` |
| ST-6 | `selectedLineTools.contextMenuUniq` | 真偽値 | — | `false` |
| ST-7 | `selectedLineTools.contextMenuTrim` | 真偽値 | — | `false` |
| ST-8 | `selectedLineTools.contextMenuJoin` | 真偽値 | — | `false` |
| ST-12 | `selectedLineTools.joinSeparator` | 文字列（列挙） | `space`：半角スペース 1 個 / `none`：なし / `bar`：バーティカルバー 1 個 | `space` |
| ST-9 | `selectedLineTools.contextMenuWrap` | 真偽値 | — | `false` |
| ST-10 | `selectedLineTools.wrapWidth` | 整数（最小値 1、刻み 1） | — | `80` |
| ST-11 | `selectedLineTools.wrapUnit` | 文字列（列挙） | `halfWidth`：半角換算 / `grapheme`：Unicode 文字単位 | `halfWidth` |
| ST-13 | `selectedLineTools.wrapMode` | 文字列（列挙） | `width`：指定した長さの位置 / `whitespace`：指定した長さまでの最後の空白の後ろ | `width` |

- `joplin.settings.registerSection()` で、オプション画面に本プラグインのセクション（「Selected Line Tools」、説明は「選択行に対する処理の設定です。」）を作る。
- Joplin は設定を登録した順に表示する（`Setting.keys()` が登録順を保つ）。登録の順は、要件書 6 章の並び順（ST-5、ST-1、ST-2、ST-3、ST-6、ST-7、ST-4、ST-8、ST-12、ST-9、ST-10、ST-11、ST-13）とする。
- ST-10 の値が 1 以上の整数でない場合は、既定値（80）を使う（`normalizeSettings()`）。
- ST-5〜ST-7 は、右クリックのたびに `readContextMenuSettings()` で読む（4.3）。
- `joplin.settings.registerSettings()` で登録する。すべて `public: true`。`advanced` は使わない（項目が少ないため）。
- ST-2 と ST-3 の説明文に、「Unicode 照合順のときだけ有効」と書く（I-06）。
- 読み出した値が想定外の場合は、既定値を使う（`normalizeSettings()`）。

## 8. 翻訳（`i18n/`、UI-8）

- Joplin のプラグイン API には、プラグイン向けの翻訳関数がない（RS 調査で確認）。このため、翻訳の仕組みをプラグイン側で持つ。
- 表示言語は `joplin.settings.globalValues(['locale'])`（例：`ja_JP`）で取得する（`globalValue()` は非推奨）。`src/i18n/locale.ts` の `resolveLocale()` で、完全に一致する言語、言語の部分、別名表（`zh_HK`→`zh_TW`、`zh`→`zh_CN`、`pt_PT`→`pt_BR` など）の順に探し、どれもなければ英語の原文を表示する。対応言語と規則は joplin-plugin-note-history-diff と同じ（I-13）。
- 対応言語：英語（原文）、ja、zh_CN、zh_TW、ko、de、fr、es、pt_BR、it、ru。プラグイン名「Selected Line Tools」は翻訳の対象にせず、どの言語でも英語で表示する（`src/constants.ts` の `PLUGIN_NAME`。joplin-plugin-note-history-diff と同じ）。
- 翻訳の元データは gettext の形式とする。
  - `locales/selected-line-tools.pot`：英語の原文（`msgid`）の一覧。
  - `locales/<言語>.po`：言語ごとの訳（例：`ja.po`、`zh_CN.po`）。
- ビルドの前に `scripts/compile-po.js` で PO ファイルを TypeScript の翻訳表（`src/i18n/generated/catalogs.ts`）に変換し、プラグインに静的に組み込む。実行時にファイルを読み込まないので、読み込みや解析の処理がいらない。
  - `#, fuzzy` の付いた訳と、空の訳は使わない（英語を表示する）。
  - `selected-line-tools.pot` にない `msgid` があれば、変換を失敗させる。
- 言語を増やすときは、`selected-line-tools.pot` を写して `<言語>.po` を作り、訳を書くだけでよい（I-13）。
- 単体テスト（`tests/i18n.test.ts`）で、ソースの中の UI の文字列がすべて `selected-line-tools.pot` にあることと、各 PO ファイルがすべての文字列を訳していることを確かめる。

## 9. エラーと例外の扱い

| 状況 | 動作 |
| --- | --- |
| Markdown エディタが表示されていない、読み取り専用のノート | コマンドが無効になる（4.1） |
| 選択なし、複数選択 | `resolveTargetLines` が `null` を返し、何もしない |
| 結果に変化がない | トランザクションを発行しない |
| 要求の形式が正しくない | 何もしない |
| 想定外の例外 | `console.error` でログに出す。利用者には知らせない（UI-6） |

## 10. テストの方針

| 種類 | 対象 | 方法 | 状態 |
| --- | --- | --- | --- |
| 単体テスト | `src/core/` のすべての関数、翻訳ファイルの整合性 | Jest（ts-jest）。`tests/` に置く。`npm test` で実行する | 102 件、すべて成功（2026-11-28） |
| 結合テスト（手動） | メニュー、コマンドパレット、Undo、設定の反映、翻訳、リッチテキストエディタでの動作、改行文字 | Joplin にプラグインを読み込み、[../03_test/manual-test-checklist.md](../03_test/manual-test-checklist.md) に沿って確かめる | 未実施 |

単体テストで確かめていること：

- 対象行の決定：選択の始まりと終わりが行の途中、行の先頭（0 桁目）、行の末尾、文書の最終行（改行なし）、1 行の中だけの選択、改行文字だけの選択、空の選択、複数の選択、後ろ向きの選択
- ソート：照合のロケールが `en` になること、言語の混在、文字の種類ごとの順番、大文字と小文字、アクセント、サロゲートペアの文字、空行、自然順のオンとオフ、漢数字を数として扱わないこと、比較で等しい行の比べ直し、降順が昇順のちょうど逆になること、コードポイント順が UTF-8 のバイト順と同じになること
- 重複削除：連続する重複、連続しない重複（残す）、空行の連続、大文字と小文字や NFC と NFD の違い（別の行として扱う）
- 空白削除：半角スペース、タブ、全角スペース、NBSP、U+2003、U+200B と U+FEFF（削除しない）、空白だけの行、設定の 2 つの値
- 連結：3 種類の区切り、行の内容を変えないこと、1 行だけのとき
- 文字の幅：全角・広、半角・曖昧・タブ、幅のない文字、結合文字・絵文字の組み合わせ・国旗・U+FE0F、表の引き方、書記素クラスタへの分割
- 改行：指定した長さ以下の行、`fold -w` 相当、全角の文字の扱い（またぐ場合、指定した長さより広い場合）、Unicode 文字単位、絵文字やサロゲートペアを分けないこと、`fold -s` 相当（空白の後ろで改行、空白がない場合、全角スペース）、タブ、要求の検証
- 性能：1 万行のソートが 1 秒以内、1 万行の改行が 3 秒以内に終わること（NFR-6）

## 11. 調査事項

調査の結果は [../research/2026-11-28_joplin-api-investigation.md](../research/2026-11-28_joplin-api-investigation.md) に記録した。

| ID | 確かめること | 結果 |
| --- | --- | --- |
| RS-1 | CRLF の扱い | エディタの中では LF に統一される。設計の変更は不要 |
| RS-2 | 親メニュー、子メニュー、区切り線 | 編集メニューには親メニューと子メニューを作れる。**区切り線は作れない**（入れるとメニューバーが壊れる）。**右クリックメニューには親メニューを出せない**ため、単独の項目で登録する |
| RS-3 | コマンドの有効条件 | `oneNoteSelected && markdownEditorPaneVisible && !noteIsReadOnly` を採用 |
| RS-4 | `@codemirror/*` の共有、エディタコマンドと引数 | 雛形の設定で共有される。`registerCommand()` と `editor.execCommand` の `args` で渡せる |
| RS-5 | リッチテキストエディタでの動作 | 編集メニューは有効条件で無効になる（M-5 で確認）。右クリックメニューのフィルターはリッチテキストエディタでも呼ばれるため、`editor.codeView` が `true` のときだけ項目を足す |
| RS-6 | `Intl.Collator('und')` | OS の言語に置き換えられるため、`en` を使う |
| RS-7 | 最低バージョン | `3.7` |

## 12. 要件との対応

| 要件 | 設計 | 実装 |
| --- | --- | --- |
| FR-0 | 6.1 | `src/core/selection.ts` |
| FR-1、FR-2 | 6.2、6.4 | `src/core/compare.ts`、`src/core/operations.ts` |
| FR-3 | 6.4 | `src/core/operations.ts` |
| FR-4、FR-5 | 6.3、6.4 | `src/core/whitespace.ts`、`src/core/operations.ts` |
| FR-6、FR-7 | 6.5 | `src/core/wrap.ts`、`src/core/width.ts`、`src/core/eastAsianWide.ts` |
| UI-1〜UI-3 | 4.3 | `src/index.ts` |
| UI-4、UI-5 | 4.1 | `src/index.ts`、`src/commands.ts` |
| UI-6 | 4.4、9 章 | `src/index.ts`、`src/contentScripts/codeMirror6.ts` |
| UI-7 | 5.2 | `src/contentScripts/codeMirror6.ts` |
| UI-8 | 8 章 | `src/i18n/`、`locales/`、`scripts/compile-po.js` |
| ST-1〜ST-13 | 7 章 | `src/settings.ts`、`src/commands.ts` |
| NFR-1、NFR-2 | 1 章 P-2、P-5、5.2 | `src/contentScripts/codeMirror6.ts` |
| NFR-3 | 1 章 P-3、P-4 | `src/contentScripts/codeMirror6.ts` |
| NFR-4 | 1 章 P-2 | `src/contentScripts/codeMirror6.ts` |
| NFR-5 | 6.2、6.3 | `src/core/compare.ts`、`src/core/whitespace.ts` |
| NFR-6 | 6.2、10 章 | `tests/core/operations.test.ts` |
| NFR-7 | 外部と通信する処理を持たない | — |
| NFR-8 | 1 章 P-1、10 章 | `tests/` |
| ENV-1〜ENV-5 | 3 章、5.1、11 章 RS-7 | `src/manifest.json`、`package.json` |
