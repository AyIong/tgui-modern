import { ButtonContainer, ButtonContent, ButtonIcon } from '../parts';
import type { CheckboxProps } from './types';

/**
 * ## Checkbox
 * A ghetto checkbox, made entirely using existing Button API.
 */
export function Checkbox(props: CheckboxProps) {
	const { children, checked, variant, startIcon, ...rest } = props;

	return (
		<ButtonContainer variant={variant || 'transparent'} selected={checked} {...rest}>
			<ButtonIcon name={startIcon || (checked ? 'square-check' : 'square-o')} />
			<ButtonContent>{children}</ButtonContent>
		</ButtonContainer>
	);
}
