// Identifiers shared by the plugin (src/index.ts) and the editor content script.

export const PLUGIN_PREFIX = 'selectedLineTools';

export const CONTENT_SCRIPT_ID = `${PLUGIN_PREFIX}.codeMirror6`;

/** Editor command registered by the content script (design 5.1). */
export const EDITOR_COMMAND = `${PLUGIN_PREFIX}.applyLineOperation`;
