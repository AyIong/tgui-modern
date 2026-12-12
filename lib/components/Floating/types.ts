import type { BooleanLike } from '@common/react';
import type { Placement } from '@floating-ui/react';
import type { CSSProperties, ReactNode } from 'react';

export type FloatingProps = {
	/** Interacting with this element will open the floating element. */
	children: ReactNode;
	/** The content to display like floating. */
	content: ReactNode;
} & Partial<{
	/**
	 * Where the content will be displayed, relative to children.
	 * - See [Placement](https://floating-ui.com/docs/useFloating#placement)
	 * @default 'bottom'
	 */
	placement: Placement | false;
	/** Classes with will be applied to the content. */
	contentClasses: string;
	/** Inline styles with will be applied to the content. */
	contentStyles: CSSProperties | false;
	/** Use calculated by Floating UI children width as content width. */
	contentAutoWidth: boolean;
	/**
	 * Indentation of content element from children.
	 * @default 6
	 * @deprecated Use CSS `floating-indentation` variable instead.
	 */
	contentOffset: number;
	/** Disables all interactions. */
	disabled: BooleanLike;
	/**
	 * How long the animation takes in ms.
	 * - If specified, default animation will be disabled.
	 * - Fully disables animations if 0
	 * @default 200
	 */
	animationDuration: number;
	/** Direct content open state control. */
	handleOpen: boolean;
	/** Content will open when you hover over children. */
	hoverOpen: boolean;
	/**
	 * Delay in ms before opening and closing the content.
	 * - Works only if used `hoverOpen` prop.
	 * @default 200
	 */
	hoverDelay: number;
	/**
	 * Content will not close if the mouse moves out of the children while
	 * trying to move into the content.
	 * - Works only if used `hoverOpen` prop.
	 */
	hoverSafePolygon: boolean;
	/**
	 * Whitelisted inside classes.
	 * Used to allow to add some secured classes,
	 * click on which will not close the content.
	 * - Classes must be sent like this: `".class1, .class2"`
	 */
	allowedInsideClasses: string;
	/**
	 * Whitelisted outside classes.
	 * Used to allow to add some secured classes,
	 * click on which will not close the content.
	 * - Classes must be sent like this: `".class1, .class2"`
	 */
	allowedOutsideClasses: string;
	/** Do not wrap content in FloatingPortal, thus preventing it from moving into the body */
	preventPortal: true;
	/** Stops event propagation on children. */
	stopChildPropagation: boolean;
	/** Close the content after interaction with it. */
	closeAfterInteract: boolean;
	/**
	 * Called when the open state changes.
	 * Returns the new open state.
	 * Can be used this way:
	 * ```tsx
	 * onOpenChange={open ? makeThingsOnOpen : makeThingsOnClose}
	 * ```
	 */
	onOpenChange: (open: boolean) => void;
	/** Called when mounted */
	onMounted: () => void;
}>;
