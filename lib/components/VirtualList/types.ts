import type { OverlayScrollbarsComponentRef } from 'overlayscrollbars-react';
import type { CSSProperties, RefObject } from 'react';
import type { VirtualizerProps } from 'virtua';

export type VirtualListProps = Partial<{
	id: string;
	/** OverlayScrollbar component Ref */
	osRef: RefObject<OverlayScrollbarsComponentRef<'div'> | null>;
	/** OverlayScrollbar styles */
	style: CSSProperties;
	/** The index of the element to which the scroll will be performed */
	scrollToIndex: number;
}> &
	VirtualizerProps;
