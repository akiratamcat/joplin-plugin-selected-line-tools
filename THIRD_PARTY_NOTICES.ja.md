# サードパーティのソフトウェア

[English](THIRD_PARTY_NOTICES.md)

Selected Line Tools（MIT ライセンス、`LICENSE` を参照）は、プラグインのパッケージ（`.jpl`）に
次のサードパーティのデータを含んでいます。そのライセンスと表示を以下に載せます。

| 名前 | 版 | ライセンス | Web サイト | 場所 |
| ---- | -- | ---------- | ---------- | ---- |
| Unicode 文字データベース（East Asian Width のデータ） | 17.0.0 | Unicode-3.0 | <https://www.unicode.org/ucd/> | `contentScripts/codeMirror6.js` |

---

## Unicode 文字データベース

入手元：Unicode 17.0.0 の Unicode 文字データベースの `EastAsianWidth.txt`
（<https://www.unicode.org/Public/17.0.0/ucd/EastAsianWidth.txt>）。
本プラグインは、このファイルから `scripts/generate-east-asian-width.js` で作った、
East_Asian_Width が F（全角）または W（広）の文字の範囲の表（`src/core/eastAsianWide.ts`）を含んでいます。
行を指定位置で改行するときに、全角の文字を 2 と数えるために使います。

Unicode License V3 で提供されています。ライセンスの全文（原文）を以下に載せます
（<https://www.unicode.org/license.txt>）。

```text
UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.
```

---

## 使っているが同梱していないソフトウェア

本プラグインは、実行時に次のソフトウェアを使います。これは Joplin 本体に含まれるもので、
プラグインのパッケージには入っていないため、ここにはライセンスを載せていません。

| 名前 | 提供元 | ライセンス | Web サイト |
| ---- | ------ | ---------- | ---------- |
| CodeMirror 6（`@codemirror/state`、`@codemirror/commands`） | Joplin | MIT | <https://codemirror.net/> |

`package.json` の `devDependencies` にある開発用のツール（TypeScript、webpack、Jest など）は、
プラグインのビルドとテストにだけ使い、プラグインのパッケージには入っていません。
