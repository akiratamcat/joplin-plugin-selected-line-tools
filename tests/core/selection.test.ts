import { resolveTargetLines, SelRange } from '../../src/core/selection';

/** Minimal document model: line starts for a text split on "\n". */
function makeDoc(text: string) {
	const starts = [0];
	for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
	const lineNumberAt = (pos: number) => {
		let n = 0;
		while (n + 1 < starts.length && starts[n + 1] <= pos) n++;
		return n + 1;
	};
	const lineStart = (lineNumber: number) => starts[lineNumber - 1];
	return { lineNumberAt, lineStart };
}

// Line 1: "aaa" (0-3), line 2: "bbb" (4-7), line 3: "ccc" (8-11), no final newline.
const TEXT = 'aaa\nbbb\nccc';
const doc = makeDoc(TEXT);
const resolve = (...ranges: SelRange[]) => resolveTargetLines(ranges, doc.lineNumberAt, doc.lineStart);

describe('resolveTargetLines', () => {
	test('empty selection does nothing (FR-0-3)', () => {
		expect(resolve({ from: 5, to: 5 })).toBeNull();
	});

	test('multiple selection ranges do nothing (FR-0-4)', () => {
		expect(resolve({ from: 0, to: 3 }, { from: 4, to: 7 })).toBeNull();
	});

	test('no ranges does nothing', () => {
		expect(resolve()).toBeNull();
	});

	test('whole lines with their line breaks', () => {
		expect(resolve({ from: 0, to: 8 })).toEqual({ firstLine: 1, lastLine: 2 });
	});

	test('selection ending at column 0 excludes that line (FR-0-2)', () => {
		expect(resolve({ from: 0, to: 4 })).toEqual({ firstLine: 1, lastLine: 1 });
	});

	test('selection starting and ending mid-line includes both lines (FR-0-1)', () => {
		expect(resolve({ from: 1, to: 6 })).toEqual({ firstLine: 1, lastLine: 2 });
	});

	test('selection starting at the end of a line includes that line (FR-0-1)', () => {
		expect(resolve({ from: 3, to: 11 })).toEqual({ firstLine: 1, lastLine: 3 });
	});

	test('selection inside a single line targets that line', () => {
		expect(resolve({ from: 5, to: 6 })).toEqual({ firstLine: 2, lastLine: 2 });
	});

	test('selection of only the line break targets the line before it', () => {
		expect(resolve({ from: 3, to: 4 })).toEqual({ firstLine: 1, lastLine: 1 });
	});

	test('last line of the document without a line break (FR-0-1)', () => {
		expect(resolve({ from: 4, to: 11 })).toEqual({ firstLine: 2, lastLine: 3 });
	});

	test('backward selection is handled like a forward one', () => {
		expect(resolve({ from: 8, to: 0 })).toEqual({ firstLine: 1, lastLine: 2 });
	});

	test('selection ending at column 0 of an empty last line', () => {
		const d = makeDoc('aaa\nbbb\n');
		expect(resolveTargetLines([{ from: 0, to: 8 }], d.lineNumberAt, d.lineStart)).toEqual({ firstLine: 1, lastLine: 2 });
	});
});
