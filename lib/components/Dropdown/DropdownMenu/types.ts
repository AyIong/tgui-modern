import type { Placement } from '@floating-ui/react';
import type { CSSProperties, Ref } from 'react';
import type { BoxProps } from 'tgui-modern/components/Box/types';

export type DropdownOption = string | DropdownEntry;

export type DropdownEntry = {
	displayText: string;
	value: string | number;
};

type DropdownSelectionProps = {
	/** Currently selected entry to display. Can be left stateless to permanently display this value. */
	selected: DropdownOption | null | undefined;
	/** Called when a value is picked from the list, `value` is the value that was picked */
	onSelected: (value: any) => void;
};

export type DropdownMenuProps = {
	/** An array of strings which will be displayed in the
  dropdown when open. See Dropdown.tsx for more advanced usage with DropdownEntry */
	options: DropdownOption[];
} & Partial<{
	/**
	 * Maximum number of items to show when dropdown opened.
	 * Limited to 20
	 */
	maxItems: number;
}> &
	DropdownSelectionProps &
	Omit<BoxProps, 'maxHeight' | 'ref'>;

export type DropdownMenuEntryProps = {
	option: DropdownOption;
	/** Value of the currently selected option */
	selectedValue?: string | number;
	highlighted?: boolean;
} & Pick<DropdownSelectionProps, 'onSelected'>;

export type DropdownMenuFloatingProps = {
	ref: Ref<HTMLDivElement>;
	styles: CSSProperties;
	position: Placement;
	transitionStatus: string;
};
