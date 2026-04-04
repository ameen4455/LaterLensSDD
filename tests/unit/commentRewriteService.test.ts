import { describe, expect, it } from "vitest";
import { CommentRewriteService } from "../../src/comments/commentRewriteService";
import { LaterCommentMatcher } from "../../src/comments/laterCommentMatcher";
import { PublishedIssueLink } from "../../src/types/contracts";

describe("linked comment format", () => {
	it("matches rewritten issue references so they are skipped later", () => {
		const matcher = new LaterCommentMatcher();
		const result = matcher.match("later (GH-342): New title");
		expect(result?.isLinked).toBe(true);
		expect(result?.linkedIssueNumber).toBe(342);
	});

	it("preserves comment syntax when rewriting a line", () => {
		const service = new CommentRewriteService({ findCandidateRange: () => undefined } as never);
		const published: PublishedIssueLink = {
			issueNumber: 342,
			issueTitle: "New title",
			issueUrl: "https://github.com/example/repo/issues/342",
			rewrittenLineText: "later (GH-342): New title",
		};

		expect(service.buildRewrittenLine("// later: old title", published)).toBe("// later (GH-342): New title");
		expect(service.buildRewrittenLine("# later: old title", published)).toBe("# later (GH-342): New title");
	});
});
