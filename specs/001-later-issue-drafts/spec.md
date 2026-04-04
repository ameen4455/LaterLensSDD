# Feature Specification: Later Comment Issue Drafts

**Feature Branch**: `001-later-issue-drafts`  
**Created**: 2026-04-04  
**Status**: Draft  
**Input**: User description: "Create a VS Code extension that turns inline later: comments into fully-formed GitHub issues with an editable, rewriteable draft panel. The issue title and description would be generated through an api call of an OpenAI compatible endpoint. The endpoint and modelname would be stored in settings. The context include the the 10 lines before and 10 lines after the later: line. The detected line would be decorated with a gutter icon, which on hover would present an option to generate the draft. The user can regenerate the draft by describing what changes they would require. After creating an issue in github using the github api, rewrite the the later comment to include the issue id, which later would not be detected again. eg "later (GH-123):"."

## Clarifications

### Session 2026-04-04

- Q: Where should created GitHub issues be published by default? → A: Create issues in the current workspace repository using the currently authenticated GitHub account.
- Q: How should the original `later:` comment be rewritten after successful issue creation? → A: `later (GH-342): New title`
- Q: How should the extension project be scaffolded? → A: `npx --package yo --package generator-code -- yo code .`
- Q: Where should the GitHub repository information come from? → A: Extract it from the workspace `.git` folder.
- Q: How should draft generation be triggered and presented? → A: Show a visible context-menu action on hover, open the draft panel immediately on click, and show a loader while the API call is happening.
- Q: Where should the GitHub token be stored? → A: Store it in VS Code SecretStorage, not regular extension settings.
- Q: How should settings updates affect draft generation? → A: Updated endpoint and model settings should be used immediately by the draft panel without requiring a restart.
- Q: How should missing and managed GitHub tokens behave? → A: If no GitHub token is available at publish time, prompt the developer to enter and save one before issue creation, and provide commands to update or reset the stored token later.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate an issue draft from a code comment (Priority: P1)

A developer can identify an inline `later:` comment in an open file and generate a ready-to-review issue draft using the comment line plus nearby code context.

**Why this priority**: The core value of the feature is turning deferred code notes into actionable issue drafts without leaving the editor.

**Independent Test**: Can be fully tested by opening a file containing a new `later:` comment, invoking draft generation from the marked line, and confirming that a draft title and description are produced from the comment and surrounding context.

**Acceptance Scenarios**:

1. **Given** a file contains a plain `later:` comment with no linked issue ID, **When** the developer uses the visible hover context-menu action to generate a draft, **Then** the system opens the draft panel immediately, shows a loading indicator while the API call is in progress, and creates a draft title and description using the comment line and up to 10 lines of surrounding context before and after it.
2. **Given** a `later:` comment appears near the start or end of a file, **When** the developer generates a draft, **Then** the system uses all available surrounding lines without failing because fewer than 10 lines exist on one side.
3. **Given** a `later:` comment already includes a GitHub issue reference such as `(GH-123)`, **When** the file is scanned, **Then** that line is not offered again for draft generation.

---

### User Story 2 - Refine the draft before publishing (Priority: P2)

A developer can review the generated issue draft in an editor panel, edit it directly, and request a regenerated version by describing what should change.

**Why this priority**: Generated content needs to be trustworthy and adjustable before an issue is created in a shared project tracker.

**Independent Test**: Can be fully tested by generating a draft, editing its contents in the draft panel, requesting a rewrite with instructions, and confirming the updated draft remains editable before publication.

**Acceptance Scenarios**:

1. **Given** a generated draft is open in the draft panel, **When** the developer edits the title or description manually, **Then** those edits are preserved until the developer chooses to regenerate or publish.
2. **Given** a generated draft is open in the draft panel, **When** the developer provides rewrite guidance, **Then** the system produces a replacement draft that reflects the requested changes while keeping the comment and code context tied to the same source line.
3. **Given** draft generation or regeneration cannot be completed, **When** the failure occurs, **Then** the developer receives a clear error message and the original comment remains unchanged.
4. **Given** the developer changes the configured endpoint or model while the extension is running, **When** the developer generates or regenerates a draft afterward, **Then** the draft panel uses the updated settings immediately without requiring an extension restart.

---

### User Story 3 - Publish to GitHub and mark the source comment (Priority: P3)

A developer can publish the approved draft as a GitHub issue and have the original `later:` comment rewritten to include the created issue reference so it is no longer treated as a new reminder.

**Why this priority**: Publishing closes the loop between local code reminders and team-visible backlog tracking.

**Independent Test**: Can be fully tested by publishing a reviewed draft to GitHub, confirming the issue is created, and verifying the original comment is rewritten with the returned issue identifier.

**Acceptance Scenarios**:

1. **Given** a developer has an approved draft and valid GitHub access, **When** the developer creates the issue, **Then** the issue is created in the configured GitHub destination and the source comment is rewritten to place the issue reference immediately after `later` followed by the issue title, using the format `later (GH-123): Issue title`.
2. **Given** issue creation succeeds, **When** the source file is re-evaluated, **Then** the rewritten line is no longer detected as a new `later:` comment needing draft generation.
3. **Given** issue creation fails, **When** no issue ID is returned, **Then** the source comment is left unchanged and the developer is informed that publication did not complete.
4. **Given** a developer tries to publish without a stored GitHub token, **When** issue creation is about to begin, **Then** the system prompts the developer to enter and save a token in VS Code SecretStorage before continuing or cancelling publication.
5. **Given** a developer needs to rotate or remove stored credentials, **When** the developer uses the extension token-management commands, **Then** the system updates or resets the SecretStorage-backed GitHub token without requiring direct settings edits.

### Edge Cases

- A file contains multiple eligible `later:` comments; each line should be tracked and acted on independently.
- A `later:` line has already been rewritten to the linked format `later (GH-123): Issue title`; detection should avoid treating it as a new item.
- The developer tries to generate or publish a draft before required service settings, secure credentials, or access are available; the system should explain what is missing.
- The developer attempts to publish without a stored GitHub token; the system should prompt for token entry and save before continuing, or leave the draft unpublished if the prompt is cancelled.
- The developer changes endpoint or model settings while a draft panel is already open; subsequent generate or regenerate actions should use the updated settings instead of stale cached values.
- The workspace `.git` folder does not contain enough repository metadata to determine the GitHub owner and repository; publication should stop with a clear recovery message.
- The file changes between draft generation and issue publication; the system should update only the intended comment line or clearly stop if it can no longer identify the original line safely.
- The generated draft is empty, incomplete, or unsuitable; the developer should still be able to edit or retry without losing the originating comment.
- The developer needs to revoke or replace a stored GitHub token; the system should expose supported commands to update or reset the SecretStorage entry safely.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST detect inline comments that begin with `later:` and do not already contain a GitHub issue reference.
- **FR-002**: The system MUST visually mark each detected `later:` comment in the editor gutter.
- **FR-003**: The system MUST provide a visible context-menu action in the hover UI for each marked `later:` comment that allows the developer to start draft generation.
- **FR-004**: The system MUST generate issue drafts using the detected `later:` line together with up to 10 lines of file context before it and up to 10 lines after it.
- **FR-005**: The system MUST open the draft panel immediately when the developer invokes draft generation and show a loading indicator while the API call is in progress.
- **FR-006**: The system MUST let the developer review, edit, and replace the generated issue title and description in a draft panel before issue creation.
- **FR-007**: The system MUST allow the developer to request regeneration of the draft by supplying rewrite guidance in plain language.
- **FR-008**: The system MUST let the developer store and update the issue-generation service endpoint and model selection in extension settings.
- **FR-009**: The system MUST use the current endpoint and model values from extension settings for each draft generation and regeneration request without requiring an extension restart.
- **FR-010**: The system MUST create a GitHub issue from the approved draft only after the developer explicitly confirms publication, using the currently authenticated GitHub account in the current workspace repository by default.
- **FR-011**: The system MUST determine the GitHub owner and repository for publication by reading the current workspace repository metadata from the `.git` folder.
- **FR-012**: The system MUST store any GitHub token it manages in VS Code SecretStorage rather than regular extension settings.
- **FR-013**: The system MUST prompt the developer to enter and save a GitHub token in VS Code SecretStorage if no token is available when issue creation is requested, before attempting to create the issue.
- **FR-014**: The system MUST provide commands that let the developer update or reset the stored GitHub token without editing regular extension settings.
- **FR-015**: The system MUST rewrite the originating `later:` comment after successful issue creation to include the returned GitHub issue reference followed by the issue title in the format `later (GH-123): Issue title`.
- **FR-016**: The system MUST stop detecting a `later:` comment as a new draft candidate after that comment has been rewritten in the linked format `later (GH-123): Issue title`.
- **FR-017**: The system MUST leave the original comment unchanged if draft generation, draft regeneration, token capture, or GitHub issue creation fails or is cancelled.
- **FR-018**: The system MUST show actionable error feedback when required settings, secure credentials, service access, repository resolution, or GitHub publication steps cannot be completed.
- **FR-019**: The project MUST be scaffolded using `npx --package yo --package generator-code -- yo code .`.

### Key Entities *(include if feature involves data)*

- **Later Comment**: A source-code comment beginning with `later:` that represents deferred work and may optionally become linked to a published GitHub issue.
- **Issue Draft**: A reviewable draft containing a proposed issue title, description, source comment reference, surrounding code context, and any developer-provided rewrite guidance.
- **Generation Settings**: User-managed configuration for the draft-generation service destination and selected model that is read live for each generate and regenerate action.
- **Secure Credential**: A GitHub token stored in VS Code SecretStorage for authenticated issue publication when token-based access is used.
- **Credential Command**: An extension command that updates or resets the SecretStorage-backed GitHub token used for issue publication.
- **Issue Linkage**: The association between a rewritten `later:` comment and the GitHub issue identifier created from it.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In usability testing, developers can generate an initial issue draft from a new `later:` comment in under 15 seconds.
- **SC-002**: At least 90% of generated drafts can be published after zero or one rewrite request during acceptance testing.
- **SC-003**: 100% of successfully published drafts result in the originating `later:` comment being rewritten with the created GitHub issue reference.
- **SC-004**: After comment rewrite, 100% of linked `later:` comments are excluded from future new-draft detection during regression testing.

## Assumptions

- Developers already have access to a GitHub destination where issues may be created.
- The current workspace contains a `.git` folder whose metadata can be used to resolve the GitHub repository for issue creation.
- GitHub credentials managed by the extension can be retrieved securely through VS Code SecretStorage rather than regular settings.
- Developers may be prompted to enter a GitHub token during publish if one is not already stored, and can later rotate or remove it through dedicated extension commands.
- Updated endpoint and model settings are expected to take effect immediately for future draft requests without restarting the extension.
- Developers are comfortable reviewing and editing generated issue text before publication.
- Only comments explicitly beginning with `later:` are in scope for automatic detection in this feature.
- Rewriting the original comment to include the GitHub reference is an acceptable audit trail for linking code reminders to backlog items.
