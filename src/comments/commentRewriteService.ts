import * as vscode from "vscode";
import { LaterCommentCandidate, PublishedIssueLink } from "../types/contracts";
import { DocumentPositionTracker } from "../util/documentPositionTracker";

const LATER_SEGMENT_PATTERN =
	/(?<prefix>\s*(?:\/\/+|#|--|\*+|\/\*+)?\s*)later(?::|\s*\(GH-\d+\):)\s*(?<rest>.*)$/i;

export class CommentRewriteService {
	constructor(private readonly tracker: DocumentPositionTracker) {}

	async rewrite(editor: vscode.TextEditor, candidate: LaterCommentCandidate, published: PublishedIssueLink): Promise<string> {
		const range = this.tracker.findCandidateRange(editor.document, candidate);
		if (!range) {
			throw new Error("Unable to find the original later comment for rewrite.");
		}

		const rewrittenLineText = this.buildRewrittenLine(candidate.originalLineText, published);
		const edit = new vscode.WorkspaceEdit();
		edit.replace(editor.document.uri, range, rewrittenLineText);
		const applied = await vscode.workspace.applyEdit(edit);
		if (!applied) {
			throw new Error("Failed to update the source comment with the issue link.");
		}

		await editor.document.save();
		return rewrittenLineText;
	}

	buildRewrittenLine(originalLineText: string, published: PublishedIssueLink): string {
		const match = originalLineText.match(LATER_SEGMENT_PATTERN);
		if (!match?.groups?.prefix) {
			return published.rewrittenLineText;
		}

		return `${match.groups.prefix}later (GH-${published.issueNumber}): ${published.issueTitle}`;
	}
}
