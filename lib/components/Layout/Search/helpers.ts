import { uiRootId } from 'tgui-modern/common/constants';

export const searchDebounceDelay = 500;

export const ALL_RESULTS = 'search-results';
export const SELECTED_RESULT = 'search-selected';

export function findRanges(query: string): Range[] {
	const ranges: Range[] = [];
	if (!query) {
		return ranges;
	}

	const rootNode = document.querySelector(`#${uiRootId}`);
	if (!rootNode) {
		return ranges;
	}

	const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
		acceptNode(node) {
			const element = node.parentElement;
			if (!element || !node.nodeValue?.trim()) {
				return NodeFilter.FILTER_REJECT;
			}

			if (element.closest('.layout-search')) {
				return NodeFilter.FILTER_REJECT;
			}

			if (element.checkVisibility && !element.checkVisibility()) {
				return NodeFilter.FILTER_REJECT;
			}

			return NodeFilter.FILTER_ACCEPT;
		},
	});

	const queryLower = query.toLowerCase();
	for (let node = walker.nextNode(); node; node = walker.nextNode()) {
		const text = node.nodeValue?.toLowerCase() || '';
		let position = text.indexOf(queryLower);
		while (position !== -1) {
			const range = new Range();
			range.setStart(node, position);
			range.setEnd(node, position + queryLower.length);
			ranges.push(range);
			position = text.indexOf(queryLower, position + queryLower.length);
		}
	}
	return ranges;
}
