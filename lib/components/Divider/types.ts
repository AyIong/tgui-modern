import type { IconNamesUnion } from '../Icon/types';

export type DividerProps = Partial<{
	/** Text that will be included along with a separator.  */
	title: string;
	/**
	 * An optional icon that will appear to the left of the text
	 * `children` required.
	 */
	icon: IconNamesUnion;
	/** Centers the title and icon */
	center: boolean;
	/** Divider thickness. */
	size: number;
	/** Divide content vertically. */
	vertical: boolean;
	/** Makes divider transparent. */
	hidden: boolean;
}>;
