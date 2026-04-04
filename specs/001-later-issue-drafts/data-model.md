# Data Model: Later Comment Issue Drafts

## LaterCommentCandidate

**Purpose**: Represents a source-code line eligible for draft generation.

**Fields**
- `documentUri`: Canonical identifier of the open file.
- `lineNumber`: Zero-based line number of the detected comment.
- `originalLineText`: Full source line before any rewrite.
- `commentText`: Parsed reminder text associated with the `later:` comment.
- `beforeContext`: Up to 10 lines preceding the detected line.
- `afterContext`: Up to 10 lines following the detected line.
- `isLinked`: Whether the line already matches the linked issue format.
- `linkedIssueNumber`: Issue number extracted from a linked comment, when present.
- `linkedIssueTitle`: Issue title extracted from a linked comment, when present.

**Validation Rules**
- A candidate is eligible only if it begins with `later:` and does not already match `later (GH-<number>):`.
- Context arrays may contain fewer than 10 lines near file boundaries.
- `originalLineText` must be retained so rewrite safety checks can confirm the intended line is still present.

**Lifecycle**
1. Detected during document scan or refresh.
2. Decorated in the editor if eligible.
3. Bound to a draft session when the user triggers draft generation.
4. Converted to a linked state after successful issue creation and source rewrite.

## IssueDraftSession

**Purpose**: Tracks the working draft attached to one `LaterCommentCandidate`.

**Fields**
- `sessionId`: Unique in-memory session identifier.
- `candidateKey`: Stable key derived from document URI and line anchor.
- `draftTitle`: Current editable issue title.
- `draftBody`: Current editable issue body.
- `rewritePrompt`: Latest user-provided rewrite instruction, if any.
- `status`: `idle`, `generating`, `ready`, `regenerating`, `publishing`, or `failed`.
- `loadingMessage`: User-facing loader text shown while generating or regenerating.
- `lastGeneratedAt`: Timestamp of the latest successful generation.
- `errorMessage`: Recoverable error detail shown in the panel, if any.

**Validation Rules**
- `draftTitle` and `draftBody` must be non-empty before publication.
- `loadingMessage` must be populated whenever `status` is `generating` or `regenerating`.
- Only one active session may own a given `candidateKey` at a time.

**Lifecycle**
1. Created when the user invokes the hover action.
2. Panel opens and enters `generating`.
3. Session becomes `ready` after content is returned.
4. Session may cycle through `regenerating` as the user revises the prompt.
5. Session reaches `publishing` during issue creation, then succeeds or falls back to `failed`.

## GenerationSettings

**Purpose**: Stores extension-level configuration for draft generation.

**Fields**
- `endpointUrl`: Base URL for the OpenAI-compatible endpoint.
- `modelName`: Configured model identifier.
- `requestTimeoutMs`: Bounded timeout for generation calls.

**Validation Rules**
- `endpointUrl` must be present and syntactically valid before generation starts.
- `modelName` must be present before generation starts.
- `requestTimeoutMs` falls back to a default if unspecified.

## RepositoryContext

**Purpose**: Represents the publish target resolved from workspace git metadata.

**Fields**
- `gitDirPath`: Path to the workspace `.git` folder or metadata file.
- `remoteUrl`: Remote URL extracted from git metadata.
- `owner`: GitHub repository owner or organization.
- `repo`: GitHub repository name.
- `authProvider`: Authentication provider identifier used for publication.

**Validation Rules**
- `owner` and `repo` must resolve before publication begins.
- `remoteUrl` must correspond to a supported GitHub remote format.
- The resolved repository must come from the current workspace `.git` metadata.

## PublishedIssueLink

**Purpose**: Captures the successful result of issue publication.

**Fields**
- `issueNumber`: Numeric GitHub issue number.
- `issueTitle`: Final title at publish time.
- `issueUrl`: Browser URL of the created issue.
- `rewrittenLineText`: Final replacement comment in the format `later (GH-123): Issue title`.

**Validation Rules**
- `issueNumber` must be present before any source rewrite occurs.
- `rewrittenLineText` must be generated from the returned issue data, not from stale draft text.

## Relationships

- One `LaterCommentCandidate` may create zero or one active `IssueDraftSession`.
- One `IssueDraftSession` may publish to one `PublishedIssueLink`.
- One `GenerationSettings` record applies across many sessions.
- One `RepositoryContext` may be reused across many publish operations in the same workspace.
