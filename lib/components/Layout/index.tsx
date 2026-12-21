/**
 * @file
 * @copyright 2020 Aleksej Komarov
 * @license MIT
 */

import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import { type RefObject, useEffect, useState } from 'react';
import { osOptions, uiRootId } from 'tgui-modern/common/constants';
import { isEscape } from 'tgui-modern/common/keys';
import { classes } from 'tgui-modern/common/react';
import { computeBoxClassName, computeBoxProps } from 'tgui-modern/common/ui';
import { ModalHost } from '../Modal';
import { Toaster } from '../Toast';
import { LayoutSearch } from './Search';
import type { LayoutContentProps, LayoutProps } from './types';

export function Layout(props: LayoutProps) {
	const {
		children,
		className,
		borderless,
		theme = 'nanotrasen',
		colorScheme = 'night',
		...rest
	} = props;

	const themeClass = `theme-${theme} pref-${colorScheme}`;
	useEffect(() => {
		document.documentElement.className = themeClass;
	}, [themeClass]);

	return (
		<div
			id="tgui-layout"
			className={classes(
				'layout',
				borderless && 'borderless',
				className,
				computeBoxClassName(rest),
			)}
			{...computeBoxProps(rest)}
		>
			{children}
		</div>
	);
}

export const portalRootRef: RefObject<HTMLElement | null> = { current: null };
function LayoutContent(props: LayoutContentProps) {
	const { children, className, disableScroll } = props;
	const [searchOpen, setSearchOpen] = useState(false);

	const classNames = classes('layout-content', className);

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
			<div className="layout-background" />
			<LayoutSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
			<ModalHost />
			<Toaster />
			{disableScroll ? (
				<div className={classNames}>{children}</div>
			) : (
				<OverlayScrollbarsComponent defer className={classNames} {...osOptions}>
					{children}
				</OverlayScrollbarsComponent>
			)}
			<div
				className="overlays-root"
				ref={(element) => {
					portalRootRef.current = element;
				}}
			/>
		</div>
	);
}
Layout.Content = LayoutContent;
