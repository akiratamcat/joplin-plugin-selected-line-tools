import { COLLATION_LOCALE, compareCodePoints, createAscendingComparator } from '../../src/core/compare';
import { SortOptions } from '../../src/core/types';

const unicode: SortOptions = { mode: 'unicode', ignoreCase: false, numeric: false };

describe('compareCodePoints', () => {
	test('orders by code point, not by UTF-16 code unit', () => {
		// U+1F600 (surrogate pair D83D DE00) must come after U+FF5E.
		expect(compareCodePoints('～', '😀')).toBeLessThan(0);
		expect('😀' < '～').toBe(true); // the built-in operator gets this wrong
	});

	test('matches UTF-8 byte order', () => {
		const words = ['z', 'A', 'a', 'é', '😀', '�', 'あ', '', 'ab', 'a\u0000'];
		const byBytes = [...words].sort((x, y) => Buffer.compare(Buffer.from(x, 'utf8'), Buffer.from(y, 'utf8')));
		expect([...words].sort(compareCodePoints)).toEqual(byBytes);
	});

	test('a prefix sorts first', () => {
		expect(compareCodePoints('ab', 'abc')).toBeLessThan(0);
		expect(compareCodePoints('abc', 'ab')).toBeGreaterThan(0);
		expect(compareCodePoints('abc', 'abc')).toBe(0);
	});
});

describe('Unicode collation', () => {
	test('the collation locale resolves as requested (not the OS default)', () => {
		expect(new Intl.Collator(COLLATION_LOCALE).resolvedOptions().locale).toBe(COLLATION_LOCALE);
	});

	test('uses the language-independent order (Latin, Greek, Cyrillic, kana, CJK)', () => {
		const words = ['漢', 'я', 'あ', 'Ω', 'z'];
		expect([...words].sort(createAscendingComparator(unicode))).toEqual(['z', 'Ω', 'я', 'あ', '漢']);
	});

	test('case and accents sort next to the base letter', () => {
		const words = ['b', 'É', 'A', 'e', 'a'];
		expect([...words].sort(createAscendingComparator(unicode))).toEqual(['a', 'A', 'b', 'e', 'É']);
	});

	test('ignoreCase: equal-by-collation lines fall back to code point order (FR-1-4)', () => {
		const cmp = createAscendingComparator({ ...unicode, ignoreCase: true });
		expect(cmp('A', 'a')).toBeLessThan(0); // 'A' (U+0041) < 'a' (U+0061)
		expect(cmp('a', 'A')).toBeGreaterThan(0);
		expect(cmp('a', 'b')).toBeLessThan(0);
	});

	test('ignoreCase keeps accent differences', () => {
		const cmp = createAscendingComparator({ ...unicode, ignoreCase: true });
		expect([...['é', 'E', 'e']].sort(cmp)).toEqual(['E', 'e', 'é']);
	});

	test('numeric compares digit sequences as numbers', () => {
		const words = ['item10', 'item2', 'item1'];
		expect([...words].sort(createAscendingComparator({ ...unicode, numeric: true }))).toEqual(['item1', 'item2', 'item10']);
		expect([...words].sort(createAscendingComparator(unicode))).toEqual(['item1', 'item10', 'item2']);
	});

	test('numeric does not treat kanji numerals as numbers', () => {
		const cmp = createAscendingComparator({ ...unicode, numeric: true });
		expect(cmp('十', '9')).toBeGreaterThan(0);
		expect(cmp('十', '10')).not.toBe(0);
	});

	test('result is a total order: only identical strings compare equal', () => {
		const cmp = createAscendingComparator({ ...unicode, ignoreCase: true, numeric: true });
		expect(cmp('item01', 'item1')).not.toBe(0);
		expect(cmp('é', 'é')).not.toBe(0); // NFC vs NFD
		expect(cmp('same', 'same')).toBe(0);
	});
});

describe('code point mode', () => {
	test('ignores ignoreCase and numeric (I-06)', () => {
		const cmp = createAscendingComparator({ mode: 'codepoint', ignoreCase: true, numeric: true });
		expect([...['b', 'a', 'B', 'item10', 'item2']].sort(cmp)).toEqual(['B', 'a', 'b', 'item10', 'item2']);
	});
});
