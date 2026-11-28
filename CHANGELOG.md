# Changelog

[日本語](CHANGELOG.ja.md)

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/).

Changes that users notice are always listed. The Japanese version
(`CHANGELOG.ja.md`) has the same content.

## [Unreleased]

## [1.0.0] - 2026-11-29

First release.

### Added

- Commands for the selected lines in the Markdown editor: **Sort selected lines (ascending)**, **Sort selected lines (descending)**, **Remove adjacent duplicate lines**, **Remove leading whitespace** and **Remove trailing whitespace**. Every line that is even partly selected is processed.
- The commands are in **Edit > Selected Line Tools**, in the command palette, and, for the commands turned on in the settings, directly in the editor's right-click menu (none by default). They are disabled outside the Markdown editor.
- Each command is one undo step. The note is not modified when nothing would change.
- **Join selected lines**: joins the selected lines into one line, with one space (default), nothing or one vertical bar between them.
- **Wrap selected lines at the set width**: breaks long lines at the set width (default 80), counted in half-width equivalents (default) or Unicode characters, either exactly at the width (default) or after the last whitespace within it. Characters, including emoji sequences, are never split.
- Settings: which commands to add to the right-click menu (sort, remove adjacent duplicate lines, remove whitespace, join, wrap; all off by default), sort comparison (language-independent Unicode collation or code point order), ignore case, compare digit sequences as numbers, and which whitespace to remove (all Unicode whitespace or space and tab only).
- User interface in 11 languages, translated with gettext: English, Japanese, Chinese (Simplified and Traditional), Korean, German, French, Spanish, Italian, Portuguese (Brazil) and Russian.

[Unreleased]: https://github.com/akiratamcat/joplin-plugin-selected-line-tools/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/akiratamcat/joplin-plugin-selected-line-tools/releases/tag/v1.0.0
