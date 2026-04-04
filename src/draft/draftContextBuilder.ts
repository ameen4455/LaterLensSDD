import * as vscode from "vscode";
import { LaterCommentCandidate } from "../types/contracts";

const CONTEXT_RADIUS = 10;

export class DraftContextBuilder {
	build(document: vscode.TextDocument, candidate: LaterCommentCandidate): LaterCommentCandidate {
		const beforeContext: string[] = [];
		const afterContext: string[] = [];

		for (let lineNumber = Math.max(0, candidate.lineNumber - CONTEXT_RADIUS); lineNumber < candidate.lineNumber; lineNumber += 1) {
			beforeContext.push(document.lineAt(lineNumber).text);
		}

		for (let lineNumber = candidate.lineNumber + 1; lineNumber <= Math.min(document.lineCount - 1, candidate.lineNumber + CONTEXT_RADIUS); lineNumber += 1) {
			afterContext.push(document.lineAt(lineNumber).text);
		}

		return {
			...candidate,
			beforeContext,
			afterContext,
		};
	}
}
