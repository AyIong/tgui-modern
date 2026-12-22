import { Menu } from '@base-ui/react/menu';
import { Menubar } from '@base-ui/react/menubar';
import { createContext, useContext } from 'react';
import { classes } from 'tgui-modern/common/react';
import { unit } from 'tgui-modern/common/ui';
import { Icon } from '../Icon';
import { portalRootRef } from '../Layout';
import { MenuItem } from './MenuItem';
import type { MenuBarProps, MenuDropdownProps } from './types';

// Yeah...
export function MenuBar(props: MenuBarProps) {
	return <Menubar className="menubar">{props.children}</Menubar>;
}

/** Lets a Dropdown know that it is inside another one, so it is a submenu. */
const NestedContext = createContext(false);

export function MenuDropdown(props: MenuDropdownProps) {
	const { display, openWidth, disabled, children } = props;

	const isNested = useContext(NestedContext);
	const triggerClassName = (state: { open: boolean }) =>
		classes(
			'menubar-item menubar-dropdown',
			isNested && 'nested',
			state.open && 'selected',
			disabled && 'disabled',
		);

	const content = (
		<Menu.Portal container={portalRootRef}>
			<Menu.Positioner
				side={isNested ? 'right' : 'bottom'}
				align="start"
				sideOffset={6}
				collisionPadding={6}
				collisionAvoidance={{ side: 'flip', align: 'flip', fallbackAxisSide: 'end' }}
			>
				<Menu.Popup
					className={classes('menubar-dropdown-content', isNested && 'nested')}
					style={{ width: unit(openWidth) }}
				>
					<NestedContext.Provider value={true}>{children}</NestedContext.Provider>
				</Menu.Popup>
			</Menu.Positioner>
		</Menu.Portal>
	);

	if (isNested) {
		return (
			<Menu.SubmenuRoot disabled={disabled}>
				<Menu.SubmenuTrigger className={triggerClassName} delay={0}>
					{/* Added to be consistent with MenuItem */}
					<Icon color="transparent" name="0" />
					<div className="menubar-dropdown-display">{display}</div>
					<Icon mr={-0.5} name="chevron-right" />
				</Menu.SubmenuTrigger>
				{content}
			</Menu.SubmenuRoot>
		);
	}

	return (
		<Menu.Root disabled={disabled}>
			<Menu.Trigger delay={0} nativeButton={false} className={triggerClassName}>
				<div className="menubar-dropdown-display">{display}</div>
			</Menu.Trigger>
			{content}
		</Menu.Root>
	);
}

MenuBar.Item = MenuItem;
MenuBar.Dropdown = MenuDropdown;
