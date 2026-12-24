import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { isValidElement, type ReactElement } from 'react';
import { portalRootRef } from '../Layout';
import { popupOffset, popupOpenDelay } from '../Popup/helpers';
import type { TooltipProps } from './types';

/**
 * ## Tooltip
 *
 * Displays a tooltip when hovering over the element. The tooltip
 * can be customized with a custom content and position.
 *
 * Example:
 *
 * ```tsx
 * <Tooltip content="This is a tooltip" position="top">
 *   <Box>Hover over me</Box>
 * </Tooltip>
 * ```
 */
export function Tooltip(props: TooltipProps) {
	const { content, children, align, position, isOpen } = props;
	if (!children) {
		return;
	}

	const trigger: ReactElement = isValidElement(children) ? children : <span>{children}</span>;
	return (
		<BaseTooltip.Root open={isOpen} disableHoverablePopup>
			<BaseTooltip.Trigger delay={popupOpenDelay} render={trigger} />
			<BaseTooltip.Portal container={portalRootRef}>
				<BaseTooltip.Positioner side={position} align={align} sideOffset={popupOffset}>
					<BaseTooltip.Popup className="tgui-tooltip popup-transition">{content}</BaseTooltip.Popup>
				</BaseTooltip.Positioner>
			</BaseTooltip.Portal>
		</BaseTooltip.Root>
	);
}
