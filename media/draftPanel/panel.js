(function () {
	const vscode = acquireVsCodeApi();
	let currentSessionId = "";

	const loader = document.getElementById("loader");
	const loadingMessage = document.getElementById("loading-message");
	const error = document.getElementById("error");
	const sourceSummary = document.getElementById("source-summary");
	const titleInput = document.getElementById("draft-title");
	const bodyInput = document.getElementById("draft-body");
	const rewritePrompt = document.getElementById("rewrite-prompt");
	const regenerateButton = document.getElementById("regenerate-button");
	const publishButton = document.getElementById("publish-button");

	const setLoading = (isLoading, message) => {
		loader.classList.toggle("hidden", !isLoading);
		loadingMessage.textContent = message || "Generating draft...";
		regenerateButton.disabled = isLoading;
		publishButton.disabled = isLoading;
	};

	const setError = (message) => {
		error.textContent = message || "";
		error.classList.toggle("hidden", !message);
	};

	const syncDraft = () => {
		if (!currentSessionId) {
			return;
		}

		vscode.postMessage({
			type: "updateDraft",
			sessionId: currentSessionId,
			title: titleInput.value,
			body: bodyInput.value,
		});
	};

	titleInput.addEventListener("input", syncDraft);
	bodyInput.addEventListener("input", syncDraft);

	regenerateButton.addEventListener("click", () => {
		if (!currentSessionId) {
			return;
		}

		vscode.postMessage({
			type: "requestRegenerate",
			sessionId: currentSessionId,
			rewriteInstruction: rewritePrompt.value,
			currentTitle: titleInput.value,
			currentBody: bodyInput.value,
		});
	});

	publishButton.addEventListener("click", () => {
		if (!currentSessionId) {
			return;
		}

		vscode.postMessage({
			type: "requestPublish",
			sessionId: currentSessionId,
			title: titleInput.value,
			body: bodyInput.value,
		});
	});

	window.addEventListener("message", (event) => {
		const message = event.data;
		currentSessionId = message.sessionId || currentSessionId;

		if (message.type === "draftLoading") {
			sourceSummary.textContent = message.lineLabel;
			setError("");
			setLoading(true, message.loadingMessage);
			return;
		}

		if (message.type === "draftReady") {
			setLoading(false);
			setError("");
			sourceSummary.textContent = message.sourceSummary || sourceSummary.textContent;
			titleInput.value = message.title || "";
			bodyInput.value = message.body || "";
			return;
		}

		if (message.type === "draftError") {
			setLoading(false);
			setError(message.message);
			return;
		}

		if (message.type === "publishSuccess") {
			setLoading(false);
			setError("");
			sourceSummary.textContent = `Published as GH-${message.issueNumber}`;
		}
	});

	window.addEventListener("beforeunload", () => {
		if (currentSessionId) {
			vscode.postMessage({
				type: "panelClosed",
				sessionId: currentSessionId,
			});
		}
	});
})();
