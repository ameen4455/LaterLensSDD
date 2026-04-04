# Tasks: Later Comment Issue Drafts

**Input**: Design documents from `/specs/001-later-issue-drafts/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Test tasks are included because the plan and quickstart explicitly define unit and integration validation for the extension workflow.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the VS Code extension project and baseline tooling

- [X] T001 Scaffold the extension project with `npx --package yo --package generator-code -- yo code .` at repository root
- [X] T002 Configure extension package metadata, scripts, and command contributions in package.json
- [X] T003 [P] Configure TypeScript build and extension-host launch settings in tsconfig.json and .vscode/launch.json
- [X] T004 [P] Configure test runners and scripts for Vitest and `@vscode/test-cli` in package.json, vitest.config.ts, and .vscode-test.mjs
- [X] T005 Create the planned source and test directory structure in src/, media/draftPanel/, tests/unit/, and tests/integration/

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Implement typed feature contracts for draft, repository, and credential flows in src/types/contracts.ts
- [X] T007 [P] Implement extension settings access for endpoint, model, and timeout in src/settings/extensionSettings.ts
- [X] T008 [P] Implement SecretStorage-backed GitHub credential storage in src/github/secretStorageCredentialStore.ts
- [X] T009 [P] Implement workspace git metadata reading and GitHub repo parsing in src/github/gitMetadataReader.ts and src/github/repositoryResolver.ts
- [X] T010 Implement shared error presentation and recovery messaging in src/util/errorPresenter.ts
- [X] T011 Implement extension activation, command registration, and shared service wiring in src/extension.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Generate an issue draft from a code comment (Priority: P1) 🎯 MVP

**Goal**: Detect eligible `later:` comments, expose the hover action, open the draft panel immediately, and generate a first draft with surrounding code context.

**Independent Test**: Open a file containing an unlinked `later:` comment, use the visible hover context-menu action, confirm the panel opens with a loader immediately, and verify generated title/body appear from the 10-line-before/after context.

### Tests for User Story 1

- [X] T012 [P] [US1] Add unit tests for later comment matching and linked-comment exclusion in tests/unit/laterCommentMatcher.test.ts
- [X] T013 [P] [US1] Add unit tests for surrounding-context extraction in tests/unit/draftContextBuilder.test.ts
- [X] T014 [P] [US1] Add integration coverage for gutter decoration and hover-triggered draft opening in tests/integration/decoration-flow.test.ts
- [X] T015 [P] [US1] Add integration coverage for loader-first draft panel generation flow in tests/integration/draft-panel-flow.test.ts

### Implementation for User Story 1

- [X] T016 [P] [US1] Implement `later:` detection and candidate extraction in src/comments/laterCommentMatcher.ts and src/comments/laterCommentScanner.ts
- [X] T017 [P] [US1] Implement source context extraction and line anchoring in src/draft/draftContextBuilder.ts and src/util/documentPositionTracker.ts
- [X] T018 [P] [US1] Implement gutter decorations and hover context-menu affordance in src/decorations/gutterDecoration.ts and src/decorations/hoverProvider.ts
- [X] T019 [P] [US1] Implement OpenAI-compatible draft generation service in src/draft/draftGenerationService.ts
- [X] T020 [US1] Implement draft session state management in src/draft/draftSessionStore.ts
- [X] T021 [US1] Implement draft panel webview shell, loader state, and message bridge in src/draft/draftPanel.ts, media/draftPanel/index.html, media/draftPanel/panel.js, and media/draftPanel/panel.css
- [X] T022 [US1] Implement the generate draft command flow in src/commands/generateDraft.ts
- [X] T023 [US1] Wire document scanning, decoration refresh, and generate command registration in src/extension.ts

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Refine the draft before publishing (Priority: P2)

**Goal**: Let developers edit drafts, request rewrites, and keep panel state consistent through regeneration and failure handling.

**Independent Test**: Starting from a generated draft, manually edit the title/body, request regeneration with rewrite guidance, and confirm the panel replaces the draft while preserving recoverable state and clear errors on failure.

### Tests for User Story 2

- [X] T024 [P] [US2] Add unit tests for draft session transitions and loader/error states in tests/unit/draftSessionStore.test.ts
- [X] T025 [P] [US2] Add integration coverage for regeneration and manual edit synchronization in tests/integration/draft-panel-flow.test.ts

### Implementation for User Story 2

- [X] T026 [P] [US2] Extend the draft generation service to support rewrite guidance in src/draft/draftGenerationService.ts
- [X] T027 [P] [US2] Implement editable draft synchronization and regenerate actions in media/draftPanel/panel.js and src/draft/draftPanel.ts
- [X] T028 [US2] Implement regeneration command handling and failure recovery in src/commands/regenerateDraft.ts
- [X] T029 [US2] Persist latest editable draft state and rewrite prompts in src/draft/draftSessionStore.ts
- [X] T030 [US2] Strengthen panel error messaging and retry affordances in src/util/errorPresenter.ts and media/draftPanel/index.html

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Publish to GitHub and mark the source comment (Priority: P3)

**Goal**: Publish an approved draft to GitHub using repository metadata and secure credentials, then rewrite the original source comment safely.

**Independent Test**: Publish an approved draft from the panel, confirm repository resolution from `.git`, secure token retrieval from SecretStorage, successful issue creation, and comment rewrite to `later (GH-123): Issue title` with future detection disabled.

### Tests for User Story 3

- [X] T031 [P] [US3] Add unit tests for git metadata parsing and repository resolution in tests/unit/gitMetadataReader.test.ts and tests/unit/repositoryResolver.test.ts
- [X] T032 [P] [US3] Add unit tests for SecretStorage-backed credential handling in tests/unit/secretStorageCredentialStore.test.ts
- [X] T033 [P] [US3] Add unit tests for safe comment rewrite formatting and line matching in tests/unit/commentRewriteService.test.ts
- [X] T034 [P] [US3] Add integration coverage for publish success and failure flows in tests/integration/publish-issue-flow.test.ts

### Implementation for User Story 3

- [X] T035 [P] [US3] Implement GitHub token retrieval and validation in src/github/githubAuthService.ts and src/github/secretStorageCredentialStore.ts
- [X] T036 [P] [US3] Implement GitHub issue publication using repository context in src/github/issuePublisher.ts
- [X] T037 [P] [US3] Implement source comment rewrite and linked-line exclusion in src/comments/commentRewriteService.ts and src/comments/laterCommentMatcher.ts
- [X] T038 [US3] Implement publish command orchestration across repo resolution, credential access, and issue creation in src/commands/publishIssue.ts
- [X] T039 [US3] Integrate publish success state, rewritten line updates, and publish error feedback in src/draft/draftPanel.ts and media/draftPanel/panel.js
- [X] T040 [US3] Wire publish command registration and post-publish decoration refresh in src/extension.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T041 [P] Update extension usage and configuration documentation in README.md and specs/001-later-issue-drafts/quickstart.md
- [X] T042 Harden cross-cutting validation and recovery behavior for missing settings, missing credentials, and unsupported git remotes in src/util/errorPresenter.ts and src/github/
- [X] T043 [P] Run and fix the planned unit and integration suites via package.json scripts and tests/
- [ ] T044 Validate the end-to-end quickstart workflow against specs/001-later-issue-drafts/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - MVP with no dependency on later stories
- **User Story 2 (P2)**: Depends on User Story 1 because regeneration builds on the draft panel and generation session model
- **User Story 3 (P3)**: Depends on User Stories 1 and 2 because publication uses the finalized panel workflow and editable draft state

### Within Each User Story

- Tests should be added before or alongside implementation for the same behavior
- Parsing and data structures before command orchestration
- Services before command wiring
- Panel/state updates before end-to-end flow completion

### Parallel Opportunities

- Setup tasks marked `[P]` can run in parallel after scaffolding
- Foundational tasks T007-T009 can run in parallel
- User Story 1 tests T012-T015 and implementation tasks T016-T019 can run in parallel by file group
- User Story 2 tests T024-T025 can run in parallel, and T026-T027 can proceed in parallel before command wiring
- User Story 3 tests T031-T034 can run in parallel, and T035-T037 can proceed in parallel before publish orchestration

---

## Parallel Example: User Story 1

```bash
# Launch User Story 1 tests together:
Task: "Add unit tests for later comment matching and linked-comment exclusion in tests/unit/laterCommentMatcher.test.ts"
Task: "Add unit tests for surrounding-context extraction in tests/unit/draftContextBuilder.test.ts"
Task: "Add integration coverage for gutter decoration and hover-triggered draft opening in tests/integration/decoration-flow.test.ts"
Task: "Add integration coverage for loader-first draft panel generation flow in tests/integration/draft-panel-flow.test.ts"

# Launch User Story 1 implementation slices together:
Task: "Implement `later:` detection and candidate extraction in src/comments/laterCommentMatcher.ts and src/comments/laterCommentScanner.ts"
Task: "Implement source context extraction and line anchoring in src/draft/draftContextBuilder.ts and src/util/documentPositionTracker.ts"
Task: "Implement gutter decorations and hover context-menu affordance in src/decorations/gutterDecoration.ts and src/decorations/hoverProvider.ts"
Task: "Implement OpenAI-compatible draft generation service in src/draft/draftGenerationService.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate draft generation independently before moving on

### Incremental Delivery

1. Ship the scaffold, settings, secure credential storage, and core extension wiring
2. Add User Story 1 for visible draft generation from `later:` comments
3. Add User Story 2 for editable regeneration and robust panel state
4. Add User Story 3 for GitHub publication and comment rewrite
5. Finish with polish, validation, and documentation

### Parallel Team Strategy

1. One developer handles scaffolding and extension infrastructure
2. One developer can own comment detection and draft generation while another prepares panel and test scaffolding
3. After US1 lands, regeneration and publish work can split across panel state and GitHub integration paths

---

## Notes

- `[P]` tasks touch different files and can proceed concurrently
- `[US1]`, `[US2]`, and `[US3]` map directly to the prioritized user stories in spec.md
- Each story phase ends with an independently testable checkpoint
- User Story 1 is the suggested MVP scope
