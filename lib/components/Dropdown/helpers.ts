import type { DropdownOption } from './DropdownMenu/types';

export enum DIRECTION {
	Next = 'next',
	Previous = 'previous',
}

export const maxItemsDefault = 10;
export const maxItemsLimit = 20;
export const entryClassName = 'dropdown-menu-entry';
export const entryClassNames = ['dropdown-menu-entry', 'button', 'transparent', 'pal-primary'];

export function getOptionValue(option: DropdownOption): string | number {
	return typeof option === 'string' ? option : option.value;
}

export function getOptionDisplayText(option: DropdownOption): string {
	return typeof option === 'string' ? option : option.displayText;
}

export function getOptionIndex(
	options: DropdownOption[],
	optionToFind: DropdownOption | null | undefined,
) {
	if (!optionToFind) {
		return -1;
	}

	const valueToFind = getOptionValue(optionToFind);
	return options.findIndex((option) => getOptionValue(option) === valueToFind);
}

// Scroll only the dropdown viewport (not the page) so the entry is centered
export function scrollToElement(viewport: HTMLElement, entryIndex: number): void {
	const entry = viewport.querySelectorAll(`.${entryClassName}`)[entryIndex];
	if (!entry) {
		return;
	}

	const viewportRect = viewport.getBoundingClientRect();
	const entryRect = entry.getBoundingClientRect();
	const centerOffset = (viewport.clientHeight - entryRect.height) / 2;
	viewport.scrollTop += entryRect.top - viewportRect.top - centerOffset;
}

// Get max height, depend on maxItems and entryHeight
// By default, returns 10 * ~20 (~200px)
export function getMaxHeight(maxItems: number | undefined, entryHeight: number): number {
	return Math.min(maxItems || maxItemsDefault, maxItemsLimit) * entryHeight;
}
