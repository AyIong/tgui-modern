import { classes } from 'tgui-modern/common/react';
import { useButton } from 'tgui-modern/hooks/useButton';
import { Checkbox } from './Checkbox';
import { Confirm } from './Confirm';
import { ButtonFile } from './File';
import { ButtonInput } from './Input';
import { ButtonContainer, ButtonContent, renderIcon } from './parts';
import { Toggle } from './Toggle';
import type { ButtonProps } from './types';

/**
 * ## Button
 *
 * Buttons allow users to take actions, and make choices, with a single click.
 */
export function Button(props: ButtonProps) {
	const {
		children,
		circular,
		startIcon,
		endIcon,
		disabled,
		className,
		innerStyle,
		captureKeys,
		onClick,
		onRightClick,
		...rest
	} = props;
	const interactions = useButton({
		captureKeys,
		disabled,
		onClick,
		onRightClick,
	});

	return (
		<ButtonContainer
			className={classes(circular && 'circular', className)}
			disabled={disabled}
			{...rest}
			{...interactions}
		>
			{startIcon && renderIcon(startIcon)}
			{children && <ButtonContent innerStyle={innerStyle}>{children}</ButtonContent>}
			{endIcon && renderIcon(endIcon)}
		</ButtonContainer>
	);
}

Button.Checkbox = Checkbox;
Button.Toggle = Toggle;
Button.Confirm = Confirm;
Button.Input = ButtonInput;
Button.File = ButtonFile;
