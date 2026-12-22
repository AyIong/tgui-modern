import type { ReactNode } from 'react';
import type { BoxProps } from '../Box/types';

export type SectionProps = Partial<{
	/** If true, fills all available vertical space. */
	fill: boolean;
	/**
	 * Makes the content inside scrollable.
	 * To achieve this, the section’s height is expanded,
	 * however, this also requires placing it within a Stack.
	 * Or any other flexbox container
	 * For example:
	 *
	 * ```tsx
	 * <Stack fill>
	 * 	<Section scrollable>
	 * 		Section content
	 * 	</Section>
	 * </Stack>
	 * ```
	 *
	 * Or you can also wrap it in a `Stack.Item` beforehand.
	 * However, this behavior is considered deprecated,
	 * Since it requires an additional `fill` specification.
	 *
	 * ```tsx
	 * <Stack fill>
	 * 	<Stack.Item grow>
	 * 		<Section fill scrollable>
	 * 			Section content
	 * 		</Section>
	 * 	</Stack.Item>
	 * </Stack>
	 * ```
	 */
	scrollable: boolean;
	/** Title of the section. */
	title: ReactNode;
	/** Wraps title text instead of ellipsis. */
	wrapTitle: boolean;
	/** Buttons to render aside the section title. */
	buttons: ReactNode;
	/** If true, removes all section padding. */
	fitted: boolean;
	/** If true, removes the section top padding */
	noTopPadding: boolean;
	/** id to assosiate with the parent div element used by this section, for uses with procs like getElementByID */
	containerId: string;
	/** @member Callback function for the `scroll` event */
	onScroll: ((this: GlobalEventHandlers, ev: Event) => any) | null;
}> &
	BoxProps &
	StyleableProps;

type StyleableProps =
	| {
			/**
			 * Resets the section default styles, allowing you to
			 * define them yourself using CSS.
			 * It will not reset layout styles.
			 * Used only in conjunction with className!
			 */
			styleable: true;
			className: string;
	  }
	| {
			styleable?: false | undefined;
			className?: string;
	  };
