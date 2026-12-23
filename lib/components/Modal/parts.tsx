import { Dialog } from '@base-ui/react/dialog';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName, computeBoxProps } from 'tgui-modern/common/ui';
import type { BoxProps } from '../Box/types';
import { Button } from '../Button';
import { Dimmer } from '../Dimmer';
import type { ModalProps } from './types';

export function ModalBase(props: Omit<ModalProps, 'trigger' | 'isOpen'>) {
	const { className, children, ...rest } = props;
	return (
		<div
			className={classes('modal', className, computeBoxClassName(rest))}
			{...computeBoxProps(rest)}
		>
			{children}
		</div>
	);
}

function Header(props: Omit<ModalProps, 'isOpen'>) {
	const { children, trigger } = props;
	const closeButton = trigger && (
		<Dialog.Close
			nativeButton={false}
			render={
				<Button
					className={classes('modal-header--button', !children && 'outside')}
					variant="outlined"
					startIcon="times"
					tooltip="Close"
				/>
			}
		/>
	);

	return children ? (
		<div className="modal-header">
			<div className="modal-header--title">{children}</div>
			{closeButton}
		</div>
	) : (
		closeButton
	);
}

function Content(props: Omit<ModalProps, 'trigger' | 'isOpen'>) {
	return <div className="modal-content">{props.children}</div>;
}

function Footer(props: Omit<ModalProps, 'trigger' | 'isOpen'>) {
	const { children } = props;
	if (!children) {
		return null;
	}

	return <div className="modal-footer">{props.children}</div>;
}

function Background(props: BoxProps) {
	return <Dimmer className="modal-dimmer" {...props} />;
}

ModalBase.Header = Header;
ModalBase.Content = Content;
ModalBase.Footer = Footer;
ModalBase.Background = Background;
