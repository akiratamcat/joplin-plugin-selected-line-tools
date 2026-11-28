# Third-party notices

[日本語](THIRD_PARTY_NOTICES.ja.md)

Selected Line Tools (MIT License, see `LICENSE`) bundles no third-party software
in its plugin package (`.jpl`).

| Component | Version | License | Website | Where |
| --------- | ------- | ------- | ------- | ----- |
| (none) | | | | |

---

## Software used but not bundled

The plugin uses the following software at run time. It is part of Joplin and is
not included in the plugin package, so its license is not reproduced here.

| Component | Provided by | License | Website |
| --------- | ----------- | ------- | ------- |
| CodeMirror 6 (`@codemirror/state`, `@codemirror/commands`) | Joplin | MIT | <https://codemirror.net/> |

The development tools listed in `package.json` (`devDependencies`), such as
TypeScript, webpack and Jest, are used only to build and test the plugin and
are not included in the plugin package.
