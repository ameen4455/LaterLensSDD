import * as vscode from "vscode";
import { GITHUB_SECRET_KEY } from "../types/contracts";

export class SecretStorageCredentialStore {
	constructor(private readonly secretStorage: vscode.SecretStorage) {}

	async getToken(): Promise<string | undefined> {
		const token = await this.secretStorage.get(GITHUB_SECRET_KEY);
		return token?.trim() || undefined;
	}

	async storeToken(token: string): Promise<void> {
		await this.secretStorage.store(GITHUB_SECRET_KEY, token.trim());
	}

	async deleteToken(): Promise<void> {
		await this.secretStorage.delete(GITHUB_SECRET_KEY);
	}
}
