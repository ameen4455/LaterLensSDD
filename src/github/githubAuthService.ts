import * as vscode from "vscode";
import { SecretStorageCredentialStore } from "./secretStorageCredentialStore";

interface AuthenticationApi {
	getSession(
		providerId: string,
		scopes: readonly string[],
		options: vscode.AuthenticationGetSessionOptions & { silent?: boolean }
	): Thenable<vscode.AuthenticationSession | undefined>;
}

interface WindowApi {
	showInputBox(options?: vscode.InputBoxOptions, token?: vscode.CancellationToken): Thenable<string | undefined>;
	showInformationMessage(message: string): Thenable<string | undefined>;
	showWarningMessage<T extends string>(
		message: string,
		options: vscode.MessageOptions,
		...items: T[]
	): Thenable<T | undefined>;
}

export class GitHubAuthService {
	constructor(
		private readonly credentialStore: SecretStorageCredentialStore,
		private readonly authentication: AuthenticationApi = vscode.authentication,
		private readonly window: WindowApi = vscode.window
	) {}

	async getToken(options?: { promptIfMissing?: boolean }): Promise<string> {
		const session = await this.authentication.getSession("github", ["repo"], { createIfNone: false, silent: true });
		if (session?.accessToken) {
			return session.accessToken;
		}

		const storedToken = await this.credentialStore.getToken();
		if (storedToken) {
			return storedToken;
		}

		if (options?.promptIfMissing) {
			const promptedToken = await this.promptToStoreToken();
			if (promptedToken) {
				return promptedToken;
			}

			throw new Error("GitHub token entry was cancelled. Issue creation did not run.");
		}

		throw new Error("No GitHub credentials available. Sign in to GitHub in VS Code or store a token securely.");
	}

	async updateStoredToken(): Promise<boolean> {
		const token = await this.window.showInputBox({
			prompt: "Enter the GitHub token to store securely for LaterLens issue publishing.",
			password: true,
			ignoreFocusOut: true,
			placeHolder: "ghp_...",
		});
		if (!token?.trim()) {
			return false;
		}

		await this.credentialStore.storeToken(token);
		void this.window.showInformationMessage("LaterLens GitHub token updated in secure storage.");
		return true;
	}

	async resetStoredToken(): Promise<boolean> {
		const confirmation = await this.window.showWarningMessage(
			"Remove the stored LaterLens GitHub token from secure storage?",
			{ modal: true },
			"Reset Token"
		);
		if (confirmation !== "Reset Token") {
			return false;
		}

		await this.credentialStore.deleteToken();
		void this.window.showInformationMessage("LaterLens GitHub token removed from secure storage.");
		return true;
	}

	private async promptToStoreToken(): Promise<string | undefined> {
		const token = await this.window.showInputBox({
			prompt: "Enter a GitHub token to save securely before creating the issue.",
			password: true,
			ignoreFocusOut: true,
			placeHolder: "ghp_...",
		});
		if (!token?.trim()) {
			return undefined;
		}

		await this.credentialStore.storeToken(token);
		void this.window.showInformationMessage("LaterLens saved the GitHub token in secure storage.");
		return token.trim();
	}
}
