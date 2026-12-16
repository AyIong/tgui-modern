import { FloatingPortal } from '@floating-ui/react';
import { useEffect } from 'react';
import { uiRootId } from 'tgui-modern/common/constants';
import { isEnter, isEscape } from 'tgui-modern/common/keys';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName, computeBoxProps } from 'tgui-modern/common/ui';
import { Dimmer } from '../Dimmer';
import type { ModalProps } from './types';

/**
 * ## Modal
 *
 * A themed modal for user interaction or info.
 * Can be placed whenever you want, it always be
 * teleported to layout-root, over all content.
 *
 * Uses a
 * [Dimmer](https://tgstation.github.io/tgui-modern/?path=/docs/components-dimmer--docs)
 * under the hood, and dynamically adjusts its own size to fit the content
 * you're trying to display.
 *
 * To be opened, need prop `isOpen` true to be passed,
 * you can do that with useState inside your UI, or just specify it manually,
 * in that case modal will be open always, and cannot be closed if onClose,
 * function not passed.
 *
 * @deprecated Use `openModal` instead.
 */
export function Modal(props: ModalProps) {
	const { ...rest } = props;
	return (
		<FloatingPortal id={uiRootId}>
			<ModalBase {...rest} />
		</FloatingPortal>
	);
}

export function ModalBase(props: ModalProps) {
	const { children, className, onEnter, onEscape, ...rest } = props;

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent) {
			if (isEnter(event.key)) {
				onEnter?.(event);
			}

			if (isEscape(event.key)) {
				onEscape?.(event);
			}
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
		};
	}, [onEnter, onEscape]);

	return (
		<Dimmer className="modal-dimmer" onClick={onEscape}>
			<div
				className={classes('modal', className, computeBoxClassName(rest))}
				// We don't want to close it, when user interacting with content
				onClick={(event) => event.stopPropagation()}
				{...computeBoxProps(rest)}
			>
				{children}
			</div>
		</Dimmer>
	);
}
