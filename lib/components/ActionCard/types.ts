import type { ReactNode } from 'react';
import type { ButtonBaseProps } from '../Button/types';
import type { IconProps } from '../Icon/types';

export type ActionCardProps = Partial<{
	/** Additional buttons on the right. */
	buttons: ReactNode;
	/** Text under children. */
	description: ReactNode;
	/** Icon on the left. */
	startIcon: IconProps;
	/** Icon on the right.  */
	endIcon: IconProps;
}> &
	Omit<ButtonBaseProps, 'fluid' | 'variant' | 'innerStyle' | 'onRightClick'>;
