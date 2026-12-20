import type { BoxProps } from '../Box/types';

export type GridProps = Partial<{
	/** Sets the number of rows */
	rows: number;
	/** Sets the number of columns */
	columns: number;
	/** Adds border between grid elements. */
	border: boolean;
	/** Adds border between grid rows. */
	borderRow: boolean;
	/** Adds border between grid columns. */
	borderColumn: boolean;
	/** Aligns items inside grid cells. */
	justifyItems: 'center' | 'start' | 'end' | 'stretch';
	/** Aligns grid cells inside grid element. */
	justifyContent: 'center' | 'start' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
}> &
	BoxProps;
