import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import type { PropsWithChildren } from 'react';
import { osOptions } from 'tgui-modern/common/constants';
import { Virtualizer } from 'virtua';

export function VirtualList({ children }: PropsWithChildren) {
	return (
		<OverlayScrollbarsComponent className="virtuallist" {...osOptions}>
			<Virtualizer>{children}</Virtualizer>
		</OverlayScrollbarsComponent>
	);
}
