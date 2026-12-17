import type { OverlayScrollbarsComponentRef } from 'overlayscrollbars-react';
import type { CSSProperties, RefObject } from 'react';

export type VirtualListProps = Partial<{
	/** OverlayScrollbar component Ref */
	osRef: RefObject<OverlayScrollbarsComponentRef<'div'> | null>;
	/** OverlayScrollbar styles */
	styles: CSSProperties;
	/** The index of the element to which the scroll will be performed */
	scrollToIndex: number;
}>;
