import { useEffect, useRef } from 'react';
import { KeepScale, useControls } from 'react-zoom-pan-pinch';
import { classes } from 'tgui-modern/common/react';
import type { ItemProps } from './types';

export function Item(props: ItemProps) {
	const { x, y, tracked, hidden, className, children } = props;

	const elementRef = useRef<HTMLDivElement>(null);
	const { zoomToElement, instance } = useControls();

	function toLength(value: number | string) {
		return typeof value === 'number' ? `${value}px` : value;
	}

	useEffect(() => {
		if (tracked && !hidden && elementRef.current) {
			const { scale } = instance.state;
			zoomToElement(elementRef.current, scale, 1000, 'linear');
		}
	}, [x, y, tracked, hidden]);

	return (
		<div
			ref={elementRef}
			className={classes([
				'infiniteplane-item',
				hidden && 'hidden',
				tracked && 'tracked',
				className,
			])}
			style={{
				position: 'absolute',
				top: 0,
				left: 0,
				transform: `translate(${toLength(x)}, ${toLength(y)}) scale(var(--map-button-scale, 1))`,
			}}
		>
			<KeepScale>{children}</KeepScale>
		</div>
	);
}
