import * as vscode from "vscode";
import { EXTENSION_NAMESPACE, GenerationSettings } from "../types/contracts";

const DEFAULT_TIMEOUT_MS = 30_000;

export class ExtensionSettings {
	getSettings(): GenerationSettings {
		const configuration = vscode.workspace.getConfiguration(EXTENSION_NAMESPACE);
		return {
			endpointUrl: configuration.get<string>("endpointUrl", "").trim(),
			modelName: configuration.get<string>("modelName", "").trim(),
			requestTimeoutMs: configuration.get<number>("requestTimeoutMs", DEFAULT_TIMEOUT_MS),
		};
	}

	validateSettings(): { valid: boolean; message?: string } {
		const settings = this.getSettings();
		if (!settings.endpointUrl) {
			return { valid: false, message: "Set LaterLens endpointUrl before generating drafts." };
		}

		if (!settings.modelName) {
			return { valid: false, message: "Set LaterLens modelName before generating drafts." };
		}

		try {
			new URL(settings.endpointUrl);
		} catch {
			return { valid: false, message: "LaterLens endpointUrl must be a valid URL." };
		}

		if (settings.requestTimeoutMs < 1000) {
			return { valid: false, message: "LaterLens requestTimeoutMs must be at least 1000 ms." };
		}

		return { valid: true };
	}
}
