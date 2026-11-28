import { buildMenuItems, COMMANDS, contextMenuCommands, DEFAULT_CONTEXT_MENU_SETTINGS } from '../src/commands';

describe('buildMenuItems', () => {
	test('lists the five commands in order', () => {
		expect(buildMenuItems().map(item => item.commandName)).toEqual(COMMANDS.map(c => c.name));
		expect(buildMenuItems()).toHaveLength(5);
	});

	test('every item has a commandName and no other keys (no separators: Joplin cannot build them)', () => {
		for (const item of buildMenuItems()) {
			expect(Object.keys(item)).toEqual(['commandName']);
			expect(typeof item.commandName).toBe('string');
			expect(item.commandName.length).toBeGreaterThan(0);
		}
	});
});

describe('contextMenuCommands (ST-5 to ST-7)', () => {
	const names = (settings: { sort: boolean; uniq: boolean; trim: boolean }) =>
		contextMenuCommands(settings).map(c => c.operation);

	test('nothing by default', () => {
		expect(names(DEFAULT_CONTEXT_MENU_SETTINGS)).toEqual([]);
	});

	test('each setting adds its own commands, in menu order', () => {
		expect(names({ sort: true, uniq: false, trim: false })).toEqual(['sortAscending', 'sortDescending']);
		expect(names({ sort: false, uniq: true, trim: false })).toEqual(['uniq']);
		expect(names({ sort: false, uniq: false, trim: true })).toEqual(['trimLeading', 'trimTrailing']);
		expect(names({ sort: true, uniq: false, trim: true })).toEqual(['sortAscending', 'sortDescending', 'trimLeading', 'trimTrailing']);
		expect(names({ sort: true, uniq: true, trim: true })).toEqual(COMMANDS.map(c => c.operation));
	});
});
