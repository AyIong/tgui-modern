import { Drawer as BaseDrawer } from '@base-ui/react/drawer';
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
		<BaseDrawer.Root
			open={isOpen}
			modal={!nonModal || selfControl}
			swipeDirection={position}
			onOpenChange={onOpenChange}
		>
			{selfControl && <BaseDrawer.Trigger nativeButton={false}>{trigger}</BaseDrawer.Trigger>}
			<BaseDrawer.Portal container={portalRootRef}>
				{selfControl && <BaseDrawer.Backdrop render={<Dimmer className="drawer-dimmer" />} />}
				<BaseDrawer.Popup className="drawer" {...computeBoxProps(rest)}>
					{title && (
						<div className="drawer-header">
							<div className="drawer-header--title">{title}</div>
							{selfControl && (
								<BaseDrawer.Close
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
				</BaseDrawer.Popup>
			</BaseDrawer.Portal>
		</BaseDrawer.Root>
	);
}
