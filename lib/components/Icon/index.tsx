import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { classes } from 'tgui-modern/common/react';
import type { IconNamesUnion, IconProps, IconStackProps } from './types';

/**
 * ## Icon
 *
 * Renders one of the FontAwesome icons of your choice.
 *
 * Example:
 *
 * ```tsx
 * <Icon name="plus" />
 * ```
 *
 * Icons: https://fontawesome.com/search?ic=free-collection
 */
export function Icon(props: IconProps) {
	const { name, size, className, rotation, animation, ...rest } = props;
	if (name === null) {
		return; // Why are you doing this?
	}

	const customStyle = rest.style || {};
	if (size) {
		customStyle.fontSize = `${size * 100}%`;
	}

	if (rotation) {
		customStyle.transform = `rotate(${rotation}deg)`;
	}

	rest.style = customStyle;
	const boxProps = computeBoxProps(rest);
	const animationClass = animation && `fa-anim-${animation}`;

	// Icon name
	let iconName = name;
	if (!name.startsWith('fa-') && !name.startsWith('tg-') && !name.startsWith('ta-')) {
		iconName = `fa-${name}` as IconNamesUnion;
	}

	return (
		<i
			className={classes(
				className,
				'icon',
				'fa',
				iconName,
				animationClass,
				computeBoxClassName(rest),
			)}
			{...boxProps}
		/>
	);
}

/**
 * ## Icon.Stack
 * Renders children icons on top of each other in order to make your own icon.
 *
 * Example:
 *
 * ```tsx
 * <Icon.Stack>
 *   <Icon name="pen" />
 *   <Icon name="slash" />
 * </Icon.Stack>
 * ```
 */
export function IconStack(props: IconStackProps) {
	const { className, children, size, ...rest } = props;

	const customStyle = rest.style || {};
	if (size) {
		customStyle.fontSize = `${size * 100}%`;
	}
	rest.style = customStyle;

	return (
		<span
			className={classes('icon-stack', className, computeBoxClassName<HTMLSpanElement>(rest))}
			{...computeBoxProps(rest)}
		>
			{children}
		</span>
	);
}
Icon.Stack = IconStack;
