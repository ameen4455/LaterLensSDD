import * as vscode from "vscode";
import { LaterCommentCandidate } from "../types/contracts";
import { LaterCommentMatcher } from "./laterCommentMatcher";

export class LaterCommentScanner {
	constructor(private readonly matcher: LaterCommentMatcher) {}

	scan(document: vscode.TextDocument): LaterCommentCandidate[] {
		const candidates: LaterCommentCandidate[] = [];
		for (let index = 0; index < document.lineCount; index += 1) {
			const line = document.lineAt(index);
			const match = this.matcher.match(line.text);
			if (!match || match.isLinked) {
				continue;
			}

			candidates.push({
				documentUri: document.uri,
				lineNumber: index,
				originalLineText: line.text,
				commentText: match.commentText,
				beforeContext: [],
				afterContext: [],
				isLinked: false,
			});
		}

		return candidates;
	}
}
