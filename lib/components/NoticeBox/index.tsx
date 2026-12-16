import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { Box } from '../Box';
import type { NoticeBoxProps } from './types';

/**
 * ## NoticeBox
 *
 * A notice box which warns you about something very important.
 */
export function NoticeBox(props: NoticeBoxProps) {
	const { children, className, color, info, success, warning, danger, ...rest } = props;

	return (
		<Box
			className={classes(
				'noticebox',
				info && 'type-info',
				success && 'type-success',
				warning && 'type-warning',
				danger && 'type-danger',
				className,
				colorClassName(color || 'camel'),
			)}
			{...rest}
		>
			{children}
		</Box>
	);
}
