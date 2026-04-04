# Implementation Plan: Later Comment Issue Drafts

**Branch**: `001-later-issue-drafts` | **Date**: 2026-04-04 | **Spec**: [specs/001-later-issue-drafts/spec.md](specs/001-later-issue-drafts/spec.md)
**Input**: Feature specification from `/specs/001-later-issue-drafts/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a VS Code extension scaffolded with `npx --package yo --package generator-code -- yo code .` that detects unlinked `later:` comments, decorates them in the gutter, exposes a visible hover context-menu action to generate a draft, opens a draft panel immediately with a loader while the API request runs, generates editable GitHub issue drafts through a configurable OpenAI-compatible endpoint, stores endpoint and model in settings while storing GitHub tokens in VS Code SecretStorage, re-reads endpoint and model settings for every generate and regenerate request without restart, prompts the developer to enter and save a GitHub token before publishing if none is stored, exposes commands to update or reset the stored token, publishes approved drafts to the current workspace GitHub repository resolved from the `.git` folder, and rewrites the original comment to `later (GH-123): Issue title` after successful issue creation.

## Technical Context

**Language/Version**: TypeScript 5.x in the VS Code extension host on Node.js 20+  
**Primary Dependencies**: `yo`, `generator-code`, VS Code Extension API, VS Code Webview API, VS Code Authentication API, VS Code SecretStorage API, built-in `fetch`  
**Storage**: VS Code user/workspace settings for endpoint and model; VS Code SecretStorage for GitHub token material; in-memory extension state and webview state for active draft sessions  
**Testing**: `@vscode/test-cli` for extension-host integration tests, Vitest for unit tests  
**Target Platform**: Visual Studio Code desktop extension host on macOS, Windows, and Linux  
**Project Type**: Single-project desktop editor extension  
**Performance Goals**: Detect and decorate `later:` comments in typical source files up to 5,000 lines within 200 ms; open the draft panel immediately on command invocation; transition from loading to generated content within 1 second after a successful response on normal network conditions; apply endpoint/model setting changes to later generate or regenerate actions without requiring restart  
**Constraints**: No automatic generation on detection or passive hover. The hover UI must expose a visible context-menu action. The draft panel must open before generation completes and show a loading indicator while the request is in progress. Repository resolution must use the workspace `.git` metadata. GitHub tokens managed by the extension must use SecretStorage rather than regular settings. Generate and regenerate actions must read current endpoint/model values at request time instead of caching them until restart. Publish must prompt for token capture when no stored token is available and must expose explicit token update/reset commands. Source comments must not be rewritten unless GitHub issue creation succeeds.  
**Scale/Scope**: One workspace repository as the default publish target, multiple eligible comments per file, one active draft session per source comment, and source files up to 1 MB

## Constitution Check

The current constitution file is still an uncustomized template with placeholder sections, so there are no project-specific gates to enforce yet. Planning proceeds under the default expectation that scope remains testable, documented, and reversible when failures occur.

**Pre-Phase-0 Gate Result**: PASS  
**Post-Phase-1 Gate Result**: PASS

## Project Structure

### Documentation (this feature)

```text
specs/001-later-issue-drafts/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── extension-surface.md
│   └── webview-message-contract.md
└── tasks.md
```

### Source Code (repository root)
```text
src/
├── extension.ts
├── commands/
│   ├── generateDraft.ts
│   ├── regenerateDraft.ts
│   └── publishIssue.ts
├── comments/
│   ├── commentRewriteService.ts
│   ├── laterCommentMatcher.ts
│   └── laterCommentScanner.ts
├── decorations/
│   ├── gutterDecoration.ts
│   └── hoverProvider.ts
├── draft/
│   ├── draftContextBuilder.ts
│   ├── draftGenerationService.ts
│   ├── draftPanel.ts
│   └── draftSessionStore.ts
├── github/
│   ├── gitMetadataReader.ts
│   ├── githubAuthService.ts
│   ├── issuePublisher.ts
│   ├── repositoryResolver.ts
│   └── secretStorageCredentialStore.ts
├── settings/
│   └── extensionSettings.ts
├── scaffolding/
│   └── generatorNotes.md
├── types/
│   └── contracts.ts
└── util/
    ├── documentPositionTracker.ts
    └── errorPresenter.ts

media/
└── draftPanel/
    ├── index.html
    ├── panel.js
    └── panel.css

tests/
├── unit/
│   ├── commentRewriteService.test.ts
│   ├── draftContextBuilder.test.ts
│   ├── draftSessionStore.test.ts
│   ├── gitMetadataReader.test.ts
│   ├── laterCommentMatcher.test.ts
│   ├── repositoryResolver.test.ts
│   └── secretStorageCredentialStore.test.ts
└── integration/
    ├── decoration-flow.test.ts
    ├── draft-panel-flow.test.ts
    └── publish-issue-flow.test.ts
```

**Structure Decision**: Use the official `yo code` scaffold as the project base, then layer feature modules by domain so comment detection, hover actions, live settings reads, draft lifecycle, token prompt and credential management flows, `.git` repository resolution, secure credential handling, and GitHub publishing remain separately testable. Keep the draft UI in a webview under `media/` because it needs richer editing and loading-state behavior than native prompts can provide.

## Complexity Tracking

No constitution violations or exceptional complexity waivers are required at this stage.
