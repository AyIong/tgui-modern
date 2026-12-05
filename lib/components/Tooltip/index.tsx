import { Floating } from '../Floating';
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
  const { content, children, position, isOpen } = props;
  return (
    <Floating
      hoverOpen={!isOpen}
      handleOpen={isOpen}
      contentClasses="tooltip"
      content={content}
      placement={position}
    >
      {children}
    </Floating>
  );
}
