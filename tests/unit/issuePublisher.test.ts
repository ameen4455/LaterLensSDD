import { describe, expect, it, vi } from "vitest";
import { IssuePublisher } from "../../src/github/issuePublisher";

const repository = {
	gitDirPath: ".git",
	remoteUrl: "https://github.com/openai/laterlens.git",
	owner: "openai",
	repo: "laterlens",
	authProvider: "github",
};

describe("IssuePublisher", () => {
	it("surfaces GitHub API error messages", async () => {
		const publisher = new IssuePublisher(
			vi.fn(async () =>
				new Response(JSON.stringify({ message: "Bad credentials" }), {
					status: 401,
					headers: { "Content-Type": "application/json" },
				})
			) as typeof fetch
		);

		await expect(
			publisher.publish(repository, "ghp_bad", { title: "Title", body: "Body" })
		).rejects.toThrow("GitHub issue creation failed: Bad credentials");
	});

	it("times out stalled GitHub issue requests", async () => {
		const publisher = new IssuePublisher(
			vi.fn(
				(_: RequestInfo | URL, init?: RequestInit) =>
					new Promise((_, reject) => {
						init?.signal?.addEventListener("abort", () => {
							reject(new DOMException("Aborted", "AbortError"));
						});
					})
			) as typeof fetch,
			10
		);

		await expect(
			publisher.publish(repository, "ghp_slow", { title: "Title", body: "Body" })
		).rejects.toThrow("GitHub issue creation timed out. Check your connection or token and try again.");
	});
});
