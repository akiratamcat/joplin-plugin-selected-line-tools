import { buildMenuItems, COMMANDS, contextMenuCommands, ContextMenuSettings, DEFAULT_CONTEXT_MENU_SETTINGS } from '../src/commands';

describe('buildMenuItems', () => {
	test('lists the commands in order', () => {
		expect(buildMenuItems().map(item => item.commandName)).toEqual(COMMANDS.map(c => c.name));
	});

	test('every item has a commandName and no other keys (no separators: Joplin cannot build them)', () => {
		for (const item of buildMenuItems()) {
			expect(Object.keys(item)).toEqual(['commandName']);
			expect(typeof item.commandName).toBe('string');
			expect(item.commandName.length).toBeGreaterThan(0);
		}
	});
});

describe('contextMenuCommands (ST-5 to ST-9)', () => {
	const off = DEFAULT_CONTEXT_MENU_SETTINGS;
	const names = (settings: ContextMenuSettings) => contextMenuCommands(settings).map(c => c.operation);

	test('nothing by default', () => {
		expect(names(off)).toEqual([]);
	});

	test('each setting adds its own commands, in menu order', () => {
		expect(names({ ...off, sort: true })).toEqual(['sortAscending', 'sortDescending']);
		expect(names({ ...off, uniq: true })).toEqual(['uniq']);
		expect(names({ ...off, trim: true })).toEqual(['trimLeading', 'trimTrailing']);
		expect(names({ ...off, join: true })).toEqual(['join']);
		expect(names({ ...off, wrap: true })).toEqual(['wrap']);
		expect(names({ ...off, sort: true, trim: true })).toEqual(['sortAscending', 'sortDescending', 'trimLeading', 'trimTrailing']);
		expect(names({ sort: true, uniq: true, trim: true, join: true, wrap: true })).toEqual(COMMANDS.map(c => c.operation));
	});

	test('the menu has seven commands', () => {
		expect(buildMenuItems()).toHaveLength(7);
	});
});
