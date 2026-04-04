# Contract: Extension Surface

## Commands

| Command ID | Trigger | Input | Output / Side Effect |
|------------|---------|-------|----------------------|
| `laterlens.generateDraft` | Visible hover context-menu action, command palette, or editor context action on an eligible `later:` line | Active editor and line selection | Opens or focuses the draft panel immediately, shows loading state, and starts draft generation |
| `laterlens.regenerateDraft` | Draft panel action | Existing session plus rewrite instruction | Replaces the draft title and body with regenerated content |
| `laterlens.publishIssue` | Draft panel action | Editable draft title/body plus repository context | Creates a GitHub issue and rewrites the source comment |
| `laterlens.updateGithubToken` | Command palette or extension action | Optional replacement token input | Saves or replaces the GitHub token in VS Code SecretStorage |
| `laterlens.resetGithubToken` | Command palette or extension action | Confirmation from the developer | Removes the stored GitHub token from VS Code SecretStorage |
| `laterlens.refreshDecorations` | Document change or manual refresh command | Workspace documents | Re-scans documents and updates eligible gutter decorations |

## Configuration Keys

| Key | Type | Required | Description |
|-----|------|----------|-------------|
| `laterlens.endpointUrl` | string | Yes | Base URL for the OpenAI-compatible generation endpoint |
| `laterlens.modelName` | string | Yes | Model identifier sent with generation requests |
| `laterlens.requestTimeoutMs` | number | No | Timeout for generation requests |

**Settings behavior**: `laterlens.endpointUrl` and `laterlens.modelName` are read live by the extension host for each generate and regenerate request, including requests started from an already-open draft panel, so no restart or panel reopen is required after configuration changes.

## Secure Storage Contract

| Secret Key | Purpose |
|------------|---------|
| `laterlens.githubToken` | Stores the GitHub token in VS Code SecretStorage when token-based publication is used |

**Credential behavior**: `laterlens.publishIssue` must check for an available `laterlens.githubToken` before issuing the GitHub API call. If no token exists, the extension must prompt the developer to enter and save one or cancel publication without modifying the source comment.

## Draft Generation Request Contract

```json
{
  "model": "string",
  "input": {
    "commentLine": "string",
    "beforeContext": ["string"],
    "afterContext": ["string"],
    "rewriteInstruction": "string | null",
    "outputFormat": {
      "title": "single concise issue title",
      "body": "markdown issue description"
    }
  }
}
```

## Draft Generation Response Contract

```json
{
  "title": "string",
  "body": "string"
}
```

## GitHub Publish Contract

**Method**: `POST`  
**Path**: `/repos/{owner}/{repo}/issues`

**Request body**

```json
{
  "title": "string",
  "body": "string"
}
```

**Successful result**

```json
{
  "number": 123,
  "title": "string",
  "html_url": "https://github.com/owner/repo/issues/123"
}
```
