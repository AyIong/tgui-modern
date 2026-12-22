import { ScrollArea as Scroll } from '@base-ui/react/scroll-area';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName } from 'tgui-modern/common/ui';
import type { ScrollableProps } from './types';

export function ScrollArea(props: ScrollableProps) {
	const { ref, disabled, children, className, style, ...rest } = props;

	const verticalScroll = disabled !== 'vertical';
	const horizontalScroll = disabled !== 'horizontal';
	if (disabled && horizontalScroll && verticalScroll) {
		return (
			<div ref={ref} className={classes(className, computeBoxClassName(rest))} style={style}>
				{children}
			</div>
		);
	}

	return (
		<Scroll.Root className="scroll-area">
			<Viewport ref={ref} className={className} style={style} {...rest}>
				{children}
			</Viewport>
			{verticalScroll && (
				<Scroll.Scrollbar className="scroll-area-scrollbar">
					<Scroll.Thumb className="scroll-area-scrollbar--thumb" />
				</Scroll.Scrollbar>
			)}
			{horizontalScroll && (
				<Scroll.Scrollbar className="scroll-area-scrollbar" orientation="horizontal">
					<Scroll.Thumb className="scroll-area-scrollbar--thumb" />
				</Scroll.Scrollbar>
			)}
			<Scroll.Corner />
		</Scroll.Root>
	);
}

function Viewport(props: ScrollableProps) {
	const { ref, style, className, children, unwrap, ...rest } = props;
	if (unwrap) {
		return (
			<Scroll.Viewport
				ref={ref}
				className={classes(className, 'scroll-area-viewport', computeBoxClassName(rest))}
				style={style}
			>
				{children}
			</Scroll.Viewport>
		);
	}

	return (
		<Scroll.Viewport ref={ref} className="scroll-area-viewport" style={style}>
			<Scroll.Content className={classes(className, computeBoxClassName(rest))}>
				{children}
			</Scroll.Content>
		</Scroll.Viewport>
	);
}
