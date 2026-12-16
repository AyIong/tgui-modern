import type { ReactNode } from 'react';
import type { CssColors } from 'tgui-modern/common/constants';
import type { IconProps } from '../Icon/types';
import type { DropdownMenuProps } from './DropdownMenu/types';

// Typescript will say you to fuck off when you try to use iconOnly without icon
type DropdownIconProps =
	| {
			/** Icon to display in dropdown button */
			icon?: IconProps;
			/** Whether the icon should be displayed alone */
			iconOnly?: never;
	  }
	| { icon: IconProps; iconOnly?: boolean };

export type DropdownProps = Partial<{
	/** Whether to display previous / next buttons */
	buttons: boolean;
	/** Chages component color */
	color: CssColors;
	/** Disables the dropdown */
	disabled: boolean;
	/** Overwrites selection text with this. Good for objects etc. */
	displayText: ReactNode;
	/** Width of the dropdown menu in box units. Default use dropdown width */
	menuWidth: number;
	/** Text to show when nothing has been selected. */
	placeholder: string;
	/** Called when dropdown button is clicked */
	onClick: (event) => void;
}> &
	DropdownMenuProps &
	DropdownIconProps;

export type DropdownButtonsProps = Pick<DropdownProps, 'disabled'> &
	Pick<DropdownMenuProps, 'options' | 'selected' | 'onSelected'>;
