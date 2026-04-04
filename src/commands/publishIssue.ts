import * as vscode from "vscode";
import { CommentRewriteService } from "../comments/commentRewriteService";
import { DraftPanel } from "../draft/draftPanel";
import { DraftSessionStore } from "../draft/draftSessionStore";
import { GitHubAuthService } from "../github/githubAuthService";
import { IssuePublisher } from "../github/issuePublisher";
import { RepositoryResolver } from "../github/repositoryResolver";
import { ErrorPresenter } from "../util/errorPresenter";

export class PublishIssueCommand {
	constructor(
		private readonly authService: GitHubAuthService,
		private readonly repositoryResolver: RepositoryResolver,
		private readonly issuePublisher: IssuePublisher,
		private readonly rewriteService: CommentRewriteService,
		private readonly sessionStore: DraftSessionStore,
		private readonly draftPanel: DraftPanel,
		private readonly errorPresenter: ErrorPresenter
	) {}

	async execute(sessionId: string, editor: vscode.TextEditor | undefined): Promise<void> {
		const session = this.sessionStore.get(sessionId);
		if (!session || !session.panel) {
			return;
		}

		try {
			this.sessionStore.setLoading(sessionId, "Publishing issue...", "publishing");
			this.draftPanel.postLoading(session.panel, sessionId, `Line ${session.candidate.lineNumber + 1}`, "Publishing issue...");
			const sourceEditor = await this.resolveSourceEditor(session.candidate.documentUri, editor);
			const workspaceFolder = vscode.workspace.getWorkspaceFolder(sourceEditor.document.uri);
			if (!workspaceFolder) {
				throw new Error("Open a workspace folder before publishing an issue.");
			}

			const token = await this.authService.getToken({ promptIfMissing: true });
			const repository = await this.repositoryResolver.resolve(workspaceFolder);
			const published = await this.issuePublisher.publish(repository, token, {
				title: session.draftTitle,
				body: session.draftBody,
			});
			const rewrittenLineText = await this.rewriteService.rewrite(sourceEditor, session.candidate, published);
			this.draftPanel.postPublishSuccess(
				session.panel,
				sessionId,
				published.issueNumber,
				published.issueTitle,
				published.issueUrl,
				rewrittenLineText
			);
		} catch (error) {
			const message = this.errorPresenter.toMessage(error, "Failed to publish the GitHub issue.");
			this.sessionStore.setError(sessionId, message);
			this.draftPanel.postError(session.panel, sessionId, message);
		}
	}

	private async resolveSourceEditor(
		documentUri: vscode.Uri,
		activeEditor: vscode.TextEditor | undefined
	): Promise<vscode.TextEditor> {
		if (activeEditor?.document.uri.toString() === documentUri.toString()) {
			return activeEditor;
		}

		const visibleEditor = vscode.window.visibleTextEditors.find(
			(editor) => editor.document.uri.toString() === documentUri.toString()
		);
		if (visibleEditor) {
			return visibleEditor;
		}

		const document = await vscode.workspace.openTextDocument(documentUri);
		return vscode.window.showTextDocument(document, {
			preview: false,
			preserveFocus: true,
		});
	}
}
