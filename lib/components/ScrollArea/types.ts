import type { BoxProps } from '../Box/types';

export type ScrollableProps = Partial<{
	/**
	 * Children will be placed directly into the Viewport (scroll node)
	 * instead of an additional wrapper.
	 */
	unwrap: boolean;
	/**
	 * Disables specific scroll directions,
	 * or scrolling entirely, and returns an
	 * unadorned `<div>` container with provided props.
	 */
	disabled: boolean | 'vertical' | 'horizontal';
}> &
	Pick<BoxProps, 'ref' | 'className' | 'style' | 'children' | 'onScroll'>;
