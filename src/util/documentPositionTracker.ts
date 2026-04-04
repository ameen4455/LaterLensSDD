import * as vscode from "vscode";
import { LaterCommentCandidate } from "../types/contracts";

export class DocumentPositionTracker {
	findCandidateRange(document: vscode.TextDocument, candidate: LaterCommentCandidate): vscode.Range | undefined {
		if (candidate.lineNumber < document.lineCount) {
			const line = document.lineAt(candidate.lineNumber);
			if (line.text === candidate.originalLineText) {
				return line.range;
			}
		}

		for (let index = 0; index < document.lineCount; index += 1) {
			const line = document.lineAt(index);
			if (line.text === candidate.originalLineText) {
				return line.range;
			}
		}

		return undefined;
	}
}
