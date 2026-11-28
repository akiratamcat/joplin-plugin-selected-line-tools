# ドキュメント一覧

Selected Line Tools（選択行ツール）の開発ドキュメントを格納する。

## フォルダ構成

```
joplin-plugin-selected-line-tools/
├── docs/                         … 開発ドキュメント（本フォルダ）
│   ├── README.md                 … 本ファイル（ドキュメントの索引）
│   ├── 01_requirements/          … 要件（ドラフト、整理・過不足分析、確定版）
│   ├── 02_specification/         … 機能仕様（UI、動作、設定項目）
│   ├── 03_design/                … 設計（モジュール構成、エディタ連携方式）
│   ├── 04_test/                  … テスト計画・テストケース
│   ├── research/                 … 調査メモ（Joplin API の検証、ソート方式の比較など）
│   └── decisions/                … 意思決定記録（ADR: 何を・なぜ決めたか）
├── src/                          … プラグインのソースコード（yo joplin の雛形で生成予定）
├── tests/                        … 単体テスト
└── README.md                     … 利用者向けの説明（公開用）
```

- `src/`、`package.json`、`plugin.config.json`、`webpack.config.js` などは、Joplin プラグインの雛形ジェネレーター（`yo joplin`）で生成する。`docs/` はその構成と衝突しない。
- ドキュメントの版は git の履歴で管理し、ファイル名に版番号は付けない。

## ドキュメント

### 01_requirements（要件）

| ファイル | 内容 | 状態 |
|---|---|---|
| [requirements-draft.md](01_requirements/requirements-draft.md) | 要件の列挙（ドラフト、原文） | 確定（原文として保存） |
| [requirements-analysis.md](01_requirements/requirements-analysis.md) | 要件の分類整理と過不足の分析 | 回答の反映中（第一弾まで反映済み） |

### 02_specification（仕様） / 03_design（設計） / 04_test（テスト）

未作成。
