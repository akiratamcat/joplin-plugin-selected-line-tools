// Chooses the translation for Joplin's display language (requirements UI-8, design 8).
// The language list and the rules are the same as in
// joplin-plugin-note-history-diff (by the same author).

/** Locales with a translation (locales/<locale>.po). English is the source language. */
export const SUPPORTED_LOCALES: readonly string[] = ['en', 'ja', 'zh_CN', 'zh_TW', 'ko', 'de', 'fr', 'es', 'pt_BR', 'it', 'ru'];

/** Locales that use another locale's translation. */
const LOCALE_ALIASES: Record<string, string> = {
	zh_HK: 'zh_TW',
	zh_MO: 'zh_TW',
	zh_Hant: 'zh_TW',
	zh_SG: 'zh_CN',
	zh_Hans: 'zh_CN',
	zh: 'zh_CN',
	pt: 'pt_BR',
	pt_PT: 'pt_BR',
};

/**
 * Locale to use for Joplin's display language: exact match,
 * then the language part, then the alias table, then English.
 * "ja_JP" -> "ja", "pt_PT" -> "pt_BR", "zh_HK" -> "zh_TW", "nl" -> "en".
 */
export function resolveLocale(joplinLocale: string, available: readonly string[] = SUPPORTED_LOCALES): string {
	const locale = (joplinLocale || '').replace('-', '_');
	const language = locale.split('_')[0];
	for (const candidate of [locale, language, LOCALE_ALIASES[locale], LOCALE_ALIASES[language]]) {
		if (candidate && available.indexOf(candidate) >= 0) return candidate;
	}
	return 'en';
}
