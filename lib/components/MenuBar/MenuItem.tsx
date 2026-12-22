import { Menu } from '@base-ui/react/menu';
import { classes } from 'tgui-modern/common/react';
import { Icon } from '../Icon';
import type { MenuItemProps } from './types';

export function MenuItem(props: MenuItemProps) {
	const { checked, disabled, onClick, children } = props;

	const ItemElement = checked === undefined ? Menu.Item : Menu.CheckboxItem;
	return (
		<ItemElement
			disabled={disabled}
			className={classes('menubar-item', disabled && 'disabled', checked && 'checked')}
			onClick={onClick}
		>
			<Icon className="menubar-item-checkbox" name="check" />
			{children}
		</ItemElement>
	);
}
