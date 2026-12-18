/**
 * @file
 * @copyright 2020 Aleksej Komarov
 * @license MIT
 */

import { computeBoxClassName, computeBoxProps } from '@common/ui';
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { useEffect, useState } from 'react';
import { osOptions, uiRootId } from 'tgui-modern/common/constants';
import { isEscape } from 'tgui-modern/common/keys';
import { classes } from 'tgui-modern/common/react';
import type { BoxProps } from '../Box/types';
import { ModalHost } from '../Modal';
import { Toaster } from '../Toast';
import { LayoutSearch } from './Search';
import type { LayoutProps } from './types';

export function Layout(props: LayoutProps) {
	const { className, theme = 'nanotrasen', colorScheme = 'night', children, ...rest } = props;

	const themeClass = `theme-${theme} pref-${colorScheme}`;
	useEffect(() => {
		document.documentElement.className = themeClass;
	}, [themeClass]);

	return (
		<div
			id="tgui-layout"
			className={classes('layout', className, computeBoxClassName(rest))}
			{...computeBoxProps(rest)}
		>
			{children}
		</div>
	);
}

function LayoutContent(props: BoxProps) {
	const { className, children, ...rest } = props;
	const [searchOpen, setSearchOpen] = useState(false);

	useEffect(() => {
		function preventDefaultSearch(event) {
			if (isEscape(event.key) && searchOpen) {
				setSearchOpen(false);
			}

			if (event.ctrlKey && event.code === 'KeyF') {
				event.preventDefault();

				if (!searchOpen) {
					setSearchOpen(true);
				}
			}
		}

		window.addEventListener('keydown', preventDefaultSearch);
		return () => window.removeEventListener('keydown', preventDefaultSearch);
	}, [searchOpen]);

	return (
		<div id={uiRootId} className="layout-content-wrapper">
			<LayoutSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
			<div className="layout-background" />
			<Toaster />
			<ModalHost />
			<OverlayScrollbarsComponent
				defer
				className={classes('layout-content', className, computeBoxClassName(rest))}
				{...osOptions}
				{...computeBoxProps(rest)}
			>
				{children}
			</OverlayScrollbarsComponent>
		</div>
	);
}
Layout.Content = LayoutContent;
