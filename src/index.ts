// Plugin entry point (design 4).

import joplin from 'api';
import { ContentScriptType, MenuItem, MenuItemLocation } from 'api/types';
import { COMMANDS, ENABLED_CONDITION } from './commands';
import { CONTENT_SCRIPT_ID, EDITOR_COMMAND, PLUGIN_NAME, PLUGIN_PREFIX } from './constants';
import { LineOperation } from './core/types';
import { _, initI18n } from './i18n';
import { readSettings, registerSettings } from './settings';

async function runOperation(operation: LineOperation): Promise<void> {
	try {
		const request = { operation, ...(await readSettings()) };
		await joplin.commands.execute('editor.execCommand', {
			name: EDITOR_COMMAND,
			args: [request],
		});
	} catch (error) {
		// Fail silently for the user (UI-6).
		console.error('[selected-line-tools]', error);
	}
}

function buildMenuItems(): MenuItem[] {
	const items: MenuItem[] = [];
	let previousGroup: number | null = null;
	for (const command of COMMANDS) {
		if (previousGroup !== null && command.group !== previousGroup) items.push({ type: 'separator' });
		items.push({ commandName: command.name });
		previousGroup = command.group;
	}
	return items;
}

joplin.plugins.register({
	onStart: async function() {
		await initI18n();
		await registerSettings();

		await joplin.contentScripts.register(
			ContentScriptType.CodeMirrorPlugin,
			CONTENT_SCRIPT_ID,
			'./contentScripts/codeMirror6.js',
		);

		for (const command of COMMANDS) {
			await joplin.commands.register({
				name: command.name,
				label: _(command.label),
				enabledCondition: ENABLED_CONDITION,
				execute: () => runOperation(command.operation),
			});
		}

		// The plugin's name is not translated.
		const menuLabel = PLUGIN_NAME;
		await joplin.views.menus.create(`${PLUGIN_PREFIX}.editMenu`, menuLabel, buildMenuItems(), MenuItemLocation.Edit);
		await joplin.views.menus.create(`${PLUGIN_PREFIX}.editorContextMenu`, menuLabel, buildMenuItems(), MenuItemLocation.EditorContextMenu);
	},
});
