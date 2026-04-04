import { describe, expect, it } from "vitest";
import { RepositoryResolver } from "../../src/github/repositoryResolver";

describe("RepositoryResolver", () => {
	const resolver = new RepositoryResolver({ readFromWorkspace: async () => { throw new Error("unused"); } } as never);

	it("parses https GitHub remotes", () => {
		expect(resolver.parseRemoteUrl("https://github.com/openai/laterlens.git")).toEqual({
			owner: "openai",
			repo: "laterlens",
		});
	});

	it("parses ssh GitHub remotes", () => {
		expect(resolver.parseRemoteUrl("git@github.com:openai/laterlens.git")).toEqual({
			owner: "openai",
			repo: "laterlens",
		});
	});
});
