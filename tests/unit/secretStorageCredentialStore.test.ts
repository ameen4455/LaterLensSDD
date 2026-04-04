import { describe, expect, it } from "vitest";
import { SecretStorageCredentialStore } from "../../src/github/secretStorageCredentialStore";

describe("SecretStorageCredentialStore", () => {
	it("stores and retrieves tokens", async () => {
		const values = new Map<string, string>();
		const store = new SecretStorageCredentialStore({
			get: async (key: string) => values.get(key),
			store: async (key: string, value: string) => void values.set(key, value),
			delete: async (key: string) => void values.delete(key),
			onDidChange: () => ({ dispose() {} }),
		} as never);

		await store.storeToken("token-123");
		await expect(store.getToken()).resolves.toBe("token-123");
		await store.deleteToken();
		await expect(store.getToken()).resolves.toBeUndefined();
	});
});
