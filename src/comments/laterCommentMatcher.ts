export interface LaterMatchResult {
	commentText: string;
	isLinked: boolean;
	linkedIssueNumber?: number;
	linkedIssueTitle?: string;
}

const LATER_PATTERN = /^(?<prefix>\s*(?:\/\/+|#|--|\*+|\/\*+)?\s*)later:\s*(?<comment>.*)$/i;
const LINKED_PATTERN = /^(?<prefix>\s*(?:\/\/+|#|--|\*+|\/\*+)?\s*)later\s*\(GH-(?<number>\d+)\):\s*(?<title>.*)$/i;

export class LaterCommentMatcher {
	match(line: string): LaterMatchResult | undefined {
		const linked = line.match(LINKED_PATTERN);
		if (linked?.groups) {
			return {
				commentText: linked.groups.title.trim(),
				isLinked: true,
				linkedIssueNumber: Number(linked.groups.number),
				linkedIssueTitle: linked.groups.title.trim() || undefined,
			};
		}

		const unlinked = line.match(LATER_PATTERN);
		if (!unlinked?.groups) {
			return undefined;
		}

		return {
			commentText: unlinked.groups.comment.trim(),
			isLinked: false,
		};
	}
}
