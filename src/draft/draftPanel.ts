import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as vscode from "vscode";
import {
	DRAFT_PANEL_VIEW_TYPE,
	DraftErrorMessage,
	DraftLoadingMessage,
	DraftReadyMessage,
	DraftSession,
	ExtensionToWebviewMessage,
	PublishSuccessMessage,
	WebviewToExtensionMessage,
} from "../types/contracts";

export class DraftPanel {
	constructor(private readonly context: vscode.ExtensionContext) {}

	async createOrShow(
		session: DraftSession,
		onMessage: (message: WebviewToExtensionMessage) => void
	): Promise<vscode.WebviewPanel> {
		if (session.panel) {
			session.panel.reveal(vscode.ViewColumn.Beside);
			return session.panel;
		}

		const panel = vscode.window.createWebviewPanel(
			DRAFT_PANEL_VIEW_TYPE,
			`LaterLens Draft: Line ${session.candidate.lineNumber + 1}`,
			vscode.ViewColumn.Beside,
			{
				enableScripts: true,
				localResourceRoots: [vscode.Uri.joinPath(this.context.extensionUri, "media")],
			}
		);

		panel.webview.html = await this.getHtml(panel.webview);
		panel.webview.onDidReceiveMessage((message) => onMessage(message as WebviewToExtensionMessage));
		panel.onDidDispose(() => onMessage({ type: "panelClosed", sessionId: session.sessionId }));
		return panel;
	}

	postLoading(panel: vscode.WebviewPanel, sessionId: string, lineLabel: string, loadingMessage: string): void {
		const message: DraftLoadingMessage = { type: "draftLoading", sessionId, lineLabel, loadingMessage };
		panel.webview.postMessage(message satisfies ExtensionToWebviewMessage);
	}

	postDraftReady(panel: vscode.WebviewPanel, session: DraftSession): void {
		const message: DraftReadyMessage = {
			type: "draftReady",
			sessionId: session.sessionId,
			title: session.draftTitle,
			body: session.draftBody,
			sourceSummary: session.candidate.commentText,
			lastGeneratedAt: session.lastGeneratedAt,
		};
		panel.webview.postMessage(message satisfies ExtensionToWebviewMessage);
	}

	postError(panel: vscode.WebviewPanel, sessionId: string, messageText: string): void {
		const message: DraftErrorMessage = { type: "draftError", sessionId, message: messageText };
		panel.webview.postMessage(message satisfies ExtensionToWebviewMessage);
	}

	postPublishSuccess(panel: vscode.WebviewPanel, sessionId: string, issueNumber: number, issueTitle: string, issueUrl: string, rewrittenLineText: string): void {
		const message: PublishSuccessMessage = {
			type: "publishSuccess",
			sessionId,
			issueNumber,
			issueTitle,
			issueUrl,
			rewrittenLineText,
		};
		panel.webview.postMessage(message satisfies ExtensionToWebviewMessage);
	}

	private async getHtml(webview: vscode.Webview): Promise<string> {
		const mediaRoot = vscode.Uri.joinPath(this.context.extensionUri, "media", "draftPanel");
		const htmlPath = vscode.Uri.joinPath(mediaRoot, "index.html");
		const cssPath = webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, "panel.css"));
		const jsPath = webview.asWebviewUri(vscode.Uri.joinPath(mediaRoot, "panel.js"));
		const html = await fs.readFile(htmlPath.fsPath, "utf8");
		return html
			.replace("./panel.js", jsPath.toString())
			.replace("</head>", `<link rel="stylesheet" href="${cssPath.toString()}" /></head>`);
	}
}
