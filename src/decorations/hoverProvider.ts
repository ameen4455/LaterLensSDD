import * as vscode from "vscode";
import { LaterCommentCandidate } from "../types/contracts";

export class HoverProvider {
	createHoverMessage(candidate: LaterCommentCandidate): vscode.MarkdownString {
		const commandUri = vscode.Uri.parse(
			`command:laterlens.generateDraft?${encodeURIComponent(JSON.stringify([{ uri: candidate.documentUri.toString(), lineNumber: candidate.lineNumber }]))}`
		);
		const markdown = new vscode.MarkdownString(
			`[Generate draft](${commandUri.toString()})\n\nLaterLens will open the draft panel and start generation.`
		);
		markdown.isTrusted = true;
		return markdown;
	}
}
