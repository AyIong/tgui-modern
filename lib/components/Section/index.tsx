import { canRender, classes } from '@common/react';
import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { useOverlayScrollbars } from 'overlayscrollbars-react';
import { useEffect, useRef } from 'react';
import { osOptions } from 'tgui-modern/common/constants';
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
	const [initialize, instance] = useOverlayScrollbars({
		...osOptions,
		events: {
			initialized(os) {
				if (ref) {
					ref.current = os.elements().viewport as HTMLDivElement;
				}
			},
			destroyed() {
				if (ref) {
					ref.current = ourRef.current;
				}
			},
		},
	});

	useEffect(() => {
		const host = ourRef.current;
		if (!host) {
			return;
		}

		if (ref) {
			ref.current = host;
		}

		if (scrollable) {
			// Initialize OS with prepared containers, so it doesn't move React nodes
			initialize({
				target: host,
				elements: {
					viewport: (host) => host.querySelector('[data-os-viewport]') as HTMLDivElement,
					content: (viewport) => viewport.querySelector('[data-os-content]') as HTMLDivElement,
				},
			});
		}

		return () => instance()?.destroy();
	}, [scrollable, ref, initialize, instance]);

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
			<div className={classes('section-content-wrapper')}>
				<div
					// That is not really scrollable ref, it'll be used only if section
					// not scrallable, otherwise it will be replaced with OS viewport ref
					ref={ourRef}
					className={classes(
						'section-content',
						fitted && 'fitted',
						noTopPadding && 'no-top-padding',
					)}
					onScroll={onScroll}
				>
					{scrollable ? (
						<div data-os-viewport>
							<div data-os-content>{children}</div>
						</div>
					) : (
						children
					)}
				</div>
			</div>
		</section>
	);
}
