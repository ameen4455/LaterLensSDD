import * as assert from "assert";
import * as vscode from "vscode";
import { DraftContextBuilder } from "../../src/draft/draftContextBuilder";
import { DraftSessionStore } from "../../src/draft/draftSessionStore";
import { LaterCommentScanner } from "../../src/comments/laterCommentScanner";
import { LaterCommentMatcher } from "../../src/comments/laterCommentMatcher";

suite("Draft Panel Flow", () => {
	test("builds draft context and tracks a generating session", async () => {
		const document = await vscode.workspace.openTextDocument({
			language: "typescript",
			content: [
				"const x = 1;",
				"// later: refine the loading state",
				"const y = 2;",
			].join("\n"),
		});

		const candidate = new LaterCommentScanner(new LaterCommentMatcher()).scan(document)[0];
		const enriched = new DraftContextBuilder().build(document, candidate);
		const session = new DraftSessionStore().create(enriched);
		assert.strictEqual(session.candidate.commentText, "refine the loading state");
		assert.ok(enriched.beforeContext.length >= 1);
	});
});
