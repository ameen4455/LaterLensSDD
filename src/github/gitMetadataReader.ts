import * as fs from "node:fs/promises";
import * as path from "node:path";
import * as vscode from "vscode";
import { GitMetadata } from "../types/contracts";

export class GitMetadataReader {
	async readFromWorkspace(workspaceFolder: vscode.WorkspaceFolder): Promise<GitMetadata> {
		const root = workspaceFolder.uri.fsPath;
		const gitPath = path.join(root, ".git");
		const stat = await fs.stat(gitPath);
		let gitDirPath = gitPath;

		if (stat.isFile()) {
			const gitFile = await fs.readFile(gitPath, "utf8");
			const match = gitFile.match(/gitdir:\s*(.+)/i);
			if (!match) {
				throw new Error("Unable to resolve git directory from .git file.");
			}
			gitDirPath = path.resolve(root, match[1].trim());
		}

		const configPath = path.join(gitDirPath, "config");
		const config = await fs.readFile(configPath, "utf8");
		const remoteUrl = this.extractGithubRemote(config);
		if (!remoteUrl) {
			throw new Error("No GitHub remote found in workspace git metadata.");
		}

		return {
			gitDirPath,
			configPath,
			remoteUrl,
		};
	}

	private extractGithubRemote(config: string): string | undefined {
		const remotes = [...config.matchAll(/\[remote "([^"]+)"\][\s\S]*?url = (.+)/g)];
		const preferred = remotes.find((remote) => remote[1] === "origin" && remote[2].includes("github.com"));
		if (preferred) {
			return preferred[2].trim();
		}

		return remotes.find((remote) => remote[2].includes("github.com"))?.[2].trim();
	}
}
