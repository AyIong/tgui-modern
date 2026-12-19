import type { CssColors } from 'tgui-modern/common/constants';
import type { DraggableControlProps } from 'tgui-modern/hooks/useDraggable/types';
import type { BoxProps } from '../Box/types';

export type NumberInputProps = Partial<{
	/** Color of the input. */
	color: CssColors;
	/** Unit to display to the right of value. */
	unit: string;
	/** Stretches the component to the full available width. Doesn't work with width. */
	fluid: boolean;
	/** Unlike other components, width uses character unit (ch) instead rem, em or px. */
	width: number;
	/** Format value using this function before displaying it. */
	format: (value: number) => string;
}> &
	DraggableControlProps &
	BoxProps;
