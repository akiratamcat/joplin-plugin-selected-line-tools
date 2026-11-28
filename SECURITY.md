# Security policy

[日本語](SECURITY.ja.md)

## Reporting a vulnerability

Please do not report security problems in public issues.

Use GitHub's private vulnerability reporting instead:
open the repository's **Security** tab and choose **Report a vulnerability**
(<https://github.com/akiratamcat/joplin-plugin-selected-line-tools/security/advisories/new>).

Please include:

- the version of Selected Line Tools and of Joplin, and your operating system,
- the steps or a note that shows the problem, and
- what happens and what you expected.

The report is visible only to you and the maintainer. You will get an answer on GitHub. English or Japanese is fine.

## Scope

The plugin changes only the selected lines of the note open in the Markdown editor, through the editor, when you run one of its commands. It makes no network requests and does not read or change other notes.

Examples of problems we want to hear about:

- the plugin changing text outside the selected lines, or changing another note,
- the plugin making a network request,
- text that makes Joplin stop responding when a command is run on it.

Problems in Joplin itself should be reported to the [Joplin project](https://github.com/laurent22/joplin/security).

## Supported versions

Only the latest released version receives security fixes.
