# LaterLens

LaterLens turns inline `later:` comments into editable GitHub issue drafts directly inside VS Code.

## Features

- Detects unlinked `later:` comments in open files and marks them with a gutter icon
- Shows a visible hover action to generate an issue draft for the selected comment
- Opens a draft panel immediately with a loading state while the generation request runs
- Builds the draft from the `later:` line plus 10 lines of surrounding code context before and after it
- Lets you edit the generated title/body and regenerate with rewrite instructions
- Publishes the approved draft to GitHub and rewrites the source line to `later (GH-123): Issue title`
- Skips already linked comments on future scans

## Requirements

- Visual Studio Code 1.110 or newer
- A reachable OpenAI-compatible endpoint for draft generation
- A GitHub repository checked out locally so LaterLens can resolve repo information from `.git`
- GitHub authentication in VS Code or a token stored by the extension in SecretStorage

## Extension Settings

LaterLens contributes these settings:

- `laterlens.endpointUrl`: Base URL for the OpenAI-compatible generation endpoint
- `laterlens.modelName`: Model identifier used for draft generation
- `laterlens.requestTimeoutMs`: Timeout in milliseconds for generation requests

GitHub tokens are not stored in regular settings. When LaterLens manages a token, it uses VS Code SecretStorage.

LaterLens also contributes these commands for token management:

- `LaterLens: Update GitHub Token`
- `LaterLens: Reset GitHub Token`

## How It Works

1. Add a comment such as `// later: harden parser recovery`
2. Hover the marked line and choose `Generate Draft`
3. Review or edit the generated issue in the side panel
4. Optionally provide rewrite instructions and regenerate
5. Publish the issue to GitHub
6. LaterLens rewrites the source comment to `later (GH-123): Issue title`

## Development

- `npm run compile`: type-check, lint, and bundle the extension
- `npm run test:unit`: run Vitest unit coverage
- `npm run test:integration`: run extension-host integration tests

## Known Issues

- Hover actions are surfaced through the hover content generated for decorated lines, so their final appearance may vary slightly with VS Code theme and accessibility settings.
- GitHub publication depends on the current workspace exposing a supported GitHub remote in `.git/config`.

## Release Notes

### Unreleased

- Initial LaterLens implementation with draft generation, regeneration, secure credential storage, GitHub publishing, and comment rewrite flow
