import type { ReactElement, ReactNode } from 'react';
import type { BoxProps } from '../Box/types';

export type ModalProps = {
	/** The content of the modal. */
	children: ReactNode;
} & Partial<{
	/** The title of the modal. */
	title: ReactNode;
	/** The footer of the modal. */
	footer: ReactNode;
	/** Fires when Modal open state changes. */
	onOpenChange: (open: boolean) => void;
}> &
	ModalStateControlProps &
	BoxProps;

/** trigger or isOpen required */
type ModalStateControlProps =
	| {
			/**
			 * Controls Modal open state.
			 * Cannot be used if trigger present.
			 */
			isOpen: boolean;
			trigger?: never;
	  }
	| {
			/**
			 * Element that will allow Modal control own state
			 * Button for example
			 */
			trigger: ReactElement | false;
			isOpen?: never;
	  };
