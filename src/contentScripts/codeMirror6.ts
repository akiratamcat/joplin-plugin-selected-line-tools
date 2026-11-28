// CodeMirror 6 content script (design 5).
// Runs inside the Markdown editor. @codemirror/* are provided by Joplin at
// runtime (they are webpack externals), so the editor and this script share
// the same CodeMirror instances.

import { EditorSelection } from '@codemirror/state';
import { isolateHistory } from '@codemirror/commands';
import type { EditorView } from '@codemirror/view';
import { EDITOR_COMMAND } from '../constants';
import { applyOperation, linesEqual } from '../core/operations';
import { resolveTargetLines } from '../core/selection';
import { isLineOperationRequest, LineOperationRequest } from '../core/types';

/**
 * Applies the operation to the target lines as a single transaction.
 * Returns true when the document was changed.
 */
export function applyLineOperation(view: EditorView, request: LineOperationRequest): boolean {
	const { state } = view;
	const { doc } = state;

	// Never change a read-only note. Commands run from the right-click menu
	// filter may not go through the commands' enabledCondition.
	if (state.readOnly) return false;

	// 1. Decide the target lines (FR-0).
	const target = resolveTargetLines(
		state.selection.ranges.map(range => ({ from: range.from, to: range.to })),
		pos => doc.lineAt(pos).number,
		lineNumber => doc.line(lineNumber).from,
	);
	if (target === null) return false;

	// 2. Collect the line contents. Line break characters are not included (P-3).
	const lines: string[] = [];
	for (let n = target.firstLine; n <= target.lastLine; n++) lines.push(doc.line(n).text);

	// 3. Process. Do nothing when the result is unchanged (P-5, NFR-2).
	const result = applyOperation(lines, request);
	if (linesEqual(lines, result)) return false;

	// 4. Replace from the start of the first target line to the end of the last
	//    one, before its line break, so the text around it is untouched (P-4, NFR-3).
	const from = doc.line(target.firstLine).from;
	const to = doc.line(target.lastLine).to;
	const insert = result.join(state.lineBreak);
	view.dispatch({
		changes: { from, to, insert },
		// Clear the selection and put the cursor at the end of the processed range (UI-7).
		selection: EditorSelection.cursor(from + insert.length),
		scrollIntoView: true,
		userEvent: 'input.selectedLineTools',
		// Keep this change as its own undo step (NFR-1).
		annotations: isolateHistory.of('full'),
	});
	view.focus();
	return true;
}

interface CodeMirrorControl {
	editor: EditorView;
	cm6?: unknown;
	registerCommand(name: string, callback: (...args: unknown[]) => unknown): void;
}

export default (_context: { contentScriptId: string }) => ({
	plugin: (codeMirrorWrapper: CodeMirrorControl) => {
		// Only the CodeMirror 6 editor is supported (ENV-2).
		if (!codeMirrorWrapper.cm6) return;

		codeMirrorWrapper.registerCommand(EDITOR_COMMAND, (request: unknown) => {
			if (!isLineOperationRequest(request)) return false;
			return applyLineOperation(codeMirrorWrapper.editor, request);
		});
	},
});
