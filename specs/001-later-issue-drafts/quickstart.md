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
3. Implement document scanning and gutter decorations for eligible `later:` comments.
4. Implement the visible hover context-menu action that opens the draft panel for the selected line.
5. Implement the draft webview panel and show a loader immediately while generation is in progress.
6. Implement generation service calls using the configured endpoint and model.
7. Implement repository resolution from the workspace `.git` metadata, GitHub authentication, issue creation, and source comment rewrite.

## Manual Validation Flow

1. Launch the extension in the VS Code extension development host.
2. Open a repository file containing a line such as `// later: handle parser recovery`.
3. Confirm the gutter icon appears for the unlinked `later:` comment.
4. Hover the marked line and invoke the visible context-menu action to generate a draft.
5. Confirm the draft panel opens immediately and shows a loading state while the API call is running.
6. Confirm the panel updates with generated title and description when the request succeeds.
7. Edit the draft manually, then request regeneration with a short rewrite instruction.
8. Publish the issue and confirm:
   - the issue is created in the repository resolved from the current workspace `.git` metadata
   - the source line is rewritten to `later (GH-123): Issue title`
   - the rewritten line is no longer decorated as a new candidate

## Test Strategy

- Unit-test line parsing, context extraction, rewrite formatting, git metadata parsing, and repository resolution.
- Integration-test hover-triggered generation, initial loading state, draft regeneration, generation error handling, and successful publish flows in the extension host.
