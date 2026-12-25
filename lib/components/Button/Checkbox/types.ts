import type { IconNamesUnion } from 'tgui-modern/components/Icon/types';
import type { ButtonBaseProps } from '../types';

export type CheckboxProps = Partial<{
	checked: boolean;
	startIcon: IconNamesUnion;
}> &
	Omit<ButtonBaseProps, 'selected'>;
