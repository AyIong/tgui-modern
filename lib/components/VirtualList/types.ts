import type { CSSProperties, RefObject } from 'react';
import type { VirtualizerProps } from 'virtua';

export type VirtualListProps = Partial<{
	id: string;
	/** ScrollArea styles */
	style: CSSProperties;
	/** The index of the element to which the scroll will be performed */
	scrollToIndex: number;
	/** ScrollArea viewport Ref */
	scrollableRef: RefObject<HTMLDivElement | null>;
}> &
	VirtualizerProps;
