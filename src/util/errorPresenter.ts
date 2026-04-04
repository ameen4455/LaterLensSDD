import * as vscode from "vscode";

export class ErrorPresenter {
	async showError(message: string, detail?: string): Promise<void> {
		await vscode.window.showErrorMessage(detail ? `${message} ${detail}` : message);
	}

	toMessage(error: unknown, fallback: string): string {
		if (error instanceof Error && error.message) {
			return error.message;
		}

		return fallback;
	}
}
