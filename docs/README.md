# ドキュメント一覧

Selected Line Tools（選択行ツール）の開発ドキュメントの索引。ドキュメントは原則 Markdown 形式とし、版は git の履歴で管理する（ファイル名に版番号は付けない）。

## リポジトリのフォルダ構成

```
joplin-plugin-selected-line-tools/
├── docs/                         … 開発ドキュメント
│   ├── README.md                 … 本ファイル（索引とフォルダ構成）
│   ├── 01_requirements/          … 要件書、要件のレビュー記録、検討事項一覧
│   ├── 02_design/                … 設計書
│   ├── 03_test/                  … テスト計画、手動テストのチェックリスト
│   ├── research/                 … 調査メモ（Joplin API の動作確認の結果など）
│   ├── decisions/                … 意思決定の記録（検討事項の結論と、その理由）
│   └── archive/                  … 退避した古い資料（更新しない）
├── src/                          … プラグインのソースコード（構成は設計書 3 章）
├── scripts/                      … ビルド補助のスクリプト（PO ファイルの変換など）
├── tests/                        … 単体テスト
├── api/                          … Joplin プラグイン API の型定義（雛形が生成。編集しない）
├── dist/、publish/               … ビルドの出力（git の管理外。publish/ に .jpl ができる）
├── README.md                     … 利用者向けの説明（公開用、英語）
├── LICENSE                       … MIT ライセンス
├── GENERATOR_DOC.md              … 雛形の説明（雛形が生成）
└── package.json、plugin.config.json、webpack.config.js、tsconfig.json、jest.config.js
```

- 雛形は `generator-joplin` 3.7.2 で生成した。`docs/` は雛形の構成と重ならない。
- まだ作っていないフォルダ（`decisions/`）は、最初のファイルを置くときに作る。検討事項の結論は、当面 [open-issues.md](01_requirements/open-issues.md) の「決定の記録」に書く。

## ドキュメント

### 01_requirements（要件）

| ファイル | 内容 | 状態 |
| --- | --- | --- |
| [requirements.md](01_requirements/requirements.md) | 要件書 | レビュー済み。仮の決定を含む |
| [requirements-review.md](01_requirements/requirements-review.md) | 要件書のレビュー記録 | 完了 |
| [open-issues.md](01_requirements/open-issues.md) | 検討事項一覧（分類、重要度、解決期限、暫定案、決定の記録） | 重要度「高」はすべて決定済み |

### 02_design（設計）

| ファイル | 内容 | 状態 |
| --- | --- | --- |
| [design.md](02_design/design.md) | 設計書（構成、処理の流れ、アルゴリズム、設定、翻訳、テストの方針、調査事項） | 第 2 版（実装済み） |

### 03_test（テスト）

| ファイル | 内容 | 状態 |
| --- | --- | --- |
| [manual-test-checklist.md](03_test/manual-test-checklist.md) | 結合テスト（手動）のチェックリスト | 未実施 |

### research（調査）

| ファイル | 内容 |
| --- | --- |
| [2026-11-28_joplin-api-investigation.md](research/2026-11-28_joplin-api-investigation.md) | Joplin プラグイン API の調査（RS-1〜RS-7） |

### archive（退避した資料）

| フォルダ | 内容 |
| --- | --- |
| [2026-11-27_requirements-v0](archive/2026-11-27_requirements-v0/ARCHIVED.md) | 全面的な見直しの前の要件ドラフトと分析 |
