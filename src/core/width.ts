// Character widths for "wrap selected lines at the set width" (requirements FR-7-1, FR-7-2, design 6.5).

import { EAST_ASIAN_WIDE_RANGES } from './eastAsianWide';
import { WrapUnit } from './types';

/** True when the code point's East_Asian_Width is F or W (binary search over the generated ranges). */
export function isEastAsianWide(codePoint: number): boolean {
	let low = 0;
	let high = EAST_ASIAN_WIDE_RANGES.length / 2 - 1;
	while (low <= high) {
		const mid = (low + high) >> 1;
		const start = EAST_ASIAN_WIDE_RANGES[mid * 2];
		const end = EAST_ASIAN_WIDE_RANGES[mid * 2 + 1];
		if (codePoint < start) high = mid - 1;
		else if (codePoint > end) low = mid + 1;
		else return true;
	}
	return false;
}

// Non-spacing marks, enclosing marks and format characters (such as ZWJ,
// ZWSP and variation selectors) take no width of their own.
const ZERO_WIDTH = /^[\p{Mn}\p{Me}\p{Cf}]$/u;
const REGIONAL_INDICATOR = /^\p{Regional_Indicator}$/u;
const EMOJI_PRESENTATION_SELECTOR = 0xfe0f;

/** Width of one code point in the half-width equivalent unit: 0, 1 or 2 (I-24). */
export function codePointWidth(codePoint: number): number {
	const char = String.fromCodePoint(codePoint);
	if (ZERO_WIDTH.test(char)) return 0;
	return isEastAsianWide(codePoint) ? 2 : 1;
}

/**
 * Width of one grapheme cluster (one user-perceived character) in the half-width
 * equivalent unit. It is the largest width of its code points, so an emoji ZWJ
 * sequence counts as 2. An emoji presentation selector (U+FE0F) or a flag (a
 * pair of regional indicators) also makes the cluster 2 wide. Ambiguous (A)
 * characters count as 1 and a tab counts as 1 (I-24).
 */
export function graphemeWidth(grapheme: string): number {
	let width = 0;
	let regionalIndicators = 0;
	for (const char of grapheme) {
		const codePoint = char.codePointAt(0) as number;
		if (codePoint === EMOJI_PRESENTATION_SELECTOR) width = Math.max(width, 2);
		if (REGIONAL_INDICATOR.test(char)) regionalIndicators++;
		width = Math.max(width, codePointWidth(codePoint));
	}
	if (regionalIndicators >= 2) width = Math.max(width, 2);
	return width;
}

let segmenter: Intl.Segmenter | null = null;

/** Splits a line into grapheme clusters, so that no user-perceived character is split (FR-7-2). */
export function splitGraphemes(line: string): string[] {
	if (!segmenter) segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
	return Array.from(segmenter.segment(line), s => s.segment);
}

/** Width of one grapheme cluster in the chosen unit (ST-11). */
export function unitWidth(grapheme: string, unit: WrapUnit): number {
	return unit === 'grapheme' ? 1 : graphemeWidth(grapheme);
}
