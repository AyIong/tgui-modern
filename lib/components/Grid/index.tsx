import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { classes } from 'tgui-modern/common/react';
import type { GridProps } from './types';

/**
 * ## Grid
 *
 * A simple component for creating a grid layout.\
 * Grid Layout is quite complex, so for advanced use,
 * you should refer to the [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout) documentation and use CSS.\
 */
export function Grid(props: GridProps) {
	const { className, border, borderRow, borderColumn, ...rest } = props;

	return (
		<div
			className={classes(
				'grid',
				border && 'grid-rule',
				borderRow && 'grid-rule--row',
				borderColumn && 'grid-rule--column',
				className,
				computeBoxClassName(props),
			)}
			{...computeGridProps(rest)}
		/>
	);
}

function computeGridProps(props: GridProps) {
	const { columns, rows, justifyItems, justifyContent, style, ...rest } = props;
	return computeBoxProps({
		style: {
			gridTemplateRows: `repeat(${rows}, auto)`,
			gridTemplateColumns: `repeat(${columns}, auto)`,
			justifyItems: justifyItems,
			justifyContent: justifyContent,
			...style,
		},
		...rest,
	});
}
