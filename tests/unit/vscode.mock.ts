export class Uri {
	constructor(public readonly fsPath: string) {}

	static file(fsPath: string): Uri {
		return new Uri(fsPath);
	}

	toString(): string {
		return this.fsPath;
	}
}

export class Range {
	constructor(
		public readonly startLine: number,
		public readonly startCharacter: number,
		public readonly endLine: number,
		public readonly endCharacter: number
	) {}
}
