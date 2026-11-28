# ドキュメント一覧

Selected Line Tools の開発ドキュメントの索引。ドキュメントは原則 Markdown 形式とし、版は git の履歴で管理する（ファイル名に版番号は付けない）。

## リポジトリのフォルダ構成

```
joplin-plugin-selected-line-tools/
├── docs/                         … 開発ドキュメント
│   ├── README.md                 … 本ファイル（索引とフォルダ構成）
│   ├── 01_requirements/          … 要件書、要件のレビュー記録、検討事項一覧
│   ├── 02_design/                … 設計書
│   ├── 03_test/                  … テスト計画、手動テストのチェックリスト
│   ├── 04_release/               … 公開の準備（紹介文、リリースノートの下書き、公開の手順）
│   ├── images/                   … スクリーンショット（README と manifest.json で使う）
│   ├── research/                 … 調査メモ（Joplin API の動作確認の結果など）
│   ├── decisions/                … 意思決定の記録（検討事項の結論と、その理由）
│   └── archive/                  … 退避した古い資料（更新しない）
├── src/                          … プラグインのソースコード（構成は設計書 3 章）
├── locales/                      … UI の翻訳（gettext の .pot と .po）
├── scripts/                      … ビルド補助のスクリプト（PO ファイルの変換、README の日本語部分の生成）
├── tests/                        … 単体テスト
├── api/                          … Joplin プラグイン API の型定義（雛形が生成。編集しない）
├── dist/、publish/               … ビルドの出力（git の管理外。publish/ に .jpl ができる）
├── README.md / README.ja.md      … 利用者向けの説明（README.md は英語の後に日本語。日本語部分は README.ja.md から生成）
├── CHANGELOG.md / .ja.md         … 変更履歴
├── CONTRIBUTING.md / .ja.md      … ビルド、テスト、翻訳、プルリクエストの説明
├── SECURITY.md / .ja.md          … 脆弱性の報告先
├── THIRD_PARTY_NOTICES.md / .ja.md … サードパーティのソフトウェアの表示（.jpl にも同梱）
├── LICENSE                       … MIT ライセンス（.jpl にも同梱）
├── GENERATOR_DOC.md              … 雛形の説明（雛形が生成）
└── package.json、plugin.config.json、webpack.config.js、tsconfig.json、jest.config.js、.gitattributes
```

- 雛形は `generator-joplin` 3.7.2 で生成した。`docs/` は雛形の構成と重ならない。
- リポジトリ直下の基本文書の構成は、joplin-plugin-note-history-diff に合わせ、英語版と日本語版（`.ja.md`）を対で置く。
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

### 04_release（公開）

| ファイル | 内容 | 状態 |
| --- | --- | --- |
| [release-v1.0.0.md](04_release/release-v1.0.0.md) | 1.0.0 の公開の準備（英語 / 日本語の紹介文、リリースノートの下書き、スクリーンショット、公開の手順） | 完了（2026-11-29 公開、2026-11-30 Joplin のプラグイン画面で確認） |
| [forum-post-v1.0.0.md](04_release/forum-post-v1.0.0.md) | Joplin コミュニティフォーラムへの紹介の投稿（英語のみ） | 投稿済み（2026-11-30） |

### research（調査）

| ファイル | 内容 |
| --- | --- |
| [2026-11-28_joplin-api-investigation.md](research/2026-11-28_joplin-api-investigation.md) | Joplin プラグイン API の調査（RS-1〜RS-7） |

### archive（退避した資料）

| フォルダ | 内容 |
| --- | --- |
| [2026-11-27_requirements-v0](archive/2026-11-27_requirements-v0/ARCHIVED.md) | 全面的な見直しの前の要件ドラフトと分析 |
