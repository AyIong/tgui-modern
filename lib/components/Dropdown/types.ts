import type { ReactNode } from 'react';
import type { BoxProps } from '../Box/types';
import type { ButtonBaseProps } from '../Button/types';
import type { IconProps } from '../Icon/types';
import type { DropdownMenuProps } from './DropdownMenu/types';

export type DropdownEntry = {
	displayText: ReactNode;
	value: string | number;
};

export type DropdownOption = string | DropdownEntry;

export type DropdownProps = {
	/** An array of strings which will be displayed in the
		dropdown when open. See Dropdown.tsx for more advanced usage with DropdownEntry */
	options: DropdownOption[];
} & Partial<{
	/** Icon to display in dropdown button */
	icon: IconProps;
	/** Whether the icon should be displayed alone */
	iconOnly: boolean;
	/** Whether to display previous / next buttons */
	buttons: boolean;
	/** Overwrites selection text with this. Good for objects etc. */
	displayText: ReactNode;
	/** Width of the dropdown menu in box units. Default use dropdown width */
	menuWidth: number;
	/**
	 * Maximum number of items to show when dropdown opened.
	 * Limited to 20
	 */
	maxItems: number;
	/** Text to show when nothing has been selected. */
	placeholder: string;
	/** Currently selected entry to display. Can be left stateless to permanently display this value. */
	selected: DropdownOption | null | undefined;
	/** Called when dropdown button is clicked */
	onClick: (event) => void;
	/** Called when a value is picked from the list, `value` is the value that was picked */
	onSelected: (value: any) => void;
}> &
	Pick<ButtonBaseProps, 'color' | 'disabled' | 'variant'> &
	BoxProps;

export type DropdownButtonsProps = Pick<DropdownMenuProps, 'options' | 'selected' | 'onSelected'> &
	Pick<ButtonBaseProps, 'color' | 'disabled' | 'variant'>;
