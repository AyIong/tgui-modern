import type { VirtualListProps } from 'tgui-modern/components/VirtualList/types';
import type { DropdownProps } from '../types';

export type DropdownMenuProps = Pick<
	DropdownProps,
	'className' | 'options' | 'maxItems' | 'selected' | 'onSelected'
> &
	Pick<VirtualListProps, 'scrollToIndex'>;
