import { describe, expect, it } from "vitest";
import * as vscode from "vscode";
import { DraftContextBuilder } from "../../src/draft/draftContextBuilder";
import { LaterCommentCandidate } from "../../src/types/contracts";

function createDocument(lines: string[]): vscode.TextDocument {
	return {
		uri: vscode.Uri.file("/tmp/example.ts"),
		lineCount: lines.length,
		lineAt(index: number) {
			return {
				text: lines[index],
				range: new vscode.Range(index, 0, index, lines[index].length),
			};
		},
	} as unknown as vscode.TextDocument;
}

describe("DraftContextBuilder", () => {
	it("captures up to ten lines before and after the candidate", () => {
		const lines = Array.from({ length: 25 }, (_, index) => `line ${index}`);
		const candidate: LaterCommentCandidate = {
			documentUri: vscode.Uri.file("/tmp/example.ts"),
			lineNumber: 12,
			originalLineText: "line 12",
			commentText: "todo",
			beforeContext: [],
			afterContext: [],
			isLinked: false,
		};

		const built = new DraftContextBuilder().build(createDocument(lines), candidate);
		expect(built.beforeContext).toHaveLength(10);
		expect(built.afterContext).toHaveLength(10);
		expect(built.beforeContext[0]).toBe("line 2");
		expect(built.afterContext[9]).toBe("line 22");
	});
});
