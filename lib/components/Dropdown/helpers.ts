import type { ReactNode } from 'react';
import type { DropdownOption } from './types';

export enum DIRECTION {
	Next = 'next',
	Previous = 'previous',
}

export const maxItemsDefault = 9;
export const maxItemsLimit = 20;
export const entryClassName = 'dropdown-menu-entry';
export const entryClassNames = ['dropdown-menu-entry', 'button', 'transparent', 'pal-primary'];

export function getOptionValue(option: DropdownOption): string | number {
	return typeof option === 'string' ? option : option.value;
}

export function getOptionDisplayText(option: DropdownOption): string | ReactNode {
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

// Get max height, depend on maxItems and entryHeight
// By default, returns 10 * ~20 (~200px)
export function getMaxHeight(maxItems: number | undefined, entryHeight: number): number {
	return Math.min(maxItems || maxItemsDefault, maxItemsLimit) * entryHeight;
}
