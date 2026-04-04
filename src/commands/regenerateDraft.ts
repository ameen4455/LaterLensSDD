import { DraftGenerationService } from "../draft/draftGenerationService";
import { DraftPanel } from "../draft/draftPanel";
import { DraftSessionStore } from "../draft/draftSessionStore";
import { ExtensionSettings } from "../settings/extensionSettings";
import { ErrorPresenter } from "../util/errorPresenter";

export class RegenerateDraftCommand {
	constructor(
		private readonly settings: ExtensionSettings,
		private readonly generationService: DraftGenerationService,
		private readonly sessionStore: DraftSessionStore,
		private readonly draftPanel: DraftPanel,
		private readonly errorPresenter: ErrorPresenter
	) {}

	async execute(sessionId: string, rewriteInstruction: string): Promise<void> {
		const session = this.sessionStore.get(sessionId);
		if (!session || !session.panel) {
			return;
		}

		try {
			this.sessionStore.setRewritePrompt(sessionId, rewriteInstruction);
			this.sessionStore.setLoading(sessionId, "Regenerating draft...", "regenerating");
			this.draftPanel.postLoading(session.panel, sessionId, `Line ${session.candidate.lineNumber + 1}`, "Regenerating draft...");
			const payload = await this.generationService.generate(this.settings.getSettings(), {
				commentLine: session.candidate.originalLineText,
				beforeContext: session.candidate.beforeContext,
				afterContext: session.candidate.afterContext,
				rewriteInstruction,
			});
			const updated = this.sessionStore.setDraft(sessionId, payload);
			this.draftPanel.postDraftReady(session.panel, updated);
		} catch (error) {
			const message = this.errorPresenter.toMessage(error, "Failed to regenerate the draft.");
			this.sessionStore.setError(sessionId, message);
			this.draftPanel.postError(session.panel, sessionId, message);
		}
	}
}
