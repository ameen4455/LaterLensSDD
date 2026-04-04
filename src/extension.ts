import * as vscode from "vscode";
import { CommentRewriteService } from "./comments/commentRewriteService";
import { LaterCommentScanner } from "./comments/laterCommentScanner";
import { LaterCommentMatcher } from "./comments/laterCommentMatcher";
import { GenerateDraftCommand } from "./commands/generateDraft";
import { PublishIssueCommand } from "./commands/publishIssue";
import { RegenerateDraftCommand } from "./commands/regenerateDraft";
import { GutterDecoration } from "./decorations/gutterDecoration";
import { HoverProvider } from "./decorations/hoverProvider";
import { DraftContextBuilder } from "./draft/draftContextBuilder";
import { DraftGenerationService } from "./draft/draftGenerationService";
import { DraftPanel } from "./draft/draftPanel";
import { DraftSessionStore } from "./draft/draftSessionStore";
import { GitHubAuthService } from "./github/githubAuthService";
import { GitMetadataReader } from "./github/gitMetadataReader";
import { IssuePublisher } from "./github/issuePublisher";
import { RepositoryResolver } from "./github/repositoryResolver";
import { SecretStorageCredentialStore } from "./github/secretStorageCredentialStore";
import { ExtensionSettings } from "./settings/extensionSettings";
import { LaterCommentCandidate, WebviewToExtensionMessage } from "./types/contracts";
import { DocumentPositionTracker } from "./util/documentPositionTracker";
import { ErrorPresenter } from "./util/errorPresenter";

const candidatesByEditor = new Map<string, LaterCommentCandidate[]>();

export function activate(context: vscode.ExtensionContext): void {
	const settings = new ExtensionSettings();
	const errorPresenter = new ErrorPresenter();
	const matcher = new LaterCommentMatcher();
	const scanner = new LaterCommentScanner(matcher);
	const contextBuilder = new DraftContextBuilder();
	const sessionStore = new DraftSessionStore();
	const draftPanel = new DraftPanel(context);
	const generationService = new DraftGenerationService();
	const gutterDecoration = new GutterDecoration(context);
	const hoverProvider = new HoverProvider();
	const tracker = new DocumentPositionTracker();
	const rewriteService = new CommentRewriteService(tracker);
	const credentialStore = new SecretStorageCredentialStore(context.secrets);
	const authService = new GitHubAuthService(credentialStore);
	const metadataReader = new GitMetadataReader();
	const repositoryResolver = new RepositoryResolver(metadataReader);
	const issuePublisher = new IssuePublisher();

	const generateDraftCommand = new GenerateDraftCommand(
		settings,
		contextBuilder,
		generationService,
		sessionStore,
		errorPresenter
	);
	const regenerateDraftCommand = new RegenerateDraftCommand(
		settings,
		generationService,
		sessionStore,
		draftPanel,
		errorPresenter
	);
	const publishIssueCommand = new PublishIssueCommand(
		authService,
		repositoryResolver,
		issuePublisher,
		rewriteService,
		sessionStore,
		draftPanel,
		errorPresenter
	);

	const refreshEditor = (editor: vscode.TextEditor | undefined): void => {
		if (!editor) {
			return;
		}
		const candidates = scanner.scan(editor.document).map((candidate) => contextBuilder.build(editor.document, candidate));
		candidatesByEditor.set(editor.document.uri.toString(), candidates);
		gutterDecoration.render(editor, candidates, (candidate) => hoverProvider.createHoverMessage(candidate));
	};

	const refreshAll = (): void => {
		vscode.window.visibleTextEditors.forEach((editor) => refreshEditor(editor));
	};

	const findCandidate = (uri: vscode.Uri, lineNumber: number): LaterCommentCandidate | undefined =>
		candidatesByEditor.get(uri.toString())?.find((candidate) => candidate.lineNumber === lineNumber);

	const handlePanelMessage = async (message: WebviewToExtensionMessage): Promise<void> => {
		switch (message.type) {
			case "requestGenerate":
				return;
			case "requestRegenerate":
				await regenerateDraftCommand.execute(message.sessionId, message.rewriteInstruction);
				return;
			case "updateDraft": {
				sessionStore.updateDraft(message.sessionId, message.title, message.body);
				return;
			}
			case "requestPublish":
				sessionStore.updateDraft(message.sessionId, message.title, message.body);
				await publishIssueCommand.execute(message.sessionId, vscode.window.activeTextEditor);
				refreshAll();
				return;
			case "panelClosed":
				sessionStore.delete(message.sessionId);
				return;
			default:
				return;
		}
	};

	context.subscriptions.push(
		vscode.commands.registerCommand("laterlens.generateDraft", async (input?: { uri?: string; lineNumber?: number }) => {
			const editor = vscode.window.activeTextEditor;
			if (!editor) {
				await errorPresenter.showError("Open a file before generating a draft.");
				return;
			}

			let candidate: LaterCommentCandidate | undefined;
			if (input?.uri && typeof input.lineNumber === "number") {
				candidate = findCandidate(vscode.Uri.parse(input.uri), input.lineNumber);
			}

			if (!candidate) {
				candidate = findCandidate(editor.document.uri, editor.selection.active.line);
			}

			if (!candidate) {
				await errorPresenter.showError("No eligible later comment found on the current line.");
				return;
			}

			const session = sessionStore.create(candidate);
			const panel = await draftPanel.createOrShow(session, handlePanelMessage);
			sessionStore.setPanel(session.sessionId, panel);
			await generateDraftCommand.execute({ editor, candidate, sessionId: session.sessionId });
		}),
		vscode.commands.registerCommand("laterlens.regenerateDraft", async (sessionId: string, rewriteInstruction: string) => {
			await regenerateDraftCommand.execute(sessionId, rewriteInstruction);
		}),
		vscode.commands.registerCommand("laterlens.publishIssue", async (sessionId: string) => {
			await publishIssueCommand.execute(sessionId, vscode.window.activeTextEditor);
			refreshAll();
		}),
		vscode.commands.registerCommand("laterlens.updateGithubToken", async () => {
			try {
				await authService.updateStoredToken();
			} catch (error) {
				await errorPresenter.showError(errorPresenter.toMessage(error, "Failed to update the stored GitHub token."));
			}
		}),
		vscode.commands.registerCommand("laterlens.resetGithubToken", async () => {
			try {
				await authService.resetStoredToken();
			} catch (error) {
				await errorPresenter.showError(errorPresenter.toMessage(error, "Failed to reset the stored GitHub token."));
			}
		}),
		vscode.commands.registerCommand("laterlens.refreshDecorations", () => refreshAll()),
		vscode.window.onDidChangeActiveTextEditor((editor) => refreshEditor(editor)),
		vscode.workspace.onDidOpenTextDocument((document) => {
			const editor = vscode.window.visibleTextEditors.find((item) => item.document.uri.toString() === document.uri.toString());
			refreshEditor(editor);
		}),
		vscode.workspace.onDidChangeTextDocument((event) => {
			const editor = vscode.window.visibleTextEditors.find((item) => item.document.uri.toString() === event.document.uri.toString());
			refreshEditor(editor);
		}),
		gutterDecoration
	);

	refreshAll();
}

export function deactivate(): void {
	candidatesByEditor.clear();
}
