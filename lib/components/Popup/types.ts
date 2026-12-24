import type { Align, Side } from '@base-ui/react/internals/useAnchorPositioning';
import type { BooleanLike } from '@common/react';
import type { ReactNode } from 'react';
import type { BoxProps } from '../Box/types';

export type PopupProps = {
	/** Interacting with this element will open popup. */
	children: ReactNode;
	/** Popup content. */
	content: ReactNode;
} & Partial<{
	/** Content over content. */
	header: ReactNode;
	/** Content under content. */
	footer: ReactNode;
	/** Classes that will be applied to the content. */
	className: string;
	/** Use calculated children width, as content width. */
	autoWidth: boolean;
	/** How to align the popup relative to the specified side. */
	align: Align;
	/**
	 * Where the content will be displayed, relative to children.
	 * - See [Side](https://base-ui.com/react/components/popover#PopoverPositioner-side)
	 * @default 'bottom'
	 */
	position: Side;
	/** Disables all interactions. */
	disabled: BooleanLike;
	/** Content will open when you hover over children. */
	openOnHover: boolean;
	/** Direct content open state control. */
	isOpen: boolean;
	/**
	 * Called when the open state changes.
	 * Returns the new open state.
	 * Can be used this way:
	 *
	 * ```tsx
	 * onOpenChange={(open) => open ? makeThingsOnOpen : makeThingsOnClose}
	 * ```
	 */
	onOpenChange: (open: boolean) => void;
}> &
	BoxProps<'div'>;
