import { DraftPayload, PublishedIssueLink, RepositoryContext } from "../types/contracts";

const DEFAULT_GITHUB_TIMEOUT_MS = 15_000;

export class IssuePublisher {
	constructor(
		private readonly fetchImpl: typeof fetch = fetch,
		private readonly timeoutMs: number = DEFAULT_GITHUB_TIMEOUT_MS
	) {}

	async publish(repository: RepositoryContext, token: string, draft: DraftPayload): Promise<PublishedIssueLink> {
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

		try {
			const response = await this.fetchImpl(`https://api.github.com/repos/${repository.owner}/${repository.repo}/issues`, {
				method: "POST",
				headers: {
					Accept: "application/vnd.github+json",
					Authorization: `Bearer ${token}`,
					"X-GitHub-Api-Version": "2022-11-28",
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					title: draft.title,
					body: draft.body,
				}),
				signal: controller.signal,
			});

			if (!response.ok) {
				const message = await this.extractErrorMessage(response);
				throw new Error(message ?? `GitHub issue creation failed with status ${response.status}.`);
			}

			const data = (await response.json()) as { number: number; title: string; html_url: string };
			return {
				issueNumber: data.number,
				issueTitle: data.title,
				issueUrl: data.html_url,
				rewrittenLineText: `later (GH-${data.number}): ${data.title}`,
			};
		} catch (error) {
			if (error instanceof Error && error.name === "AbortError") {
				throw new Error("GitHub issue creation timed out. Check your connection or token and try again.");
			}

			throw error;
		} finally {
			clearTimeout(timeout);
		}
	}

	private async extractErrorMessage(response: Response): Promise<string | undefined> {
		try {
			const data = (await response.json()) as { message?: string };
			if (data.message) {
				return `GitHub issue creation failed: ${data.message}`;
			}
		} catch {
			return undefined;
		}

		return undefined;
	}
}
