import type { CssColors } from 'tgui-modern/common/constants';
import type { BoxProps } from '../Box/types';

export type ProgressBarProps = {
	/**
	 * Current progress as a floating point number between `minValue` (default: 0) and `maxValue` (default: 1).
	 * Determines the percentage and how filled the bar is.
	 */
	value: number;
} & Partial<{
	/** Unit to display to the right of value. */
	unit: string;
	/**
	 * Color of the progress bar. Can take any of the following formats:
	 * - `#ffffff` - Hex format
	 * - `rgb(r,g,b) / rgba(r,g,b,a)` - RGB format
	 * - `<name>` - the name of a `color-<name>` CSS class. See `CSS_COLORS` in `constants.js`.
	 * - `<name>` - the name of a base CSS color, if not overridden by the definitions above.
	 */
	color: CssColors | string;
	/** Highest possible value. */
	maxValue: number;
	/** Lowest possible value. */
	minValue: number;
	/**
	 * Applies a `color` to the progress bar based on whether the value lands in the range between `from` and `to`.
	 * This takes an object with the following format:
	 * ```tsx
	 * {
	 *   (colorname): [from, to]
	 * }
	 * ```
	 * For example:
	 * ```tsx
	 * <ProgressBar
	 *   value={0.5}
	 *   ranges={{
	 *     bad: [0, 0.5],
	 *     good: [0.5, 1],
	 *   }}
	 * />
	 * ```
	 *
	 */
	ranges: Readonly<Record<string, Readonly<[number, number]>>>;
	/** Removes progress percentage text, makes no sense if children are present */
	empty: boolean;
	/** The number of digits to appear after the percent's decimal point. */
	fractionDigits: number;
	/** Makes ProgressBar vertical */
	vertical: boolean;
	/** Makes ProgressBar really compact */
	compact: boolean;
}> &
	BoxProps;
