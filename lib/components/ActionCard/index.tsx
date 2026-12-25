import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { computeBoxProps } from 'tgui-modern/common/ui';
import { useButton } from 'tgui-modern/hooks/useButton';
import { ButtonIcon } from '../Button/parts';
import { Tooltip } from '../Tooltip';
import type { ActionCardProps } from './types';

/**
 * ## Action Card
 * Behavior similar to Button,
 * but with several extensions and a different design.
 */
export function ActionCard(props: ActionCardProps) {
	const {
		children,
		description,
		buttons,
		color,
		startIcon,
		endIcon,
		tooltip,
		tooltipPosition,
		disabled,
		onClick,
		...rest
	} = props;

	const interactions = useButton({
		disabled,
		onClick,
	});

	let content = (
		<div
			className={classes('actioncart-content--wrapper', disabled && 'disabled')}
			{...computeBoxProps(rest)}
			{...interactions}
		>
			{startIcon && <ButtonIcon className="actioncart-icon" {...startIcon} />}
			<div className="actioncart-content">
				<div className="actioncart-content--title">{children}</div>
				{description && <div className="actioncart-content--description">{description}</div>}
			</div>
			{endIcon && <ButtonIcon className="actioncart-icon" {...endIcon} />}
		</div>
	);

	if (tooltip) {
		content = (
			<Tooltip content={tooltip} position={tooltipPosition}>
				{content}
			</Tooltip>
		);
	}

	return (
		<div className={classes('actioncart', colorClassName(color))}>
			{content}
			{buttons && <div className="buttons">{buttons}</div>}
		</div>
	);
}
