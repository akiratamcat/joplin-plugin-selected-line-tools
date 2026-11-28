import { applyOperation, linesEqual, removeAdjacentDuplicates, sortLines, trimLeading, trimTrailing } from '../../src/core/operations';
import { DEFAULT_SETTINGS, isLineOperationRequest, LineOperation, LineOperationRequest, SortOptions } from '../../src/core/types';

const unicode: SortOptions = DEFAULT_SETTINGS.sort;
const request = (operation: LineOperation): LineOperationRequest => ({ operation, ...DEFAULT_SETTINGS });

describe('sortLines', () => {
	const mixed = ['りんご', 'banana', '', 'Apple', '😀 emoji', '# heading', 'apple', '10 items', '2 items', 'Äpple'];

	test('ascending sort of mixed-language lines; empty line first (FR-1-6)', () => {
		const sorted = sortLines(mixed, unicode, false);
		expect(sorted[0]).toBe('');
		expect(sorted.indexOf('apple')).toBeLessThan(sorted.indexOf('Apple'));
		// An accent difference outweighs a case difference.
		expect(sorted.indexOf('Apple')).toBeLessThan(sorted.indexOf('Äpple'));
		expect(sorted.indexOf('banana')).toBeLessThan(sorted.indexOf('りんご'));
	});

	test('descending is exactly the reverse of ascending (FR-2, FR-1-4)', () => {
		for (const options of [unicode, { ...unicode, ignoreCase: true, numeric: true }, { ...unicode, mode: 'codepoint' as const }]) {
			const withTies = [...mixed, 'APPLE', 'apple', 'item01', 'item1'];
			expect(sortLines(withTies, options, true)).toEqual(sortLines(withTies, options, false).reverse());
		}
	});

	test('does not change its input', () => {
		const input = ['b', 'a'];
		sortLines(input, unicode, false);
		expect(input).toEqual(['b', 'a']);
	});

	test('surrogate pairs are kept intact (NFR-5)', () => {
		// U+1F600 < U+20BB7
		expect(sortLines(['𠮷a', '😀b', 'a'], { ...unicode, mode: 'codepoint' }, false)).toEqual(['a', '😀b', '𠮷a']);
	});
});

describe('removeAdjacentDuplicates', () => {
	test('keeps the first line of each run, like uniq (FR-3)', () => {
		expect(removeAdjacentDuplicates(['a', 'a', 'b', 'b', 'b', 'a'])).toEqual(['a', 'b', 'a']);
	});

	test('non-adjacent duplicates are kept (FR-3-3)', () => {
		expect(removeAdjacentDuplicates(['a', 'b', 'a'])).toEqual(['a', 'b', 'a']);
	});

	test('runs of empty lines become one empty line', () => {
		expect(removeAdjacentDuplicates(['x', '', '', '', 'y'])).toEqual(['x', '', 'y']);
	});

	test('only exact matches are duplicates (FR-3-2)', () => {
		expect(removeAdjacentDuplicates(['a', 'A', 'a ', 'é', 'é'])).toEqual(['a', 'A', 'a ', 'é', 'é']);
	});
});

describe('trimLeading / trimTrailing', () => {
	const lines = [' \t　 text　 \t', '​keep﻿', '   ', 'no-space', ' em'];

	test('unicode whitespace (FR-4, FR-5, FR-5-1)', () => {
		expect(trimLeading(lines, 'unicode')).toEqual(['text　 \t', '​keep﻿', '', 'no-space', 'em']);
		expect(trimTrailing(lines, 'unicode')).toEqual([' \t　 text', '​keep﻿', '', 'no-space', ' em']);
	});

	test('ascii whitespace only removes spaces and tabs', () => {
		expect(trimLeading(lines, 'ascii')).toEqual(['　 text　 \t', '​keep﻿', '', 'no-space', ' em']);
		expect(trimTrailing(lines, 'ascii')).toEqual([' \t　 text　', '​keep﻿', '', 'no-space', ' em']);
	});

	test('zero width space and BOM are not removed (FR-5-2)', () => {
		expect(trimLeading(['​ a'], 'unicode')).toEqual(['​ a']);
		expect(trimTrailing(['a ﻿'], 'unicode')).toEqual(['a ﻿']);
	});

	test('whitespace-only lines become empty (FR-5-3)', () => {
		expect(trimTrailing(['\t 　'], 'unicode')).toEqual(['']);
	});
});

describe('applyOperation', () => {
	test('dispatches each operation', () => {
		expect(applyOperation(['b', 'a'], request('sortAscending'))).toEqual(['a', 'b']);
		expect(applyOperation(['a', 'b'], request('sortDescending'))).toEqual(['b', 'a']);
		expect(applyOperation(['a', 'a'], request('uniq'))).toEqual(['a']);
		expect(applyOperation([' a '], request('trimLeading'))).toEqual(['a ']);
		expect(applyOperation([' a '], request('trimTrailing'))).toEqual([' a']);
	});

	test('a single line is unchanged by sort and uniq (FR-0-5)', () => {
		expect(linesEqual(applyOperation(['x'], request('sortAscending')), ['x'])).toBe(true);
		expect(linesEqual(applyOperation(['x'], request('uniq')), ['x'])).toBe(true);
	});

	test('sorts 10,000 lines within the target time (NFR-6)', () => {
		const lines = Array.from({ length: 10000 }, (_, i) => `行 ${(i * 7919) % 10000} line ${i % 97} Ünïcödé`);
		const start = Date.now();
		applyOperation(lines, { ...request('sortAscending'), sort: { mode: 'unicode', ignoreCase: true, numeric: true } });
		expect(Date.now() - start).toBeLessThan(1000);
	});
});

describe('linesEqual', () => {
	test('compares length and contents', () => {
		expect(linesEqual(['a'], ['a'])).toBe(true);
		expect(linesEqual(['a'], ['a', 'b'])).toBe(false);
		expect(linesEqual(['a'], ['b'])).toBe(false);
	});
});

describe('isLineOperationRequest', () => {
	test('accepts a valid request', () => {
		expect(isLineOperationRequest(request('uniq'))).toBe(true);
	});

	test('rejects invalid values', () => {
		expect(isLineOperationRequest(null)).toBe(false);
		expect(isLineOperationRequest({ ...request('uniq'), operation: 'shuffle' })).toBe(false);
		expect(isLineOperationRequest({ ...request('uniq'), whitespace: 'all' })).toBe(false);
		expect(isLineOperationRequest({ ...request('uniq'), sort: { mode: 'unicode' } })).toBe(false);
	});
});
