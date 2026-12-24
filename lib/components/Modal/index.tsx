import { Dialog } from '@base-ui/react/dialog';
import { portalRootRef } from '../Layout';
import { ModalBase } from './parts';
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
	const { children, trigger, isOpen, title, footer, onOpenChange, ...rest } = props;
	return (
		<Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
			{trigger && <Dialog.Trigger nativeButton={false} render={trigger} />}
			<Dialog.Portal container={portalRootRef}>
				<Dialog.Backdrop forceRender render={<ModalBase.Background />} />
				<Dialog.Viewport>
					<Dialog.Popup
						render={
							<ModalBase {...rest}>
								<ModalBase.Header trigger={trigger}>{title}</ModalBase.Header>
								<ModalBase.Content>{children}</ModalBase.Content>
								<ModalBase.Footer>{footer}</ModalBase.Footer>
							</ModalBase>
						}
					/>
				</Dialog.Viewport>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

/**
 * Inline modal.
 * Only direct state control available.
 * Can be placed inside <Section>
 */
function Inline(props: Omit<ModalProps, 'trigger' | 'onOpenChange'>) {
	const { children, isOpen, title, footer, ...rest } = props;
	return (
		<ModalBase.Background>
			<ModalBase {...rest}>
				<ModalBase.Header trigger={false}>{title}</ModalBase.Header>
				<ModalBase.Content>{children}</ModalBase.Content>
				<ModalBase.Footer>{footer}</ModalBase.Footer>
			</ModalBase>
		</ModalBase.Background>
	);
}

Modal.Inline = Inline;
