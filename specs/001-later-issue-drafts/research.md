# Phase 0 Research: Later Comment Issue Drafts

## Decision 1: Scaffold with the official VS Code Yeoman generator

**Decision**: Initialize the extension project with `npx --package yo --package generator-code -- yo code .` before adding feature-specific source files.

**Rationale**: The official generator provides the standard manifest, TypeScript build, launch configuration, and extension-host testing setup expected by VS Code extension projects. Starting from that baseline reduces setup drift and makes the first implementation tasks more deterministic.

**Alternatives considered**:
- Hand-craft the extension manifest and build files: rejected because it introduces avoidable setup risk.
- Use a custom project template: rejected because the repository does not already provide one.

## Decision 2: Use gutter decorations plus a visible hover context-menu action

**Decision**: Detect eligible `later:` comments on document open/change, decorate them in the gutter, and expose a visible hover context-menu action that starts draft generation.

**Rationale**: This matches the clarified UX and balances discoverability with explicit user control. It avoids surprise network calls while keeping the entry point attached to the exact line that triggered the draft.

**Alternatives considered**:
- Auto-generate on detection: rejected because it creates unexpected network traffic and cost.
- Generate automatically on hover: rejected because hover should reveal actions, not trigger remote work.
- Use only command palette actions: rejected because it hides the feature away from the source line context.

## Decision 3: Open the webview panel immediately and show loading state first

**Decision**: Open the draft panel immediately when the hover action is clicked and emit a loading state before sending the generation request.

**Rationale**: The user explicitly wants visible progress during API activity. Opening the panel first prevents a blank or ambiguous wait state and makes later regeneration and error handling fit the same UI lifecycle.

**Alternatives considered**:
- Wait to open the panel until content returns: rejected because the user loses feedback during network latency.
- Use notifications for loading: rejected because they are too transient for the main editing flow.
- Use only progress indicators in the status bar: rejected because they disconnect progress from the draft UI.

## Decision 4: Resolve repository information from workspace `.git` metadata

**Decision**: Read the current workspace’s `.git` metadata to determine the GitHub owner and repository before issue publication.

**Rationale**: This matches the clarified source of truth and keeps issue publication tied to the actual checked-out repository. If the `.git` metadata cannot be resolved into a supported GitHub remote, the extension can fail fast with a specific recovery message.

**Alternatives considered**:
- Prompt for repository every time: rejected as unnecessary friction on the main path.
- Store a fixed repository in settings: rejected because it can drift from the open workspace.
- Infer repository from path naming: rejected as unreliable.

## Decision 5: Use a provider-neutral generation payload with surrounding context

**Decision**: Send a structured request to the configured OpenAI-compatible endpoint containing the `later:` line, 10 lines before, 10 lines after, optional rewrite guidance, and explicit expectations for title/body output.

**Rationale**: The feature requires a configurable endpoint and model while still producing predictable issue drafts. A stable internal request shape helps validation, testing, and retry behavior without locking the extension to one vendor-specific protocol.

**Alternatives considered**:
- Send only the `later:` line: rejected because it omits code context that improves draft quality.
- Send the entire file: rejected because it adds noise and cost beyond the requested scope.
- Hardcode a single provider-specific format: rejected because the endpoint must be configurable.

## Decision 6: Publish through GitHub issue creation and rewrite only after success

**Decision**: Create issues using GitHub’s repository issue-creation flow, then rewrite the original comment to `later (GH-123): Issue title` only after the issue number and title are returned successfully.

**Rationale**: This keeps local source changes aligned with real GitHub state and avoids dangling references in code. It also supports a clean failure path where the original comment remains untouched.

**Alternatives considered**:
- Rewrite before publication and roll back on failure: rejected because source rollback is fragile.
- Store links outside the source file: rejected because the spec requires rewriting the original comment.

## Decision 7: Persist only configuration, not draft content

**Decision**: Persist endpoint/model settings in VS Code configuration and keep active draft content in memory and webview state only.

**Rationale**: The feature requires stored settings but does not require durable draft history. Keeping drafts ephemeral reduces privacy exposure, avoids stale state after source changes, and simplifies the first release.

**Alternatives considered**:
- Store drafts in workspace state: rejected because it adds lifecycle complexity without explicit product value.
- Write drafts to files: rejected because it clutters the repository and risks leaking generated content.

## Sources

- VS Code Extension API overview and editor decoration references: [code.visualstudio.com/api/extension-guides/overview](https://code.visualstudio.com/api/extension-guides/overview)
- VS Code webview UX guidance: [code.visualstudio.com/api/ux-guidelines/webviews](https://code.visualstudio.com/api/ux-guidelines/webviews)
- GitHub REST API getting started and issue creation examples: [docs.github.com/en/rest/using-the-rest-api/getting-started-with-the-rest-api](https://docs.github.com/en/rest/using-the-rest-api/getting-started-with-the-rest-api)
