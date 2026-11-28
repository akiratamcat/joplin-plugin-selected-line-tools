// Decides which lines an operation applies to (requirements FR-0, design 6.1).

export interface SelRange {
	from: number;
	to: number;
}

/** Line numbers are 1-based and inclusive. */
export interface TargetLines {
	firstLine: number;
	lastLine: number;
}

/**
 * Returns the lines touched by the selection, or null when nothing should be done.
 *
 * - More than one selection range (multi-cursor, rectangular selection): null (FR-0-4).
 * - Empty selection (cursor only): null (FR-0-3).
 * - Every line that is even partly selected is a target (FR-0-1).
 * - If the selection ends at column 0 of a line, that line is not a target,
 *   because none of its characters are selected (FR-0-2).
 *
 * Document positions are accessed through callbacks so this can be tested
 * without CodeMirror.
 */
export function resolveTargetLines(
	ranges: readonly SelRange[],
	lineNumberAt: (pos: number) => number,
	lineStart: (lineNumber: number) => number,
): TargetLines | null {
	if (ranges.length !== 1) return null;

	const from = Math.min(ranges[0].from, ranges[0].to);
	const to = Math.max(ranges[0].from, ranges[0].to);
	if (from === to) return null;

	const firstLine = lineNumberAt(from);
	let lastLine = lineNumberAt(to);
	if (lastLine > firstLine && to === lineStart(lastLine)) lastLine -= 1;

	return { firstLine, lastLine };
}
