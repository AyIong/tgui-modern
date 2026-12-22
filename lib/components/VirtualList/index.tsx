import { useEffect, useRef } from 'react';
import { Virtualizer, type VirtualizerHandle, type VirtualizerProps } from 'virtua';
import { ScrollArea } from '../ScrollArea';
import type { VirtualListProps } from './types';

export function VirtualList<T>(props: VirtualizerProps<T> & VirtualListProps) {
	const { children, id, scrollableRef, style, scrollToIndex, ...rest } = props;
	const virtualRef = useRef<VirtualizerHandle>(null);

	useEffect(() => {
		if (scrollToIndex === undefined || scrollToIndex < 0) {
			return;
		}

		virtualRef.current?.scrollToIndex(scrollToIndex, {
			align: 'center',
		});
	}, [scrollToIndex]);

	return (
		<ScrollArea ref={scrollableRef} className="virtuallist" style={style} unwrap>
			<Virtualizer ref={virtualRef} {...rest}>
				{children}
			</Virtualizer>
		</ScrollArea>
	);
}
