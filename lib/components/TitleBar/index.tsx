import { UI_DISABLED, UI_INTERACTIVE, UI_UPDATE } from '@common/constants';
import { toTitleCase } from '@common/string';
import { classes } from 'tgui-modern/common/react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import type { TitleBarProps } from './types';

function statusToColor(status: number): string {
	switch (status) {
		case UI_INTERACTIVE:
			return 'good';
		case UI_UPDATE:
			return 'average';
		default:
			return 'bad';
	}
}

export function TitleBar(props: TitleBarProps) {
	const { children, className, title, status, canClose, styles, onDragStart, onClose } = props;

	const devMode = process.env.NODE_ENV !== 'production';
	const hasButtons = !!children || devMode;
	const finalTitle =
		(typeof title === 'string' && title === title.toLowerCase() && toTitleCase(title)) || title;

	return (
		<div className={classes('titlebar', canClose && 'closeable', className)} style={styles}>
			<div className="dragzone" onMouseDown={(event) => onDragStart?.(event)} />
			{status === undefined ? (
				<Icon className="status-icon" name="tools" opacity={0.5} />
			) : (
				<Icon
					className="status-icon"
					color={statusToColor(status)}
					name={status === UI_DISABLED ? 'eye-slash' : 'eye'}
				/>
			)}
			<div className="title">{finalTitle}</div>
			{hasButtons && (
				<div className="buttons">
					{devMode && (
						<Button
							className="debug-button"
							color="green"
							startIcon={{ name: 'bug' }}
							onClick={props.devMode}
						/>
					)}
					{children}
				</div>
			)}
			{!!canClose && (
				<div className="close" onClick={onClose}>
					<Icon className="close-icon" name="times" />
				</div>
			)}
		</div>
	);
}
