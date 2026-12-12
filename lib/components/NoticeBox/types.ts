import type { CssColors } from 'tgui-modern/common/constants';
import type { BoxProps } from '../Box/types';

export type NoticeBoxProps = Partial<{ color: CssColors }> & ExclusiveProps & BoxProps;

/** You MUST use only one or none */
export type NoticeType = 'info' | 'success' | 'warning' | 'danger';

type None = {
	[K in NoticeType]?: undefined;
};

type ExclusiveProps =
	| None
	| (Omit<None, 'info'> & {
			/** Blue notice */
			info: boolean;
	  })
	| (Omit<None, 'success'> & {
			/** Green notice */
			success: boolean;
	  })
	| (Omit<None, 'warning'> & {
			/** Orange notice */
			warning: boolean;
	  })
	| (Omit<None, 'danger'> & {
			/** Red notice */
			danger: boolean;
	  });
