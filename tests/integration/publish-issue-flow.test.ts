import * as assert from "assert";
import { RepositoryResolver } from "../../src/github/repositoryResolver";
import { LaterCommentMatcher } from "../../src/comments/laterCommentMatcher";

suite("Publish Issue Flow", () => {
	test("parses repository info and linked comments", () => {
		const resolver = new RepositoryResolver({ readFromWorkspace: async () => { throw new Error("unused"); } } as never);
		const repo = resolver.parseRemoteUrl("git@github.com:openai/laterlens.git");
		assert.deepStrictEqual(repo, { owner: "openai", repo: "laterlens" });

		const linked = new LaterCommentMatcher().match("// later (GH-99): Ship it");
		assert.strictEqual(linked?.isLinked, true);
	});
});
