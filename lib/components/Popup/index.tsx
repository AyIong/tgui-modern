import { Popover } from '@base-ui/react/popover';
import { isValidElement, type ReactElement } from 'react';
import { classes } from 'tgui-modern/common/react';
import { computeBoxProps } from 'tgui-modern/common/ui';
import { portalRootRef } from '../Layout';
import { popupOffset, popupOpenDelay } from './helpers';
import type { PopupProps } from './types';

export function Popup(props: PopupProps) {
	const {
		// Own props
		trigger,
		children,
		header,
		footer,
		className,
		autoWidth,
		align,
		position,
		disabled,
		openOnHover,
		isOpen,
		onOpenChange,
		// Box props
		width,
		style,
		...rest
	} = props;

	// We are disabled, so just return children
	if (disabled) {
		return children;
	}

	const triggerElement: ReactElement = isValidElement(children) ? (
		children
	) : (
		<span>{children}</span>
	);
	return (
		<Popover.Root open={isOpen} onOpenChange={onOpenChange}>
			<Popover.Trigger
				nativeButton={false}
				openOnHover={openOnHover}
				delay={popupOpenDelay}
				render={triggerElement}
			/>
			<Popover.Portal container={portalRootRef}>
				<Popover.Positioner side={position} align={align} sideOffset={popupOffset}>
					<Popover.Popup
						className={classes('popup popup-transition', className)}
						{...computeBoxProps({
							style: {
								width: autoWidth ? 'var(--anchor-width)' : width,
								...style,
							},
							...rest,
						})}
					>
						{header && <div className="popup-header">{header}</div>}
						<div className="popup-content">{children}</div>
						{footer && <div className="popup-footer">{footer}</div>}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}
