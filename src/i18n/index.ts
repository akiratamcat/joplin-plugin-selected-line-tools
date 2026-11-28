// Translation of UI strings (requirements UI-8, design 8).
// Joplin's plugin API has no translation function, so the plugin uses its own
// catalogs, generated from src/locales/*.po by scripts/compile-po.js.

import joplin from 'api';
import { catalogs } from './generated/catalogs';

type Catalog = Record<string, string>;

let current: Catalog = {};

/** Picks the catalog for a Joplin locale such as "ja_JP": exact match first, then the language. */
export function selectCatalog(locale: string, available: Record<string, Catalog>): Catalog {
	if (!locale) return {};
	const normalized = locale.replace('-', '_');
	if (available[normalized]) return available[normalized];
	const language = normalized.split('_')[0];
	return available[language] ?? {};
}

export async function initI18n(): Promise<void> {
	try {
		const [locale] = await joplin.settings.globalValues(['locale']);
		current = selectCatalog(typeof locale === 'string' ? locale : '', catalogs);
	} catch (error) {
		console.error('[selected-line-tools] Could not read the locale', error);
		current = {};
	}
}

/** Returns the translation of an English message, or the message itself. */
export function _(message: string): string {
	return current[message] || message;
}
