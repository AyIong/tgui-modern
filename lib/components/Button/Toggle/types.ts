import type { ReactNode } from 'react';
import type { ButtonBaseProps } from '../types';

export type ToggleProps = {
	children: ReactNode;
} & Partial<{
	/** Same as selected on default button. */
	toggled: boolean;
	/** Toggle title. Makes description from children. */
	title: ReactNode;
	/** Removes border and background color. */
	transparent: boolean;
}> &
	Omit<ButtonBaseProps, 'selected' | 'variant' | 'fluid'>;
