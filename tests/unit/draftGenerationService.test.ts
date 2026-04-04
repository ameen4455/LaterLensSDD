import { describe, expect, it, vi } from "vitest";
import { DraftGenerationService } from "../../src/draft/draftGenerationService";

describe("DraftGenerationService", () => {
	it("targets chat completions when the configured endpoint ends at /v1", async () => {
		const fetchSpy = vi.fn(async (input: RequestInfo | URL) => {
			expect(String(input)).toBe("http://localhost:1234/v1/chat/completions");
			return new Response(
				JSON.stringify({
					choices: [
						{
							message: {
								content: "{\"title\":\"Parser follow-up\",\"body\":\"Details\"}",
							},
						},
					],
				}),
				{ status: 200, headers: { "Content-Type": "application/json" } }
			);
		});

		const service = new DraftGenerationService(fetchSpy as typeof fetch);
		const draft = await service.generate(
			{ endpointUrl: "http://localhost:1234/v1", modelName: "local-model", requestTimeoutMs: 1_000 },
			{ commentLine: "// later: fix parser", beforeContext: ["a"], afterContext: ["b"] }
		);

		expect(draft).toEqual({ title: "Parser follow-up", body: "Details" });
	});

	it("parses fenced JSON content from OpenAI-compatible responses", async () => {
		const service = new DraftGenerationService(
			vi.fn(async () =>
				new Response(
					JSON.stringify({
						choices: [
							{
								message: {
									content: "```json\n{\"title\":\"Rewrite\",\"body\":\"Markdown body\"}\n```",
								},
							},
						],
					}),
					{ status: 200, headers: { "Content-Type": "application/json" } }
				)
			) as typeof fetch
		);

		await expect(
			service.generate(
				{ endpointUrl: "http://localhost:1234/v1/chat/completions", modelName: "local-model", requestTimeoutMs: 1_000 },
				{ commentLine: "// later: improve docs", beforeContext: [], afterContext: [] }
			)
		).resolves.toEqual({ title: "Rewrite", body: "Markdown body" });
	});
});
