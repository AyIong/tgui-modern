import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { useLayoutEffect, useRef } from 'react';
import { osOptions } from 'tgui-modern/common/constants';
import { Virtualizer, type VirtualizerHandle, type VirtualizerProps } from 'virtua';
import type { VirtualListProps } from './types';

export function VirtualList<T>(props: VirtualizerProps<T> & VirtualListProps) {
	const { children, id, osRef, styles, scrollToIndex, ...rest } = props;
	const virtualRef = useRef<VirtualizerHandle>(null);

	useLayoutEffect(() => {
		if (scrollToIndex === undefined || scrollToIndex < 0) {
			return;
		}

		virtualRef.current?.scrollToIndex(scrollToIndex, {
			align: 'center',
		});
	}, [scrollToIndex]);

	return (
		<OverlayScrollbarsComponent
			ref={osRef}
			className="virtuallist"
			style={styles}
			{...osOptions}
			events={{
				initialized(os) {
					if (id) {
						os.elements().viewport.id = id;
					}
				},
			}}
		>
			{children && (
				<Virtualizer ref={virtualRef} {...rest}>
					{children}
				</Virtualizer>
			)}
		</OverlayScrollbarsComponent>
	);
}
