import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { osOptions } from 'tgui-modern/common/constants';
import { Virtualizer, type VirtualizerProps } from 'virtua';

export function VirtualList(props: VirtualizerProps) {
	const { children, ...rest } = props;
	return (
		<OverlayScrollbarsComponent className="virtuallist" {...osOptions}>
			<Virtualizer {...rest}>{children}</Virtualizer>
		</OverlayScrollbarsComponent>
	);
}
