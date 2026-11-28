import { applyOperation } from '../../src/core/operations';
import { DEFAULT_SETTINGS, isLineOperationRequest, LineOperationRequest, WrapOptions } from '../../src/core/types';
import { codePointWidth, graphemeWidth, isEastAsianWide, splitGraphemes } from '../../src/core/width';
import { joinLines, wrapLine, wrapLines } from '../../src/core/wrap';

describe('joinLines (FR-6)', () => {
	const lines = ['alpha', 'beta', '', '  gamma  '];

	test('one space between lines by default (ST-12)', () => {
		expect(DEFAULT_SETTINGS.join.separator).toBe('space');
		expect(joinLines(lines, { separator: 'space' })).toEqual(['alpha beta    gamma  ']);
	});

	test('no separator', () => {
		expect(joinLines(['日本', '語の', '文'], { separator: 'none' })).toEqual(['日本語の文']);
	});

	test('vertical bar', () => {
		expect(joinLines(['a', 'b', 'c'], { separator: 'bar' })).toEqual(['a|b|c']);
	});

	test('lines are not changed: whitespace and empty lines stay (FR-6-2, FR-6-3)', () => {
		expect(joinLines([' a ', '', ' b'], { separator: 'none' })).toEqual([' a  b']);
	});

	test('a single line is unchanged (FR-6-4)', () => {
		expect(joinLines(['only'], { separator: 'space' })).toEqual(['only']);
	});
});

describe('character widths (FR-7-1, I-24)', () => {
	test('East Asian Wide and Fullwidth count as 2', () => {
		for (const ch of ['あ', 'ア', '漢', '한', 'Ａ', '　', '😀']) expect(graphemeWidth(ch)).toBe(2);
	});

	test('narrow, half-width and ambiguous characters count as 1', () => {
		for (const ch of ['a', '1', ' ', '\t', 'ｱ', 'é', 'Ω', '○', '①', 'я']) expect(graphemeWidth(ch)).toBe(1);
	});

	test('zero-width characters count as 0', () => {
		expect(codePointWidth(0x0301)).toBe(0); // combining acute accent
		expect(codePointWidth(0x200b)).toBe(0); // zero width space
		expect(codePointWidth(0x200d)).toBe(0); // zero width joiner
	});

	test('clusters: combining marks, ZWJ emoji, flags, emoji presentation', () => {
		expect(graphemeWidth('é')).toBe(1);
		expect(graphemeWidth('👨‍👩‍👧')).toBe(2);
		expect(graphemeWidth('🇯🇵')).toBe(2);
		expect(graphemeWidth('❤️')).toBe(2);
	});

	test('range table lookup', () => {
		expect(isEastAsianWide(0x3042)).toBe(true);
		expect(isEastAsianWide(0x0041)).toBe(false);
		expect(isEastAsianWide(0x20bb7)).toBe(true); // 𠮷
	});

	test('graphemes are not split', () => {
		expect(splitGraphemes('aé👨‍👩‍👧🇯🇵')).toEqual(['a', 'é', '👨‍👩‍👧', '🇯🇵']);
	});
});

describe('wrapLine (FR-7)', () => {
	const fixed = (width: number, unit: WrapOptions['unit'] = 'halfWidth'): WrapOptions => ({ width, unit, mode: 'width' });
	const atSpace = (width: number, unit: WrapOptions['unit'] = 'halfWidth'): WrapOptions => ({ width, unit, mode: 'whitespace' });

	test('lines not longer than the width are unchanged', () => {
		expect(wrapLine('abcde', fixed(5))).toEqual(['abcde']);
		expect(wrapLine('', fixed(5))).toEqual(['']);
	});

	test('fixed width, like fold -w', () => {
		expect(wrapLine('abcdefghij', fixed(4))).toEqual(['abcd', 'efgh', 'ij']);
	});

	test('half-width equivalent: full-width characters count as 2', () => {
		expect(wrapLine('あいうえお', fixed(4))).toEqual(['あい', 'うえ', 'お']);
		expect(wrapLine('aあいう', fixed(4))).toEqual(['aあ', 'いう']);
	});

	test('a wide character crossing the width moves to the next line (FR-7-2)', () => {
		expect(wrapLine('abcあ', fixed(4))).toEqual(['abc', 'あ']);
	});

	test('a character wider than the width gets a line of its own', () => {
		expect(wrapLine('あい', fixed(1))).toEqual(['あ', 'い']);
	});

	test('Unicode characters: every character counts as 1', () => {
		expect(wrapLine('あいうえお', fixed(2, 'grapheme'))).toEqual(['あい', 'うえ', 'お']);
		expect(wrapLine('ééé', fixed(2, 'grapheme'))).toEqual(['éé', 'é']);
	});

	test('emoji sequences and surrogate pairs are never split (NFR-5)', () => {
		expect(wrapLine('👨‍👩‍👧👨‍👩‍👧👨‍👩‍👧', fixed(4))).toEqual(['👨‍👩‍👧👨‍👩‍👧', '👨‍👩‍👧']);
		expect(wrapLine('𠮷𠮷𠮷', fixed(2, 'grapheme'))).toEqual(['𠮷𠮷', '𠮷']);
	});

	test('whitespace mode breaks after the last whitespace, like fold -s; spaces are kept (FR-7-4)', () => {
		expect(wrapLine('the quick brown fox', atSpace(10))).toEqual(['the quick ', 'brown fox']);
		expect(wrapLine('one two three', atSpace(8))).toEqual(['one two ', 'three']);
	});

	test('whitespace mode falls back to the width when there is no whitespace', () => {
		expect(wrapLine('abcdefghij', atSpace(4))).toEqual(['abcd', 'efgh', 'ij']);
		expect(wrapLine('日本語の文章です', atSpace(6))).toEqual(['日本語', 'の文章', 'です']);
	});

	test('whitespace mode also breaks at a full-width space', () => {
		expect(wrapLine('日本　語の文', atSpace(8))).toEqual(['日本　', '語の文']);
	});

	test('tab counts as 1 (FR-7-5)', () => {
		expect(wrapLine('a\tb\tc', fixed(2))).toEqual(['a\t', 'b\t', 'c']);
	});
});

describe('wrapLines and applyOperation', () => {
	test('each line is wrapped separately', () => {
		expect(wrapLines(['abcdef', 'xy'], { width: 3, unit: 'halfWidth', mode: 'width' })).toEqual(['abc', 'def', 'xy']);
	});

	test('dispatches join and wrap', () => {
		const request = (operation: 'join' | 'wrap'): LineOperationRequest => ({
			operation, ...DEFAULT_SETTINGS, wrap: { width: 3, unit: 'halfWidth', mode: 'width' },
		});
		expect(applyOperation(['a', 'b'], request('join'))).toEqual(['a b']);
		expect(applyOperation(['abcdef'], request('wrap'))).toEqual(['abc', 'def']);
	});

	test('default wrap settings (I-26, I-23)', () => {
		expect(DEFAULT_SETTINGS.wrap).toEqual({ width: 80, unit: 'halfWidth', mode: 'width' });
	});

	test('request validation covers join and wrap', () => {
		const base = { operation: 'wrap', ...DEFAULT_SETTINGS };
		expect(isLineOperationRequest(base)).toBe(true);
		expect(isLineOperationRequest({ ...base, wrap: { ...DEFAULT_SETTINGS.wrap, width: 0 } })).toBe(false);
		expect(isLineOperationRequest({ ...base, wrap: { ...DEFAULT_SETTINGS.wrap, width: 2.5 } })).toBe(false);
		expect(isLineOperationRequest({ ...base, join: { separator: 'comma' } })).toBe(false);
		expect(isLineOperationRequest({ ...base, wrap: { ...DEFAULT_SETTINGS.wrap, mode: 'word' } })).toBe(false);
	});

	test('wraps 10,000 long lines within the target time (NFR-6)', () => {
		const lines = Array.from({ length: 10000 }, (_, i) => `行 ${i} の文章 mixed with English words 😀 ${'あ'.repeat(30)}`);
		const start = Date.now();
		wrapLines(lines, { width: 40, unit: 'halfWidth', mode: 'whitespace' });
		expect(Date.now() - start).toBeLessThan(3000);
	});
});
