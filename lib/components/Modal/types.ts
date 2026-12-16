import type { ReactNode } from 'react';
import type { BoxProps } from '../Box/types';

export type ModalProps = {
	/** The content of the modal. */
	children: ReactNode;
} & Partial<{
	/** Fires once the enter key is pressed */
	onEnter: (event) => void;
	/** Fires once the escape key is pressed */
	onEscape: (event) => void;
}> &
	BoxProps;

export type OpenModalProps = {
	/** The content of the modal. */
	content: ReactNode;
} & Partial<{
	/** The title of the modal. */
	title: ReactNode;
}> &
	Omit<ModalProps, 'children'>;

export type ModalEntry = { id: number; props: OpenModalProps };
