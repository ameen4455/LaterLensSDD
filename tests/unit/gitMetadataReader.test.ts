import { describe, expect, it } from "vitest";
import { RepositoryResolver } from "../../src/github/repositoryResolver";

describe("Git metadata parsing", () => {
	it("rejects unsupported remotes", () => {
		const resolver = new RepositoryResolver({ readFromWorkspace: async () => { throw new Error("unused"); } } as never);
		expect(resolver.parseRemoteUrl("https://example.com/openai/laterlens")).toBeUndefined();
	});
});
