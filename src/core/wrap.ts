// Join selected lines (FR-6) and wrap selected lines at the set width (FR-7). Design 6.5.

import { JoinOptions, WrapOptions } from './types';
import { isUnicodeWhitespace } from './whitespace';
import { splitGraphemes, unitWidth } from './width';

const SEPARATORS: Record<JoinOptions['separator'], string> = { space: ' ', none: '', bar: '|' };

/**
 * Joins the lines into one line, with the chosen separator between them (FR-6, ST-12).
 * The lines themselves are not changed: their leading and trailing whitespace and
 * empty lines stay as they are (FR-6-2, FR-6-3).
 */
export function joinLines(lines: readonly string[], options: JoinOptions): string[] {
	if (lines.length <= 1) return [...lines];
	return [lines.join(SEPARATORS[options.separator])];
}

interface Cell {
	text: string;
	width: number;
	space: boolean;
}

/**
 * Splits one line into pieces of at most `width` units (FR-7).
 *
 * - mode 'width': break exactly when the next character would exceed the width
 *   (like `fold -w`).
 * - mode 'whitespace': break after the last whitespace character within the
 *   width; when the piece has no whitespace, break at the width (like `fold -s`).
 *
 * A user-perceived character (grapheme cluster) is never split. When a wide
 * character would cross the width, the break comes before it. A character wider
 * than the width is put on a line by itself. Whitespace at a break is kept (FR-7-4).
 */
export function wrapLine(line: string, options: WrapOptions): string[] {
	const cells: Cell[] = splitGraphemes(line).map(text => ({
		text,
		width: unitWidth(text, options.unit),
		space: isUnicodeWhitespace(text),
	}));

	const result: string[] = [];
	let start = 0;
	while (start < cells.length) {
		let used = 0;
		let end = start;
		while (end < cells.length && (end === start || used + cells[end].width <= options.width)) {
			used += cells[end].width;
			end++;
		}

		if (end < cells.length && options.mode === 'whitespace') {
			// Break after the last whitespace in this piece, if there is one
			// (but not if it is the first character, which would make no progress).
			for (let i = end - 1; i > start; i--) {
				if (cells[i].space) {
					end = i + 1;
					break;
				}
			}
		}

		result.push(cells.slice(start, end).map(c => c.text).join(''));
		start = end;
	}
	return result.length > 0 ? result : [line];
}

/** Wraps every line that is longer than the width; shorter lines stay as they are (FR-7). */
export function wrapLines(lines: readonly string[], options: WrapOptions): string[] {
	const result: string[] = [];
	for (const line of lines) result.push(...wrapLine(line, options));
	return result;
}
