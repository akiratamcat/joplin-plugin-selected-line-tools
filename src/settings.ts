// Plugin settings ST-1 to ST-7 (requirements 6, design 7).
// Joplin shows the settings in the order they are registered here.

import joplin from 'api';
import { SettingItemType } from 'api/types';
import { ContextMenuSettings, DEFAULT_CONTEXT_MENU_SETTINGS } from './commands';
import { PLUGIN_NAME, PLUGIN_PREFIX } from './constants';
import { DEFAULT_SETTINGS, OperationSettings, SortMode, WhitespaceSet } from './core/types';
import { _ } from './i18n';

const SECTION = PLUGIN_PREFIX;

export const SETTING_KEYS = {
	contextMenuSort: `${PLUGIN_PREFIX}.contextMenuSort`,
	sortMode: `${PLUGIN_PREFIX}.sortMode`,
	sortIgnoreCase: `${PLUGIN_PREFIX}.sortIgnoreCase`,
	sortNumeric: `${PLUGIN_PREFIX}.sortNumeric`,
	contextMenuUniq: `${PLUGIN_PREFIX}.contextMenuUniq`,
	contextMenuTrim: `${PLUGIN_PREFIX}.contextMenuTrim`,
	whitespace: `${PLUGIN_PREFIX}.whitespace`,
} as const;

export async function registerSettings(): Promise<void> {
	await joplin.settings.registerSection(SECTION, {
		// The plugin's name is not translated.
		label: PLUGIN_NAME,
		iconName: 'fas fa-sort-alpha-down',
		description: _('Settings for the operations on the selected lines.'),
	});

	await joplin.settings.registerSettings({
		[SETTING_KEYS.contextMenuSort]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_CONTEXT_MENU_SETTINGS.sort,
			label: _('Sort: add "Sort selected lines (ascending)" and "Sort selected lines (descending)" to the right-click menu'),
		},
		[SETTING_KEYS.sortMode]: {
			section: SECTION,
			public: true,
			type: SettingItemType.String,
			isEnum: true,
			value: DEFAULT_SETTINGS.sort.mode,
			options: {
				unicode: _('Unicode collation (language-independent)'),
				codepoint: _('Code point order (same as LC_ALL=C sort)'),
			},
			label: _('Sort: comparison method'),
		},
		[SETTING_KEYS.sortIgnoreCase]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_SETTINGS.sort.ignoreCase,
			label: _('Sort: ignore case'),
			description: _('Applies only to Unicode collation.'),
		},
		[SETTING_KEYS.sortNumeric]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_SETTINGS.sort.numeric,
			label: _('Sort: compare digit sequences as numbers'),
			description: _('Applies only to Unicode collation. For example, item2 is placed before item10.'),
		},
		[SETTING_KEYS.contextMenuUniq]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_CONTEXT_MENU_SETTINGS.uniq,
			label: _('Remove adjacent duplicate lines: add it to the right-click menu'),
		},
		[SETTING_KEYS.contextMenuTrim]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_CONTEXT_MENU_SETTINGS.trim,
			label: _('Remove whitespace: add "Remove leading whitespace" and "Remove trailing whitespace" to the right-click menu'),
		},
		[SETTING_KEYS.whitespace]: {
			section: SECTION,
			public: true,
			type: SettingItemType.String,
			isEnum: true,
			value: DEFAULT_SETTINGS.whitespace,
			options: {
				unicode: _('All Unicode whitespace (including full-width space)'),
				ascii: _('Space and tab only'),
			},
			label: _('Whitespace to remove'),
			description: _('Used by "Remove leading whitespace" and "Remove trailing whitespace".'),
		},
	});
}

/** Reads the settings on every run so that changes apply from the next run. */
export async function readSettings(): Promise<OperationSettings> {
	const values = await joplin.settings.values([
		SETTING_KEYS.sortMode,
		SETTING_KEYS.sortIgnoreCase,
		SETTING_KEYS.sortNumeric,
		SETTING_KEYS.whitespace,
	]);
	return normalizeSettings(values);
}

/** Reads ST-5 to ST-7 on every right-click so that changes apply at once. */
export async function readContextMenuSettings(): Promise<ContextMenuSettings> {
	const values = await joplin.settings.values([
		SETTING_KEYS.contextMenuSort,
		SETTING_KEYS.contextMenuUniq,
		SETTING_KEYS.contextMenuTrim,
	]);
	return {
		sort: values[SETTING_KEYS.contextMenuSort] === true,
		uniq: values[SETTING_KEYS.contextMenuUniq] === true,
		trim: values[SETTING_KEYS.contextMenuTrim] === true,
	};
}

export function normalizeSettings(values: Record<string, unknown>): OperationSettings {
	const mode = values[SETTING_KEYS.sortMode];
	const whitespace = values[SETTING_KEYS.whitespace];
	const ignoreCase = values[SETTING_KEYS.sortIgnoreCase];
	const numeric = values[SETTING_KEYS.sortNumeric];
	return {
		sort: {
			mode: mode === 'unicode' || mode === 'codepoint' ? mode as SortMode : DEFAULT_SETTINGS.sort.mode,
			ignoreCase: typeof ignoreCase === 'boolean' ? ignoreCase : DEFAULT_SETTINGS.sort.ignoreCase,
			numeric: typeof numeric === 'boolean' ? numeric : DEFAULT_SETTINGS.sort.numeric,
		},
		whitespace: whitespace === 'unicode' || whitespace === 'ascii' ? whitespace as WhitespaceSet : DEFAULT_SETTINGS.whitespace,
	};
}
