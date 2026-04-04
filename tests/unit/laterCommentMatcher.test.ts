import { describe, expect, it } from "vitest";
import { LaterCommentMatcher } from "../../src/comments/laterCommentMatcher";

describe("LaterCommentMatcher", () => {
	const matcher = new LaterCommentMatcher();

	it("matches unlinked later comments", () => {
		const result = matcher.match("// later: handle parser recovery");
		expect(result).toEqual({
			commentText: "handle parser recovery",
			isLinked: false,
		});
	});

	it("recognizes linked issue comments", () => {
		const result = matcher.match("// later (GH-123): Parser recovery");
		expect(result?.isLinked).toBe(true);
		expect(result?.linkedIssueNumber).toBe(123);
		expect(result?.linkedIssueTitle).toBe("Parser recovery");
	});

	it("ignores unrelated lines", () => {
		expect(matcher.match("const value = 1;")).toBeUndefined();
	});
});
