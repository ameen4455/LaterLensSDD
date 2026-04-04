import * as vscode from "vscode";
import { DraftContextBuilder } from "../draft/draftContextBuilder";
import { DraftGenerationService } from "../draft/draftGenerationService";
import { DraftSessionStore } from "../draft/draftSessionStore";
import { ExtensionSettings } from "../settings/extensionSettings";
import { ErrorPresenter } from "../util/errorPresenter";
import { LaterCommentCandidate } from "../types/contracts";

export interface GenerateDraftInput {
	editor: vscode.TextEditor;
	candidate: LaterCommentCandidate;
	sessionId: string;
}

export class GenerateDraftCommand {
	constructor(
		private readonly settings: ExtensionSettings,
		private readonly contextBuilder: DraftContextBuilder,
		private readonly generationService: DraftGenerationService,
		private readonly sessionStore: DraftSessionStore,
		private readonly errorPresenter: ErrorPresenter
	) {}

	async execute(input: GenerateDraftInput): Promise<void> {
		const validation = this.settings.validateSettings();
		if (!validation.valid) {
			await this.errorPresenter.showError(validation.message ?? "LaterLens settings are incomplete.");
			return;
		}

		const candidate = this.contextBuilder.build(input.editor.document, input.candidate);
		const session = this.sessionStore.get(input.sessionId);
		if (!session?.panel) {
			await this.errorPresenter.showError("LaterLens could not open the draft panel.");
			return;
		}

		try {
			session.candidate = candidate;
			this.sessionStore.setLoading(session.sessionId, "Generating draft...", "generating");
			session.panel.webview.postMessage({
				type: "draftLoading",
				sessionId: session.sessionId,
				lineLabel: `Line ${candidate.lineNumber + 1}`,
				loadingMessage: "Generating draft...",
			});

			const payload = await this.generationService.generate(this.settings.getSettings(), {
				commentLine: candidate.originalLineText,
				beforeContext: candidate.beforeContext,
				afterContext: candidate.afterContext,
			});
			const updated = this.sessionStore.setDraft(session.sessionId, payload);
			session.panel.webview.postMessage({
				type: "draftReady",
				sessionId: updated.sessionId,
				title: updated.draftTitle,
				body: updated.draftBody,
				sourceSummary: updated.candidate.commentText,
				lastGeneratedAt: updated.lastGeneratedAt,
			});
		} catch (error) {
			const message = this.errorPresenter.toMessage(error, "Failed to generate a draft.");
			this.sessionStore.setError(session.sessionId, message);
			session.panel.webview.postMessage({
				type: "draftError",
				sessionId: session.sessionId,
				message,
			});
		}
	}
}
