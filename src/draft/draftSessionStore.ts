import { DraftPayload, DraftSession, LaterCommentCandidate } from "../types/contracts";

export class DraftSessionStore {
	private readonly sessions = new Map<string, DraftSession>();

	create(candidate: LaterCommentCandidate): DraftSession {
		const session: DraftSession = {
			sessionId: `${candidate.documentUri.toString()}#${candidate.lineNumber}`,
			candidate,
			draftTitle: "",
			draftBody: "",
			status: "idle",
		};
		this.sessions.set(session.sessionId, session);
		return session;
	}

	get(sessionId: string): DraftSession | undefined {
		return this.sessions.get(sessionId);
	}

	setLoading(sessionId: string, loadingMessage: string, status: DraftSession["status"]): DraftSession {
		const session = this.require(sessionId);
		session.status = status;
		session.loadingMessage = loadingMessage;
		session.errorMessage = undefined;
		return session;
	}

	setDraft(sessionId: string, payload: DraftPayload): DraftSession {
		const session = this.require(sessionId);
		session.draftTitle = payload.title;
		session.draftBody = payload.body;
		session.status = "ready";
		session.loadingMessage = undefined;
		session.lastGeneratedAt = new Date().toISOString();
		session.errorMessage = undefined;
		return session;
	}

	updateDraft(sessionId: string, title: string, body: string): DraftSession {
		const session = this.require(sessionId);
		session.draftTitle = title;
		session.draftBody = body;
		return session;
	}

	setRewritePrompt(sessionId: string, prompt: string): DraftSession {
		const session = this.require(sessionId);
		session.rewritePrompt = prompt;
		return session;
	}

	setError(sessionId: string, errorMessage: string): DraftSession {
		const session = this.require(sessionId);
		session.status = "failed";
		session.loadingMessage = undefined;
		session.errorMessage = errorMessage;
		return session;
	}

	setPanel(sessionId: string, panel: NonNullable<DraftSession["panel"]>): DraftSession {
		const session = this.require(sessionId);
		session.panel = panel;
		return session;
	}

	delete(sessionId: string): void {
		this.sessions.delete(sessionId);
	}

	private require(sessionId: string): DraftSession {
		const session = this.sessions.get(sessionId);
		if (!session) {
			throw new Error(`No draft session found for ${sessionId}.`);
		}
		return session;
	}
}
