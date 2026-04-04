import * as assert from "assert";
import * as vscode from "vscode";
import { LaterCommentScanner } from "../../src/comments/laterCommentScanner";
import { LaterCommentMatcher } from "../../src/comments/laterCommentMatcher";
import { HoverProvider } from "../../src/decorations/hoverProvider";

suite("Decoration Flow", () => {
	test("scans unlinked later comments and creates hover content", async () => {
		const document = await vscode.workspace.openTextDocument({
			language: "typescript",
			content: [
				"const x = 1;",
				"// later: refactor this parser",
				"const y = 2;",
			].join("\n"),
		});

		const candidates = new LaterCommentScanner(new LaterCommentMatcher()).scan(document);
		assert.strictEqual(candidates.length, 1);
		const hover = new HoverProvider().createHoverMessage(candidates[0]);
		assert.ok(hover.value.includes("Generate draft"));
	});
});
