// Plugin settings ST-1 to ST-13 (requirements 6, design 7).
// Joplin shows the settings in the order they are registered here.

import joplin from 'api';
import { SettingItemType } from 'api/types';
import { ContextMenuSettings, DEFAULT_CONTEXT_MENU_SETTINGS } from './commands';
import { PLUGIN_NAME, PLUGIN_PREFIX } from './constants';
import { DEFAULT_SETTINGS, isWrapWidth, JoinSeparator, OperationSettings, SortMode, WhitespaceSet, WrapMode, WrapUnit } from './core/types';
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
	contextMenuJoin: `${PLUGIN_PREFIX}.contextMenuJoin`,
	joinSeparator: `${PLUGIN_PREFIX}.joinSeparator`,
	contextMenuWrap: `${PLUGIN_PREFIX}.contextMenuWrap`,
	wrapWidth: `${PLUGIN_PREFIX}.wrapWidth`,
	wrapUnit: `${PLUGIN_PREFIX}.wrapUnit`,
	wrapMode: `${PLUGIN_PREFIX}.wrapMode`,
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
		[SETTING_KEYS.contextMenuJoin]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_CONTEXT_MENU_SETTINGS.join,
			label: _('Join selected lines: add it to the right-click menu'),
		},
		[SETTING_KEYS.joinSeparator]: {
			section: SECTION,
			public: true,
			type: SettingItemType.String,
			isEnum: true,
			value: DEFAULT_SETTINGS.join.separator,
			options: {
				space: _('One space'),
				none: _('None'),
				bar: _('One vertical bar (|)'),
			},
			label: _('Join: separator between lines'),
		},
		[SETTING_KEYS.contextMenuWrap]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Bool,
			value: DEFAULT_CONTEXT_MENU_SETTINGS.wrap,
			label: _('Wrap selected lines at the set width: add it to the right-click menu'),
		},
		[SETTING_KEYS.wrapWidth]: {
			section: SECTION,
			public: true,
			type: SettingItemType.Int,
			value: DEFAULT_SETTINGS.wrap.width,
			minimum: 1,
			step: 1,
			label: _('Wrap: width'),
			description: _('The length of each line after wrapping, counted as chosen below.'),
		},
		[SETTING_KEYS.wrapUnit]: {
			section: SECTION,
			public: true,
			type: SettingItemType.String,
			isEnum: true,
			value: DEFAULT_SETTINGS.wrap.unit,
			options: {
				halfWidth: _('Half-width equivalent (full-width characters count as 2)'),
				grapheme: _('Unicode characters (every character counts as 1)'),
			},
			label: _('Wrap: how to count the width'),
		},
		[SETTING_KEYS.wrapMode]: {
			section: SECTION,
			public: true,
			type: SettingItemType.String,
			isEnum: true,
			value: DEFAULT_SETTINGS.wrap.mode,
			options: {
				width: _('Exactly at the width (like fold -w)'),
				whitespace: _('After the last whitespace within the width (like fold -s)'),
			},
			label: _('Wrap: where to break'),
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
		SETTING_KEYS.joinSeparator,
		SETTING_KEYS.wrapWidth,
		SETTING_KEYS.wrapUnit,
		SETTING_KEYS.wrapMode,
	]);
	return normalizeSettings(values);
}

/** Reads the right-click menu settings on every right-click so that changes apply at once. */
export async function readContextMenuSettings(): Promise<ContextMenuSettings> {
	const values = await joplin.settings.values([
		SETTING_KEYS.contextMenuSort,
		SETTING_KEYS.contextMenuUniq,
		SETTING_KEYS.contextMenuTrim,
		SETTING_KEYS.contextMenuJoin,
		SETTING_KEYS.contextMenuWrap,
	]);
	return {
		sort: values[SETTING_KEYS.contextMenuSort] === true,
		uniq: values[SETTING_KEYS.contextMenuUniq] === true,
		trim: values[SETTING_KEYS.contextMenuTrim] === true,
		join: values[SETTING_KEYS.contextMenuJoin] === true,
		wrap: values[SETTING_KEYS.contextMenuWrap] === true,
	};
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
	allowed.indexOf(value as T) >= 0 ? value as T : fallback;

/** Uses the default for any value that is missing or not valid. */
export function normalizeSettings(values: Record<string, unknown>): OperationSettings {
	const ignoreCase = values[SETTING_KEYS.sortIgnoreCase];
	const numeric = values[SETTING_KEYS.sortNumeric];
	const width = values[SETTING_KEYS.wrapWidth];
	return {
		sort: {
			mode: oneOf<SortMode>(values[SETTING_KEYS.sortMode], ['unicode', 'codepoint'], DEFAULT_SETTINGS.sort.mode),
			ignoreCase: typeof ignoreCase === 'boolean' ? ignoreCase : DEFAULT_SETTINGS.sort.ignoreCase,
			numeric: typeof numeric === 'boolean' ? numeric : DEFAULT_SETTINGS.sort.numeric,
		},
		whitespace: oneOf<WhitespaceSet>(values[SETTING_KEYS.whitespace], ['unicode', 'ascii'], DEFAULT_SETTINGS.whitespace),
		join: {
			separator: oneOf<JoinSeparator>(values[SETTING_KEYS.joinSeparator], ['space', 'none', 'bar'], DEFAULT_SETTINGS.join.separator),
		},
		wrap: {
			width: isWrapWidth(width) ? width : DEFAULT_SETTINGS.wrap.width,
			unit: oneOf<WrapUnit>(values[SETTING_KEYS.wrapUnit], ['halfWidth', 'grapheme'], DEFAULT_SETTINGS.wrap.unit),
			mode: oneOf<WrapMode>(values[SETTING_KEYS.wrapMode], ['width', 'whitespace'], DEFAULT_SETTINGS.wrap.mode),
		},
	};
}
