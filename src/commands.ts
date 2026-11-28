// The five plugin commands (design 4.1).

import { PLUGIN_PREFIX } from './constants';
import { LineOperation } from './core/types';

export interface CommandDefinition {
	name: string;
	/** English label. Also the msgid in src/locales/*.po. */
	label: string;
	operation: LineOperation;
	/** Commands in different groups are separated in the menus. */
	group: number;
}

export const COMMANDS: readonly CommandDefinition[] = [
	{ name: `${PLUGIN_PREFIX}.sortAscending`, label: 'Sort selected lines (ascending)', operation: 'sortAscending', group: 1 },
	{ name: `${PLUGIN_PREFIX}.sortDescending`, label: 'Sort selected lines (descending)', operation: 'sortDescending', group: 1 },
	{ name: `${PLUGIN_PREFIX}.removeAdjacentDuplicates`, label: 'Remove adjacent duplicate lines', operation: 'uniq', group: 2 },
	{ name: `${PLUGIN_PREFIX}.trimLeading`, label: 'Remove leading whitespace', operation: 'trimLeading', group: 3 },
	{ name: `${PLUGIN_PREFIX}.trimTrailing`, label: 'Remove trailing whitespace', operation: 'trimTrailing', group: 3 },
];

/**
 * Commands are enabled only while the Markdown editor is shown for a single,
 * writable note (I-11). The names come from Joplin's when-clause context;
 * see docs/research/2026-11-28_joplin-api-investigation.md (RS-3).
 */
export const ENABLED_CONDITION = 'oneNoteSelected && markdownEditorPaneVisible && !noteIsReadOnly';
