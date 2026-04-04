import { DraftGenerationRequest, DraftPayload, GenerationSettings } from "../types/contracts";

interface ChatCompletionChoice {
	message?: {
		content?: string | Array<{ type?: string; text?: string }>;
	};
	text?: string;
}

interface ChatCompletionResponse {
	choices?: ChatCompletionChoice[];
	title?: string;
	body?: string;
	output_text?: string;
	response?: {
		output_text?: string;
	};
}

export class DraftGenerationService {
	constructor(private readonly fetchImpl: typeof fetch = fetch) {}

	async generate(settings: GenerationSettings, request: DraftGenerationRequest): Promise<DraftPayload> {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), settings.requestTimeoutMs);

		try {
			const response = await this.fetchImpl(this.resolveEndpointUrl(settings.endpointUrl), {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					model: settings.modelName,
					messages: [
						{
							role: "system",
							content:
								"You turn inline later comments into concise GitHub issue drafts. Respond with JSON containing title and body.",
						},
						{
							role: "user",
							content: this.buildPrompt(request),
						},
					],
				}),
				signal: controller.signal,
			});

			if (!response.ok) {
				throw new Error(`Draft generation failed with status ${response.status}.`);
			}

			const data = (await response.json()) as ChatCompletionResponse;
			return this.parseResponse(data);
		} finally {
			clearTimeout(timeout);
		}
	}

	private resolveEndpointUrl(endpointUrl: string): string {
		const url = new URL(endpointUrl);
		if (url.pathname.endsWith("/chat/completions")) {
			return url.toString();
		}

		const normalizedPath = url.pathname.replace(/\/$/, "");
		if (normalizedPath.endsWith("/v1")) {
			url.pathname = `${normalizedPath}/chat/completions`;
			return url.toString();
		}

		if (!normalizedPath) {
			url.pathname = "/chat/completions";
			return url.toString();
		}

		url.pathname = `${normalizedPath}/chat/completions`;
		return url.toString();
	}

	private buildPrompt(request: DraftGenerationRequest): string {
		const rewriteSection = request.rewriteInstruction
			? `Rewrite instructions: ${request.rewriteInstruction}\n`
			: "";

		return [
			"Return only JSON with keys title and body.",
			`Comment line: ${request.commentLine}`,
			`Context before:\n${request.beforeContext.join("\n")}`,
			`Context after:\n${request.afterContext.join("\n")}`,
			rewriteSection,
			"Body should be markdown and explain the problem, desired behavior, and relevant code context.",
		]
			.filter(Boolean)
			.join("\n\n");
	}

	private parseResponse(data: ChatCompletionResponse): DraftPayload {
		if (data.title && data.body) {
			return { title: data.title, body: data.body };
		}

		const content = this.extractContent(data);
		if (!content) {
			throw new Error("Draft generation response did not include content.");
		}

		const normalizedContent = this.normalizeContent(content);

		try {
			const parsed = JSON.parse(normalizedContent) as DraftPayload;
			if (!parsed.title || !parsed.body) {
				throw new Error("Missing title/body.");
			}
			return parsed;
		} catch {
			throw new Error("Draft generation response was not valid JSON.");
		}
	}

	private extractContent(data: ChatCompletionResponse): string | undefined {
		const choice = data.choices?.[0];
		const messageContent = choice?.message?.content;
		if (typeof messageContent === "string") {
			return messageContent;
		}

		if (Array.isArray(messageContent)) {
			return messageContent
				.map((part) => part.text?.trim())
				.filter((part): part is string => Boolean(part))
				.join("\n")
				.trim();
		}

		return choice?.text ?? data.output_text ?? data.response?.output_text;
	}

	private normalizeContent(content: string): string {
		const trimmed = content.trim();
		const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
		return fencedMatch ? fencedMatch[1].trim() : trimmed;
	}
}
