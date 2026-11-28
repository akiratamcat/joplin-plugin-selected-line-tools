# サードパーティのソフトウェア

[English](THIRD_PARTY_NOTICES.md)

Selected Line Tools（MIT ライセンス、`LICENSE` を参照）は、プラグインのパッケージ（`.jpl`）に
サードパーティのソフトウェアを含んでいません。

| 名前 | 版 | ライセンス | Web サイト | 場所 |
| ---- | -- | ---------- | ---------- | ---- |
| （なし） | | | | |

---

## 使っているが同梱していないソフトウェア

本プラグインは、実行時に次のソフトウェアを使います。これは Joplin 本体に含まれるもので、
プラグインのパッケージには入っていないため、ここにはライセンスを載せていません。

| 名前 | 提供元 | ライセンス | Web サイト |
| ---- | ------ | ---------- | ---------- |
| CodeMirror 6（`@codemirror/state`、`@codemirror/commands`） | Joplin | MIT | <https://codemirror.net/> |

`package.json` の `devDependencies` にある開発用のツール（TypeScript、webpack、Jest など）は、
プラグインのビルドとテストにだけ使い、プラグインのパッケージには入っていません。
