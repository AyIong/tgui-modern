import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName, computeBoxProps } from 'tgui-modern/common/ui';
import type { BoxProps } from '../Box/types';
import { Icon } from '../Icon';
import type { IconProps } from '../Icon/types';
import { Tooltip } from '../Tooltip';
import type { ButtonBaseProps, ButtonContentProps, ButtonIconProps } from './types';

export function ButtonContainer(props: ButtonBaseProps) {
	const {
		children,
		fluid,
		color,
		variant,
		className,
		disabled,
		selected,
		tooltip,
		tooltipAlign,
		tooltipPosition,
		...rest
	} = props;

	let finalButtonContainer = (
		<div
			tabIndex={-1}
			className={classes(
				className,
				'button',
				variant || 'filled',
				fluid && 'fluid',
				disabled && 'disabled',
				selected && 'selected',
				colorClassName(selected ? 'good' : color),
				computeBoxClassName(rest),
			)}
			{...computeBoxProps(rest)}
		>
			{children}
		</div>
	);

	if (tooltip) {
		finalButtonContainer = (
			<Tooltip
				content={tooltip}
				position={tooltipPosition || 'top'}
				align={tooltipAlign || 'center'}
			>
				{finalButtonContainer}
			</Tooltip>
		);
	}

	return finalButtonContainer;
}

export function ButtonIcon(props: ButtonIconProps & BoxProps) {
	const iconProps = typeof props === 'string' ? { name: props } : props;
	return <Icon className={classes(props.className, 'button-icon')} {...(iconProps as IconProps)} />;
}

export function renderIcon(icon: ButtonIconProps) {
	return <ButtonIcon {...((typeof icon === 'string' ? { name: icon } : icon) as IconProps)} />;
}

export function ButtonContent(props: ButtonContentProps) {
	const { children, innerStyle, className } = props;
	if (!children) {
		return;
	}

	return (
		<div className={classes(className, 'button-content')} style={innerStyle}>
			{children}
		</div>
	);
}
