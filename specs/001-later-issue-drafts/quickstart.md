# Quickstart: Later Comment Issue Drafts

## Prerequisites

- Visual Studio Code current stable release
- Node.js 20 or newer
- npm
- A GitHub account signed into VS Code

## Setup

1. Scaffold the extension with `npx --package yo --package generator-code -- yo code .`.
2. Add extension settings for:
   - `laterlens.endpointUrl`
   - `laterlens.modelName`
   - `laterlens.requestTimeoutMs`
3. Add secure credential handling so any GitHub token managed by the extension is stored in VS Code SecretStorage.
4. Add a publish-time token prompt that asks the developer to enter and save a GitHub token when no token is stored yet.
5. Add extension commands to update or reset the stored GitHub token.
6. Implement live settings reads in the extension host so endpoint and model changes apply to future generate and regenerate actions, including requests from already-open draft panels, without restart.
7. Implement document scanning and gutter decorations for eligible `later:` comments.
8. Implement the visible hover context-menu action that opens the draft panel for the selected line.
9. Implement the draft webview panel and show a loader immediately while generation is in progress.
10. Implement generation service calls using the configured endpoint and model.
11. Implement repository resolution from the workspace `.git` metadata, GitHub authentication, SecretStorage-backed token retrieval, issue creation, and source comment rewrite.

## Manual Validation Flow

1. Launch the extension in the VS Code extension development host.
2. Open a repository file containing a line such as `// later: handle parser recovery`.
3. Confirm the gutter icon appears for the unlinked `later:` comment.
4. Hover the marked line and invoke the visible context-menu action to generate a draft.
5. Confirm the draft panel opens immediately and shows a loading state while the API call is running.
6. Confirm the panel updates with generated title and description when the request succeeds.
7. Edit the draft manually, then request regeneration with a short rewrite instruction.
8. Leave the draft panel open, change the configured endpoint or model while the extension is still running, regenerate the draft, and confirm the updated settings are used without restarting VS Code or reopening the panel.
9. Clear any stored token, then attempt to publish and confirm the extension prompts for token entry before issue creation.
10. Save a token through the prompt, complete publish, and confirm:
   - the issue is created in the repository resolved from the current workspace `.git` metadata
   - any GitHub token managed by the extension is stored in SecretStorage rather than settings
   - the source line is rewritten to `later (GH-123): Issue title`
   - the rewritten line is no longer decorated as a new candidate
11. Run the token update and token reset commands and confirm they modify the SecretStorage-backed credential without editing regular settings.

## Test Strategy

- Unit-test line parsing, context extraction, rewrite formatting, live settings reads, already-open panel regeneration after settings changes, publish-time token prompting, token update/reset commands, git metadata parsing, SecretStorage-backed credential handling, and repository resolution.
- Integration-test hover-triggered generation, initial loading state, draft regeneration, settings-change behavior without restart, token prompt behavior, credential command flows, generation error handling, and successful publish flows in the extension host.
