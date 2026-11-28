// Translation of UI strings with gettext PO files (requirements UI-8, design 8).
// Joplin's plugin API has no translation function, so the plugin uses its own
// catalogs, generated from locales/*.po by scripts/compile-po.js.

import joplin from 'api';
import { catalogs } from './generated/catalogs';
import { resolveLocale } from './locale';

let current: Record<string, string> = {};

export async function initI18n(): Promise<void> {
	try {
		const [locale] = await joplin.settings.globalValues(['locale']);
		current = catalogs[resolveLocale(typeof locale === 'string' ? locale : '')] ?? {};
	} catch (error) {
		console.error('[selected-line-tools] Could not read the locale', error);
		current = {};
	}
}

/** gettext: returns the translation of an English message, or the message itself. */
export function _(message: string): string {
	return current[message] || message;
}
