# Contract: Draft Panel Webview Messages

## Extension Host -> Webview

| Message Type | Payload | Purpose |
|--------------|---------|---------|
| `draftLoading` | `{ sessionId, lineLabel, loadingMessage }` | Opens the panel in a non-empty loading state before generation or regeneration completes |
| `draftReady` | `{ sessionId, title, body, sourceSummary, lastGeneratedAt }` | Populates editable draft fields |
| `draftError` | `{ sessionId, message }` | Displays a recoverable generation or publish error |
| `publishSuccess` | `{ sessionId, issueNumber, issueTitle, issueUrl, rewrittenLineText }` | Confirms issue creation and linked comment rewrite |
| `panelState` | `{ sessionId, status }` | Synchronizes long-running state such as regenerating or publishing |

## Webview -> Extension Host

| Message Type | Payload | Purpose |
|--------------|---------|---------|
| `requestGenerate` | `{ sessionId }` | Starts the initial draft generation flow |
| `requestRegenerate` | `{ sessionId, rewriteInstruction, currentTitle, currentBody }` | Requests a replacement draft based on user guidance |
| `updateDraft` | `{ sessionId, title, body }` | Synchronizes edited draft values back to the extension host |
| `requestPublish` | `{ sessionId, title, body }` | Publishes the approved draft to GitHub |
| `panelClosed` | `{ sessionId }` | Releases the in-memory session when the panel closes |

## Validation Rules

- Every message must include `sessionId`.
- A `draftLoading` message must be emitted before the extension sends a generation or regeneration request so the panel never appears blank.
- The extension host is the source of truth for publish status and final linked issue metadata.
- The extension host is also the source of truth for current endpoint and model settings when handling `requestGenerate` and `requestRegenerate`.
- If `requestPublish` is received without a stored token, the extension host must complete credential prompting and storage before issuing the GitHub API request, or return a recoverable error state if the prompt is cancelled.
- Publication must use the latest extension-host copy of the draft synchronized by `updateDraft`.
