// Shared types for the pure text-processing core.
// Nothing in src/core/ may depend on Joplin or CodeMirror (design 1. P-1).

export type LineOperation =
	| 'sortAscending'
	| 'sortDescending'
	| 'uniq'
	| 'trimLeading'
	| 'trimTrailing'
	| 'join'
	| 'wrap';

export const LINE_OPERATIONS: readonly LineOperation[] = [
	'sortAscending',
	'sortDescending',
	'uniq',
	'trimLeading',
	'trimTrailing',
	'join',
	'wrap',
];

/** ST-1: comparison method used by the sort operations. */
export type SortMode = 'unicode' | 'codepoint';

/** ST-4: which characters count as whitespace for the trim operations. */
export type WhitespaceSet = 'unicode' | 'ascii';

/** ST-12: what to put between lines when joining them. */
export type JoinSeparator = 'space' | 'none' | 'bar';

/** ST-11: how to count the width when wrapping. */
export type WrapUnit = 'halfWidth' | 'grapheme';

/** ST-13: where to break when wrapping. */
export type WrapMode = 'width' | 'whitespace';

export interface SortOptions {
	mode: SortMode;
	/** ST-2. Used only when mode is 'unicode'. */
	ignoreCase: boolean;
	/** ST-3. Used only when mode is 'unicode'. */
	numeric: boolean;
}

export interface JoinOptions {
	separator: JoinSeparator;
}

export interface WrapOptions {
	/** ST-10. An integer, 1 or more. */
	width: number;
	unit: WrapUnit;
	mode: WrapMode;
}

/** Settings that affect how an operation behaves. */
export interface OperationSettings {
	sort: SortOptions;
	whitespace: WhitespaceSet;
	join: JoinOptions;
	wrap: WrapOptions;
}

/** The request sent from the plugin to the editor content script (design 4.2). */
export interface LineOperationRequest extends OperationSettings {
	operation: LineOperation;
}

export const DEFAULT_SETTINGS: OperationSettings = {
	sort: { mode: 'unicode', ignoreCase: false, numeric: false },
	whitespace: 'unicode',
	join: { separator: 'space' },
	wrap: { width: 80, unit: 'halfWidth', mode: 'width' },
};

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

export const isWrapWidth = (value: unknown): value is number =>
	typeof value === 'number' && Number.isInteger(value) && value >= 1;

/** Validates a request that crossed the plugin / content script boundary. */
export function isLineOperationRequest(value: unknown): value is LineOperationRequest {
	if (!isObject(value)) return false;
	const { operation, sort, whitespace, join, wrap } = value;
	if (LINE_OPERATIONS.indexOf(operation as LineOperation) < 0) return false;
	if (whitespace !== 'unicode' && whitespace !== 'ascii') return false;
	if (!isObject(sort)) return false;
	if (sort.mode !== 'unicode' && sort.mode !== 'codepoint') return false;
	if (typeof sort.ignoreCase !== 'boolean' || typeof sort.numeric !== 'boolean') return false;
	if (!isObject(join)) return false;
	if (join.separator !== 'space' && join.separator !== 'none' && join.separator !== 'bar') return false;
	if (!isObject(wrap)) return false;
	if (!isWrapWidth(wrap.width)) return false;
	if (wrap.unit !== 'halfWidth' && wrap.unit !== 'grapheme') return false;
	if (wrap.mode !== 'width' && wrap.mode !== 'whitespace') return false;
	return true;
}
