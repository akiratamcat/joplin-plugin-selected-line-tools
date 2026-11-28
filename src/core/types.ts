// Shared types for the pure text-processing core.
// Nothing in src/core/ may depend on Joplin or CodeMirror (design 1. P-1).

export type LineOperation =
	| 'sortAscending'
	| 'sortDescending'
	| 'uniq'
	| 'trimLeading'
	| 'trimTrailing';

export const LINE_OPERATIONS: readonly LineOperation[] = [
	'sortAscending',
	'sortDescending',
	'uniq',
	'trimLeading',
	'trimTrailing',
];

/** ST-1: comparison method used by the sort operations. */
export type SortMode = 'unicode' | 'codepoint';

/** ST-4: which characters count as whitespace for the trim operations. */
export type WhitespaceSet = 'unicode' | 'ascii';

export interface SortOptions {
	mode: SortMode;
	/** ST-2. Used only when mode is 'unicode'. */
	ignoreCase: boolean;
	/** ST-3. Used only when mode is 'unicode'. */
	numeric: boolean;
}

/** Settings that affect how an operation behaves. */
export interface OperationSettings {
	sort: SortOptions;
	whitespace: WhitespaceSet;
}

/** The request sent from the plugin to the editor content script (design 4.2). */
export interface LineOperationRequest extends OperationSettings {
	operation: LineOperation;
}

export const DEFAULT_SETTINGS: OperationSettings = {
	sort: { mode: 'unicode', ignoreCase: false, numeric: false },
	whitespace: 'unicode',
};

const isObject = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null;

/** Validates a request that crossed the plugin / content script boundary. */
export function isLineOperationRequest(value: unknown): value is LineOperationRequest {
	if (!isObject(value)) return false;
	const { operation, sort, whitespace } = value;
	if (LINE_OPERATIONS.indexOf(operation as LineOperation) < 0) return false;
	if (whitespace !== 'unicode' && whitespace !== 'ascii') return false;
	if (!isObject(sort)) return false;
	if (sort.mode !== 'unicode' && sort.mode !== 'codepoint') return false;
	if (typeof sort.ignoreCase !== 'boolean' || typeof sort.numeric !== 'boolean') return false;
	return true;
}
