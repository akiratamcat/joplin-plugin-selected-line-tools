// Line operations (requirements FR-1 to FR-7, design 6.4).
// Every function returns a new array and never changes its input.

import { createLineComparator } from './compare';
import { LineOperationRequest, SortOptions, WhitespaceSet } from './types';
import { trimLeadingWhitespace, trimTrailingWhitespace } from './whitespace';
import { joinLines, wrapLines } from './wrap';

export function sortLines(lines: readonly string[], options: SortOptions, descending: boolean): string[] {
	return [...lines].sort(createLineComparator(options, descending));
}

/** Keeps the first of each run of identical adjacent lines, like `uniq` (FR-3). */
export function removeAdjacentDuplicates(lines: readonly string[]): string[] {
	const result: string[] = [];
	for (const line of lines) {
		// Exact match: identical UTF-16 code units, i.e. identical UTF-8 bytes (FR-3-2).
		if (result.length === 0 || result[result.length - 1] !== line) result.push(line);
	}
	return result;
}

export function trimLeading(lines: readonly string[], set: WhitespaceSet): string[] {
	return lines.map(line => trimLeadingWhitespace(line, set));
}

export function trimTrailing(lines: readonly string[], set: WhitespaceSet): string[] {
	return lines.map(line => trimTrailingWhitespace(line, set));
}

export function applyOperation(lines: readonly string[], request: LineOperationRequest): string[] {
	switch (request.operation) {
	case 'sortAscending': return sortLines(lines, request.sort, false);
	case 'sortDescending': return sortLines(lines, request.sort, true);
	case 'uniq': return removeAdjacentDuplicates(lines);
	case 'trimLeading': return trimLeading(lines, request.whitespace);
	case 'trimTrailing': return trimTrailing(lines, request.whitespace);
	case 'join': return joinLines(lines, request.join);
	case 'wrap': return wrapLines(lines, request.wrap);
	default: {
		const unknown: never = request.operation;
		throw new Error(`Unknown line operation: ${String(unknown)}`);
	}
	}
}

export function linesEqual(a: readonly string[], b: readonly string[]): boolean {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) {
		if (a[i] !== b[i]) return false;
	}
	return true;
}
