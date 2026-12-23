import { canRender, classes } from '@common/react';
import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { useRef } from 'react';
import { ScrollArea } from '../ScrollArea';
import type { SectionProps } from './types';

/**
 * ## Section
 *
 * Section is a surface that displays content and actions on a single topic.
 *
 * They should be easy to scan for relevant and actionable information.
 * Elements, like text and images, should be placed in them in a way that
 * clearly indicates hierarchy.
 *
 * Sections can now be nested, and will automatically font size of the
 * header according to their nesting level. Previously this was done via `level`
 * prop, but now it is automatically calculated.
 *
 * Section can also be titled to clearly define its purpose.
 *
 * Example:
 *
 * ```tsx
 * <Section title="Cargo">Here you can order supply crates.</Section>
 * ```
 *
 * If you want to have a button on the right side of an section title
 * (for example, to perform some sort of action), there is a way to do that:
 *
 * Example:
 *
 * ```tsx
 * <Section title="Cargo" buttons={<Button>Send shuttle</Button>}>
 *   Here you can order supply crates.
 * </Section>
 * ```
 */
export function Section(props: SectionProps) {
	const {
		buttons,
		children,
		className,
		containerId,
		fill,
		fitted,
		noTopPadding,
		onScroll,
		ref,
		scrollable,
		title,
		wrapTitle,
		styleable,
		...rest
	} = props;

	const hasTitle = canRender(title) || canRender(buttons);
	const ourRef = useRef<HTMLDivElement>(null);

	return (
		<section
			id={containerId}
			className={classes(
				'section',
				'section-border',
				fill && 'fill',
				scrollable && 'scrollable',
				styleable && 'styleable',
				className,
				computeBoxClassName(rest),
			)}
			{...computeBoxProps(rest)}
		>
			{hasTitle && (
				<div className="section-title">
					{title && <div className={classes('left-side', wrapTitle && 'wrap')}>{title}</div>}
					{buttons && <div className="right-side">{buttons}</div>}
				</div>
			)}
			<ScrollArea
				ref={ourRef}
				disabled={!scrollable}
				className={classes(
					'section-content',
					fill && 'fill',
					fitted && 'fitted',
					noTopPadding && 'no-top-padding',
				)}
				onScroll={onScroll}
			>
				{children}
			</ScrollArea>
		</section>
	);
}
