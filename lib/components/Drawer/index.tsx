import { Dialog } from '@base-ui/react/dialog';
import { computeBoxProps } from 'tgui-modern/common/ui';
import { Button } from '../Button';
import { Dimmer } from '../Dimmer';
import { portalRootRef } from '../Layout';
import type { DrawerProps } from './types';

export function Drawer(props: DrawerProps) {
	const { children, trigger, position, title, footer, nonModal, isOpen, onOpenChange, ...rest } =
		props;
	const selfControl = isOpen === undefined;

	return (
		<Dialog.Root
			open={isOpen}
			modal={(nonModal || !selfControl) && false}
			onOpenChange={onOpenChange}
		>
			{selfControl && <Dialog.Trigger>{trigger}</Dialog.Trigger>}
			<Dialog.Portal container={portalRootRef}>
				{selfControl && <Dialog.Backdrop render={<Dimmer className="drawer-dimmer" />} />}
				<Dialog.Viewport>
					<Dialog.Popup
						className="drawer"
						data-position={position || 'bottom'}
						{...computeBoxProps(rest)}
					>
						{title && (
							<div className="drawer-header">
								<div className="drawer-header--title">{title}</div>
								{selfControl && (
									<Dialog.Close
										nativeButton={false}
										render={
											<Button
												className="drawer-header--close"
												variant="outlined"
												startIcon="times"
												tooltip="Close"
											/>
										}
									/>
								)}
							</div>
						)}
						<div className="drawer-content">{children}</div>
						{footer && <div className="drawer-footer">{footer}</div>}
					</Dialog.Popup>
				</Dialog.Viewport>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
