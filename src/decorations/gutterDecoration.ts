import * as path from "node:path";
import * as vscode from "vscode";
import { LaterCommentCandidate } from "../types/contracts";

export class GutterDecoration {
	private readonly decorationType: vscode.TextEditorDecorationType;

	constructor(context: vscode.ExtensionContext) {
		this.decorationType = vscode.window.createTextEditorDecorationType({
			gutterIconPath: vscode.Uri.file(path.join(context.extensionPath, "resources", "later-gutter.svg")),
			gutterIconSize: "contain",
			isWholeLine: true,
		});
	}

	render(editor: vscode.TextEditor, candidates: LaterCommentCandidate[], hoverMessageFactory: (candidate: LaterCommentCandidate) => vscode.MarkdownString): void {
		const decorations = candidates.map((candidate) => {
			const line = editor.document.lineAt(candidate.lineNumber);
			return {
				range: line.range,
				hoverMessage: hoverMessageFactory(candidate),
			};
		});

		editor.setDecorations(this.decorationType, decorations);
	}

	clear(editor: vscode.TextEditor): void {
		editor.setDecorations(this.decorationType, []);
	}

	dispose(): void {
		this.decorationType.dispose();
	}
}
