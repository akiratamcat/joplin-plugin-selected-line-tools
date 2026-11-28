// Comparison functions for sorting (requirements FR-1-2 to FR-1-4, design 6.2).

import { SortOptions } from './types';

/**
 * Locale used for "Unicode collation".
 *
 * `'und'` cannot be used: V8 resolves it to the OS default locale (for example
 * `ja-JP`), whose tailoring is language-specific. CLDR has no tailoring for
 * `en`, so `en` gives the language-independent root collation order.
 * See docs/research/2026-11-28_joplin-api-investigation.md (RS-6).
 */
export const COLLATION_LOCALE = 'en';

export type Comparator = (a: string, b: string) => number;

/**
 * Compares strings by Unicode code point, which gives the same order as
 * comparing their UTF-8 bytes (`LC_ALL=C sort`).
 *
 * The built-in `<` compares UTF-16 code units, which puts characters at
 * U+10000 and above before U+E000..U+FFFF, so it cannot be used.
 */
export function compareCodePoints(a: string, b: string): number {
	if (a === b) return 0;
	const length = Math.min(a.length, b.length);
	let i = 0;
	while (i < length) {
		const ca = a.codePointAt(i) as number;
		const cb = b.codePointAt(i) as number;
		if (ca !== cb) return ca < cb ? -1 : 1;
		// Equal code points use the same number of code units in both strings.
		i += ca > 0xffff ? 2 : 1;
	}
	if (a.length === b.length) return 0;
	return a.length < b.length ? -1 : 1;
}

/**
 * Returns the ascending comparator for the given options.
 *
 * Lines that the primary comparison considers equal are compared again by
 * code point, like the last-resort comparison of `sort`. The result is a total
 * order, so the output is deterministic and descending order is exactly the
 * reverse of ascending order (FR-1-4).
 */
export function createAscendingComparator(options: SortOptions): Comparator {
	if (options.mode === 'codepoint') return compareCodePoints;

	const collator = new Intl.Collator(COLLATION_LOCALE, {
		usage: 'sort',
		// 'accent' ignores case differences but keeps accent differences.
		sensitivity: options.ignoreCase ? 'accent' : 'variant',
		numeric: options.numeric,
		ignorePunctuation: false,
	});
	return (a, b) => collator.compare(a, b) || compareCodePoints(a, b);
}

/** Returns the comparator for the given direction (FR-1, FR-2). */
export function createLineComparator(options: SortOptions, descending: boolean): Comparator {
	const ascending = createAscendingComparator(options);
	return descending ? (a, b) => ascending(b, a) : ascending;
}
