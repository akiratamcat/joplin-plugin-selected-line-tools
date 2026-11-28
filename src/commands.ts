// The plugin commands and their menu items (design 4.1, 4.3).

import { PLUGIN_PREFIX } from './constants';
import { LineOperation } from './core/types';

/** Commands in the same group are added to the right-click menu together (ST-5 to ST-9). */
export type ContextMenuGroup = 'sort' | 'uniq' | 'trim' | 'join' | 'wrap';

export interface CommandDefinition {
	name: string;
	/** English label. Also the msgid in locales/*.po. */
	label: string;
	operation: LineOperation;
	contextMenuGroup: ContextMenuGroup;
}

export const COMMANDS: readonly CommandDefinition[] = [
	{ name: `${PLUGIN_PREFIX}.sortAscending`, label: 'Sort selected lines (ascending)', operation: 'sortAscending', contextMenuGroup: 'sort' },
	{ name: `${PLUGIN_PREFIX}.sortDescending`, label: 'Sort selected lines (descending)', operation: 'sortDescending', contextMenuGroup: 'sort' },
	{ name: `${PLUGIN_PREFIX}.removeAdjacentDuplicates`, label: 'Remove adjacent duplicate lines', operation: 'uniq', contextMenuGroup: 'uniq' },
	{ name: `${PLUGIN_PREFIX}.trimLeading`, label: 'Remove leading whitespace', operation: 'trimLeading', contextMenuGroup: 'trim' },
	{ name: `${PLUGIN_PREFIX}.trimTrailing`, label: 'Remove trailing whitespace', operation: 'trimTrailing', contextMenuGroup: 'trim' },
	{ name: `${PLUGIN_PREFIX}.join`, label: 'Join selected lines', operation: 'join', contextMenuGroup: 'join' },
	{ name: `${PLUGIN_PREFIX}.wrap`, label: 'Wrap selected lines at the set width', operation: 'wrap', contextMenuGroup: 'wrap' },
];

/**
 * Menu items for the Edit menu (joplin.views.menus.create()).
 *
 * Every item must have a commandName. Joplin desktop (3.7) builds plugin menus
 * from commandName only and ignores `type`, so `{ type: 'separator' }` is
 * treated as an unknown command, the menu bar fails to build, and Joplin falls
 * back to Electron's default menu (File / Edit / View / Window).
 * See docs/research/2026-11-28_joplin-api-investigation.md (RS-2).
 */
export function buildMenuItems(): { commandName: string }[] {
	return COMMANDS.map(command => ({ commandName: command.name }));
}

/** Which command groups the user added to the right-click menu (ST-5 to ST-9). */
export type ContextMenuSettings = Record<ContextMenuGroup, boolean>;

export const DEFAULT_CONTEXT_MENU_SETTINGS: ContextMenuSettings = { sort: false, uniq: false, trim: false, join: false, wrap: false };

/** The commands to add to the editor's right-click menu, in menu order. */
export function contextMenuCommands(settings: ContextMenuSettings): CommandDefinition[] {
	return COMMANDS.filter(command => settings[command.contextMenuGroup]);
}

/**
 * Commands are enabled only while the Markdown editor is shown for a single,
 * writable note (I-11). The names come from Joplin's when-clause context;
 * see docs/research/2026-11-28_joplin-api-investigation.md (RS-3).
 */
export const ENABLED_CONDITION = 'oneNoteSelected && markdownEditorPaneVisible && !noteIsReadOnly';
