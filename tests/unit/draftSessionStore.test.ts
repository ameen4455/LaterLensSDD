import { describe, expect, it } from "vitest";
import * as vscode from "vscode";
import { DraftSessionStore } from "../../src/draft/draftSessionStore";

describe("DraftSessionStore", () => {
	it("tracks loading, draft updates, and errors", () => {
		const store = new DraftSessionStore();
		const session = store.create({
			documentUri: vscode.Uri.file("/tmp/example.ts"),
			lineNumber: 4,
			originalLineText: "// later: refine flow",
			commentText: "refine flow",
			beforeContext: [],
			afterContext: [],
			isLinked: false,
		});

		store.setLoading(session.sessionId, "Generating draft...", "generating");
		expect(store.get(session.sessionId)?.status).toBe("generating");

		store.setDraft(session.sessionId, { title: "Refine flow", body: "Improve the flow." });
		expect(store.get(session.sessionId)?.draftTitle).toBe("Refine flow");

		store.setError(session.sessionId, "Something went wrong");
		expect(store.get(session.sessionId)?.status).toBe("failed");
	});
});
