import type { ReactElement, ReactNode } from 'react';
import type { BoxProps } from '../Box/types';

export type DrawerProps = {
	children: ReactNode;
} & Partial<{
	title: ReactNode;
	footer: ReactNode;
	/** Enabling interaction with content outside the Drawer. */
	nonModal: boolean;
	// The edge of the UI from which the drawer will slide out.
	position: 'top' | 'right' | 'bottom' | 'left' | undefined;
	// Fires when open state changes.
	onOpenChange: (open) => void;
}> &
	DrawerStateControlProps &
	BoxProps;

/** trigger or isOpen required */
type DrawerStateControlProps =
	| {
			/**
			 * Allows for manual control of the component's state,
			 * while disabling the dimmer and enabling interaction
			 * with content outside the Drawer.
			 */
			isOpen: boolean;
			trigger?: never;
	  }
	| {
			// An element that, when clicked, will open the Drawer.
			trigger: ReactElement | false;
			isOpen?: never;
	  };
