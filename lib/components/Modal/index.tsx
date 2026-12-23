import { Dialog } from '@base-ui/react/dialog';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName, computeBoxProps } from 'tgui-modern/common/ui';
import { Button } from '../Button';
import { Dimmer } from '../Dimmer';
import { portalRootRef } from '../Layout';
import type { ModalProps } from './types';

/**
 * ## Modal
 *
 * A themed modal for user interaction or info.
 * Can be placed whenever you want, it always be
 * teleported to layout-root, over all content.
 *
 * It also dynamically adjusts its own size to fit the content
 * you're trying to display.
 *
 * Usage:
 *
 * ```tsx
 * // Default
 * <Modal
 * 	title="Optional title"
 * 	footer="Optional footer"
 * 	trigger={<Button>Any React element.</Button>}
 * >
 * 	Any content
 * </Modal>
 *
 * // Manual state control
 * const [modalOpen, setModalOpen] = useState(false);
 * <Button onClick={() => setModalOpen(true)}>
 * 	Open modal
 * </Button>
 *
 * // If you didn't put close button inside
 * // or onOpenChange with change state function
 * // Modal cannot be closed
 * <Modal
 * 	isOpen={modalOpen}
 * 	title="Optional title"
 * 	footer="Optional footer"
 * 	onOpenChange={(open) => setModalOpen(open)}
 * >
 * 	Any content
 * 	<Button onClick={() => setModalOpen(false}>
 * 		Close modal
 * 	</Button>
 * </Modal>
 * ```
 */
export function Modal(props: ModalProps) {
	const { children, className, trigger, isOpen, title, footer, onOpenChange, ...rest } = props;

	const closeButton = trigger && (
		<Dialog.Close
			nativeButton={false}
			render={
				<Button
					className={classes('modal-header--button', !title && 'outside')}
					variant="outlined"
					startIcon="times"
					tooltip="Close"
				/>
			}
		/>
	);

	return (
		<Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
			{trigger && <Dialog.Trigger nativeButton={false} render={trigger} />}
			<Dialog.Portal container={portalRootRef}>
				<Dialog.Backdrop render={<Dimmer className="modal-dimmer" />} />
				<Dialog.Viewport>
					<Dialog.Popup
						className={classes('modal', className, computeBoxClassName(rest))}
						{...computeBoxProps(rest)}
					>
						{title ? (
							<div className="modal-header">
								<div className="modal-header--title">{title}</div>
								{closeButton}
							</div>
						) : (
							closeButton
						)}
						<div className="modal-content">{children}</div>
						{footer && <div className="modal-footer">{footer}</div>}
					</Dialog.Popup>
				</Dialog.Viewport>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
