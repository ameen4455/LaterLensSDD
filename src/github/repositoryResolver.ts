import * as vscode from "vscode";
import { GitMetadataReader } from "./gitMetadataReader";
import { RepositoryContext } from "../types/contracts";

export class RepositoryResolver {
	constructor(private readonly metadataReader: GitMetadataReader) {}

	async resolve(workspaceFolder: vscode.WorkspaceFolder): Promise<RepositoryContext> {
		const metadata = await this.metadataReader.readFromWorkspace(workspaceFolder);
		const parsed = this.parseRemoteUrl(metadata.remoteUrl);
		if (!parsed) {
			throw new Error("Unable to parse a GitHub owner/repository from the current workspace remote.");
		}

		return {
			gitDirPath: metadata.gitDirPath,
			remoteUrl: metadata.remoteUrl,
			owner: parsed.owner,
			repo: parsed.repo,
			authProvider: "github",
		};
	}

	parseRemoteUrl(remoteUrl: string): { owner: string; repo: string } | undefined {
		const trimmed = remoteUrl.trim();
		const httpsMatch = trimmed.match(/github\.com[/:]([^/]+)\/(.+?)(?:\.git)?$/i);
		if (httpsMatch) {
			return { owner: httpsMatch[1], repo: httpsMatch[2] };
		}

		const sshMatch = trimmed.match(/git@github\.com:([^/]+)\/(.+?)(?:\.git)?$/i);
		if (sshMatch) {
			return { owner: sshMatch[1], repo: sshMatch[2] };
		}

		return undefined;
	}
}
