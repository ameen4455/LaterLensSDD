import { describe, expect, it, vi } from "vitest";
import { GitHubAuthService } from "../../src/github/githubAuthService";
import { SecretStorageCredentialStore } from "../../src/github/secretStorageCredentialStore";

function createCredentialStore(initialToken?: string): SecretStorageCredentialStore {
	const values = new Map<string, string>();
	if (initialToken) {
		values.set("laterlens.githubToken", initialToken);
	}

	return new SecretStorageCredentialStore({
		get: async (key: string) => values.get(key),
		store: async (key: string, value: string) => void values.set(key, value),
		delete: async (key: string) => void values.delete(key),
		onDidChange: () => ({ dispose() {} }),
	} as never);
}

describe("GitHubAuthService", () => {
	it("prefers the active VS Code GitHub session over a stored token", async () => {
		const store = createCredentialStore("ghp_stale");
		const service = new GitHubAuthService(
			store,
			{
				getSession: vi.fn(async () => ({ accessToken: "session-token" })),
			} as never,
			{
				showInputBox: vi.fn(async () => undefined),
				showInformationMessage: vi.fn(async () => undefined),
				showWarningMessage: vi.fn(async () => undefined),
			}
		);

		await expect(service.getToken()).resolves.toBe("session-token");
	});

	it("prompts for a token and stores it when publish requires credentials", async () => {
		const store = createCredentialStore();
		const infoSpy = vi.fn(async () => undefined);
		const service = new GitHubAuthService(
			store,
			{
				getSession: vi.fn(async () => undefined),
			},
			{
				showInputBox: vi.fn(async () => "ghp_prompted"),
				showInformationMessage: infoSpy,
				showWarningMessage: vi.fn(async () => undefined),
			}
		);

		await expect(service.getToken({ promptIfMissing: true })).resolves.toBe("ghp_prompted");
		await expect(store.getToken()).resolves.toBe("ghp_prompted");
		expect(infoSpy).toHaveBeenCalled();
	});

	it("supports resetting the stored token after confirmation", async () => {
		const store = createCredentialStore("ghp_existing");
		const service = new GitHubAuthService(
			store,
			{
				getSession: vi.fn(async () => undefined),
			},
			{
				showInputBox: vi.fn(async () => undefined),
				showInformationMessage: vi.fn(async () => undefined),
				showWarningMessage: vi.fn(async () => "Reset Token"),
			}
		);

		await expect(service.resetStoredToken()).resolves.toBe(true);
		await expect(store.getToken()).resolves.toBeUndefined();
	});
});
