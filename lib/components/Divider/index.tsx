import { classes } from 'tgui-modern/common/react';
import { Icon } from '../Icon';
import type { DividerProps } from './types';

/**
 *
 * ## Divider
 *
 * Draws a horizontal or vertical line, dividing a section into groups.
 * Works like the good old `<hr>` element, but it's fancier.
 */
export function Divider(props: DividerProps) {
	const { title, icon, size, vertical, center, hidden } = props;
	return (
		<div
			className={classes(
				'divider',
				vertical && 'divider-vertical',
				center && 'center',
				hidden && 'hidden',
			)}
			style={{ '--size': size }}
		>
			{title && (
				<div className="divider-text">
					{icon && <Icon name={icon} />}
					{title}
				</div>
			)}
		</div>
	);
}
