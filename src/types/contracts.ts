import * as vscode from "vscode";

export const EXTENSION_NAMESPACE = "laterlens";
export const GITHUB_SECRET_KEY = "laterlens.githubToken";
export const DRAFT_PANEL_VIEW_TYPE = "laterlens.draftPanel";

export interface GenerationSettings {
	endpointUrl: string;
	modelName: string;
	requestTimeoutMs: number;
}

export interface LaterCommentCandidate {
	documentUri: vscode.Uri;
	lineNumber: number;
	originalLineText: string;
	commentText: string;
	beforeContext: string[];
	afterContext: string[];
	isLinked: boolean;
	linkedIssueNumber?: number;
	linkedIssueTitle?: string;
}

export type DraftStatus =
	| "idle"
	| "generating"
	| "ready"
	| "regenerating"
	| "publishing"
	| "failed";

export interface DraftPayload {
	title: string;
	body: string;
}

export interface DraftSession {
	sessionId: string;
	candidate: LaterCommentCandidate;
	draftTitle: string;
	draftBody: string;
	rewritePrompt?: string;
	status: DraftStatus;
	loadingMessage?: string;
	lastGeneratedAt?: string;
	errorMessage?: string;
	panel?: vscode.WebviewPanel;
}

export interface RepositoryContext {
	gitDirPath: string;
	remoteUrl: string;
	owner: string;
	repo: string;
	authProvider: string;
}

export interface PublishedIssueLink {
	issueNumber: number;
	issueTitle: string;
	issueUrl: string;
	rewrittenLineText: string;
}

export interface DraftGenerationRequest {
	commentLine: string;
	beforeContext: string[];
	afterContext: string[];
	rewriteInstruction?: string;
}

export interface DraftPanelStateMessage {
	type: "panelState";
	sessionId: string;
	status: DraftStatus;
}

export interface DraftLoadingMessage {
	type: "draftLoading";
	sessionId: string;
	lineLabel: string;
	loadingMessage: string;
}

export interface DraftReadyMessage {
	type: "draftReady";
	sessionId: string;
	title: string;
	body: string;
	sourceSummary: string;
	lastGeneratedAt?: string;
}

export interface DraftErrorMessage {
	type: "draftError";
	sessionId: string;
	message: string;
}

export interface PublishSuccessMessage {
	type: "publishSuccess";
	sessionId: string;
	issueNumber: number;
	issueTitle: string;
	issueUrl: string;
	rewrittenLineText: string;
}

export type ExtensionToWebviewMessage =
	| DraftPanelStateMessage
	| DraftLoadingMessage
	| DraftReadyMessage
	| DraftErrorMessage
	| PublishSuccessMessage;

export interface RequestGenerateMessage {
	type: "requestGenerate";
	sessionId: string;
}

export interface RequestRegenerateMessage {
	type: "requestRegenerate";
	sessionId: string;
	rewriteInstruction: string;
	currentTitle: string;
	currentBody: string;
}

export interface UpdateDraftMessage {
	type: "updateDraft";
	sessionId: string;
	title: string;
	body: string;
}

export interface RequestPublishMessage {
	type: "requestPublish";
	sessionId: string;
	title: string;
	body: string;
}

export interface PanelClosedMessage {
	type: "panelClosed";
	sessionId: string;
}

export type WebviewToExtensionMessage =
	| RequestGenerateMessage
	| RequestRegenerateMessage
	| UpdateDraftMessage
	| RequestPublishMessage
	| PanelClosedMessage;

export interface GitMetadata {
	gitDirPath: string;
	configPath: string;
	remoteUrl: string;
}
