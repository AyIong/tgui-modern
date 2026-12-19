import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { computeBoxProps } from 'tgui-modern/common/ui';
import { useButton } from 'tgui-modern/hooks/useButton';
import { Tooltip } from '../../Tooltip';
import type { ToggleProps } from './types';

/**
 * ## Toggle
 * A toggle component.
 * Takes all available width and use children
 * as description if title provided.
 * All container clickable.
 *
 * Doesn't support icons. And have no variants.
 */
export function Toggle(props: ToggleProps) {
	const {
		children,
		className,
		title,
		tooltip,
		tooltipPosition,
		innerStyle,
		color,
		transparent,
		toggled,
		disabled,
		onClick,
		onRightClick,
		...rest
	} = props;

	const interactions = useButton({
		disabled,
		onClick,
		onRightClick,
	});

	let toggle = (
		<div
			tabIndex={-1}
			className={classes(
				'toggle',
				transparent && 'transparent',
				toggled && 'toggled',
				colorClassName(color),
				className,
			)}
			{...computeBoxProps(rest)}
			{...interactions}
		>
			<div className="toggle-content" style={innerStyle}>
				{title && <div className="toggle-content--title">{title}</div>}
				<div className={`toggle-content--${title ? 'description' : 'title'}`}>{children}</div>
			</div>
			<div className={classes('toggle-toggler', toggled && 'toggled')} />
		</div>
	);

	if (tooltip) {
		toggle = (
			<Tooltip content={tooltip} position={tooltipPosition || 'top'}>
				{toggle}
			</Tooltip>
		);
	}

	return toggle;
}
