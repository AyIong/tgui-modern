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
	const noticeColor =
		(info && 'light-blue') ||
		(success && 'good') ||
		(warning && 'average') ||
		(danger && 'bad') ||
		color ||
		'camel';

	return (
		<Box className={classes('noticebox', className, colorClassName(noticeColor))} {...rest}>
			{children}
		</Box>
	);
}
