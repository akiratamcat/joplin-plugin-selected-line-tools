// Plugin entry point (design 4).

import joplin from 'api';
import { ContentScriptType, EditContextMenuFilterObject, MenuItemLocation } from 'api/types';
import { buildMenuItems, COMMANDS, contextMenuCommands, ENABLED_CONDITION } from './commands';
import { CONTENT_SCRIPT_ID, EDITOR_COMMAND, PLUGIN_NAME, PLUGIN_PREFIX } from './constants';
import { LineOperation } from './core/types';
import { _, initI18n } from './i18n';
import { readContextMenuSettings, readSettings, registerSettings } from './settings';

/**
 * Adds the commands chosen in the settings (ST-5 to ST-7) to the editor's
 * right-click menu. Called on every right-click, so setting changes apply at once.
 * The filter also runs for the Rich Text editor, so nothing is added there
 * (Joplin's `editor.codeView` setting is false). See RS-2 / RS-5.
 */
async function addContextMenuItems(object: EditContextMenuFilterObject): Promise<EditContextMenuFilterObject> {
	try {
		const [codeView] = await joplin.settings.globalValues(['editor.codeView']);
		if (codeView !== true) return object;
		for (const command of contextMenuCommands(await readContextMenuSettings())) {
			object.items.push({ commandName: command.name, label: _(command.label) });
		}
	} catch (error) {
		console.error('[selected-line-tools]', error);
	}
	return object;
}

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
		// The editor's right-click menu cannot show menus with sub-items, and items
		// registered with views.menuItems cannot be removed later. The commands
		// chosen in the settings are added by a filter instead (I-20, RS-2).
		await joplin.workspace.filterEditorContextMenu(addContextMenuItems);
	},
});
