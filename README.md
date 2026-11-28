# Selected Line Tools

A Joplin plugin that works on the selected lines in the Markdown editor:

- **Sort** lines in ascending or descending order
- **Remove adjacent duplicate lines** (like `uniq`)
- **Remove leading or trailing whitespace**

Lines written in any language, including mixed languages, are handled with the same rules.

## Usage

1. Select lines in the Markdown editor. Every line that is even partly selected is processed.
   If the selection ends at the very start of a line, that line is not included.
2. Run a command from **Edit > Selected Line Tools**, from the editor's right-click menu, or from the command palette.

| Command | What it does |
| --- | --- |
| Sort selected lines (ascending) | Sorts the lines in ascending order |
| Sort selected lines (descending) | Sorts the lines in descending order (the exact reverse of ascending) |
| Remove adjacent duplicate lines | Keeps the first line of each run of identical lines, like `uniq` |
| Remove leading whitespace | Removes whitespace at the start of each line |
| Remove trailing whitespace | Removes whitespace at the end of each line |

- One command can be undone with a single **Undo**.
- If nothing would change, the note is not modified.
- With no selection, or with multiple selections, nothing happens.
- The commands are available only in the Markdown editor, not in the Rich Text editor.

## Settings

Open **Tools > Options > Selected Line Tools**.

| Setting | Options | Default |
| --- | --- | --- |
| Sort: comparison method | Unicode collation (language-independent) / Code point order (same as `LC_ALL=C sort`) | Unicode collation |
| Sort: ignore case | On / Off (Unicode collation only) | Off |
| Sort: compare digit sequences as numbers | On / Off (Unicode collation only). For example, `item2` comes before `item10` | Off |
| Whitespace to remove | All Unicode whitespace (including full-width space U+3000) / Space and tab only | All Unicode whitespace |

Notes on sorting:

- Unicode collation uses the language-independent order of the Unicode Collation Algorithm. Language-specific orders, such as sorting kanji by reading, are not supported.
- Lines that compare equal (for example `Apple` and `apple` when ignoring case) are ordered by code point, so the result is always the same.

## Caution: Markdown formatting

The plugin treats the note as plain text and does not look at Markdown structure.

- Removing leading whitespace also removes the indentation of nested lists and indented code blocks.
- Removing trailing whitespace also removes two trailing spaces used as a hard line break.
- Sorting lines inside tables, lists, or code blocks moves them as plain lines.

## Requirements

- Joplin desktop 3.7 or later

## License

[MIT](LICENSE)

## Development

- `npm install` — install dependencies
- `npm test` — run the unit tests
- `npm run dist` — build the plugin; the archive is created in `publish/`

Translations are in `src/locales/`. To add a language, copy `messages.pot` to `<language>.po` (for example `zh_CN.po`) and fill in the `msgstr` lines.

Development documents (in Japanese) are in [docs/](docs/README.md). See also [GENERATOR_DOC.md](GENERATOR_DOC.md) for the plugin build framework.
