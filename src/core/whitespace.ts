// Whitespace definitions for the trim operations (requirements FR-5-1, FR-5-2, design 6.3).

import { WhitespaceSet } from './types';

/**
 * Characters with the Unicode White_Space property, minus the line break
 * characters (U+000A, U+000D, U+0085, U+2028, U+2029).
 * U+000B and U+000C stay inside a line in the editor, so they are removed,
 * as String.prototype.trim does.
 * U+200B (zero width space) and U+FEFF (BOM) are not White_Space and are kept.
 */
const UNICODE_WHITESPACE: readonly number[] = [
	0x0009, 0x000b, 0x000c, 0x0020, 0x00a0, 0x1680,
	0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a,
	0x202f, 0x205f, 0x3000,
];

const ASCII_WHITESPACE: readonly number[] = [0x0009, 0x0020];

const SETS: Record<WhitespaceSet, ReadonlySet<number>> = {
	unicode: new Set(UNICODE_WHITESPACE),
	ascii: new Set(ASCII_WHITESPACE),
};

// All whitespace characters are in the BMP, so checking UTF-16 code units is enough.
// A loop is used instead of a regular expression to avoid quadratic
// backtracking with `[...]+$` on long lines.

/** True when the text is a single Unicode whitespace character (the 'unicode' set). Used to find break points when wrapping. */
export function isUnicodeWhitespace(text: string): boolean {
	return text.length === 1 && SETS.unicode.has(text.charCodeAt(0));
}

export function trimLeadingWhitespace(line: string, set: WhitespaceSet): string {
	const chars = SETS[set];
	let start = 0;
	while (start < line.length && chars.has(line.charCodeAt(start))) start++;
	return start === 0 ? line : line.slice(start);
}

export function trimTrailingWhitespace(line: string, set: WhitespaceSet): string {
	const chars = SETS[set];
	let end = line.length;
	while (end > 0 && chars.has(line.charCodeAt(end - 1))) end--;
	return end === line.length ? line : line.slice(0, end);
}
