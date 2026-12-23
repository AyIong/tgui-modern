'use strict';

/**
 * Migration rules tgui-core (6.1.x) -> tgui-modern.
 *
 * Everything here was derived by diffing the public API of both packages
 * (exports of every module + props of every shared component) and then
 * checking the interesting cases in the sources. Only unambiguous changes are
 * automated; everything else produces a `TODO(tgui-modern)` comment.
 */

const FROM_PACKAGE = 'tgui-core';
const TO_PACKAGE = 'tgui-modern';

/** Hooks barrel of tgui-modern (must be exported from package.json). */
const HOOKS_PATH = 'tgui-modern/hooks';

/** Components that were replaced 1:1 by another component (tag + import are renamed). */
const COMPONENT_RENAMES = {
	Flex: 'Stack',
	Dialog: 'Modal',
	Popper: 'Popup',
	/** tgui-modern component, replaced by Popup (files already migrated by an older version). */
	Floating: 'Popup',
};

/** Components that have no automatic replacement. */
const REMOVED_COMPONENTS = {
	DraggableControl:
		'DraggableControl moved to hooks (tgui-modern/hooks) and its API changed (controlled `editing`/`setEditing`, no `format`/`unit`/`animated`); migrate by hand.',
};

/** Whole-module moves (imports from these specifiers go somewhere else). */
const MODULE_REWRITES = {
	'tgui-core/fuzzysearch': {
		to: HOOKS_PATH,
	},
};

/** Named exports renamed inside a module (key = original module specifier). */
const NAMED_IMPORT_RENAMES = {
	'tgui-core/constants': { CssColor: 'CssColors' },
};

/** Named exports that no longer exist. */
const REMOVED_NAMED_IMPORTS = {
	'tgui-core/constants': {
		COMPONENT_COLORS: 'COMPONENT_COLORS was removed from constants.',
	},
};

/** Simple 1:1 prop renames. Key = canonical component name. */
const PROP_RENAMES = {
	Section: { container_id: 'containerId' },
	Floating: {
		contentClasses: 'className',
		contentStyles: 'style',
		contentAutoWidth: 'autoWidth',
		handleOpen: 'isOpen',
		hoverOpen: 'openOnHover',
	},
	'Button.Confirm': { confirmContent: 'confirmedContent', confirmIcon: 'confirmedIcon' },
};

/**
 * Props that cannot be migrated mechanically. They stay in place and get a
 * TODO comment. Key = canonical component name.
 */
const PROP_TODOS = {
	Dialog: {
		onClose: 'Modal.Inline has no close button or `onClose`; render your own close button.',
	},
	Section: {
		flexGrow: 'Section `flexGrow` was removed.',
		stretchContents: 'Section `stretchContents` was removed.',
	},
	Collapsible: {
		child_mt: 'Collapsible `child_mt` was removed.',
		childStyles: 'Collapsible `childStyles` was removed.',
	},
	Dropdown: {
		styledInput: 'Dropdown `styledInput` was removed.',
		clipSelectedText: 'Dropdown `clipSelectedText` was removed.',
		maxHeight: 'Dropdown `maxHeight` was removed; use `maxItems`.',
	},
	Knob: {
		unclamped: 'Knob `unclamped` was removed.',
		popupPosition: 'Knob `popupPosition` was removed.',
	},
	Chart: {
		strokeColor:
			'Chart `strokeColor` -> `color` on <Chart.Line> (CssColors, not an arbitrary string).',
		fillColor: 'Chart `fillColor` was removed.',
	},
	'Chart.Line': {
		strokeColor: 'Chart.Line `strokeColor` -> `color` (CssColors, not an arbitrary string).',
		fillColor: 'Chart.Line `fillColor` was removed.',
	},
};

/** Elements that need attention regardless of props. */
const ELEMENT_TODOS = {
	InfinitePlane:
		'InfinitePlane API changed completely (minScale/maxScale/background/planeImage/storageKey/buttons...); migrate by hand.',
};

/** Props of Button-family components that are folded into startIcon/endIcon. */
const BUTTON_FAMILY = [
	'Button',
	'Button.Checkbox',
	'Button.Confirm',
	'Button.Input',
	'Button.File',
];

/** Props that no longer exist and are simply dropped (no TODO). */
const PROP_REMOVE = {
	Button: ['compact', 'ellipsis', 'verticalAlignContent'],
	Section: ['scrollableHorizontal'],
	Dropdown: ['autoScroll', 'noChevron', 'over', 'searchInput'],
	Tabs: ['scrollable'],
	'Button.Confirm': ['confirmColor'],
	'MenuBar.Dropdown': ['entry'],
	Popper: ['baseZIndex'],
	Floating: [
		'contentOffset',
		'animationDuration',
		'hoverDelay',
		'hoverSafePolygon',
		'allowedInsideClasses',
		'allowedOutsideClasses',
		'preventPortal',
		'stopChildPropagation',
		'closeAfterInteract',
		'onMounted',
	],
	Knob: ['animated', 'stepPixelSize'],
	Slider: ['animated', 'stepPixelSize'],
	NumberInput: ['animated', 'stepPixelSize'],
};

/** Sub-components that became `MenuBar.Item`. */
const MENUBAR_ITEMS = ['MenuBar.Dropdown.MenuItem', 'MenuBar.Dropdown.MenuItemToggle'];

module.exports = {
	FROM_PACKAGE,
	TO_PACKAGE,
	HOOKS_PATH,
	COMPONENT_RENAMES,
	REMOVED_COMPONENTS,
	MODULE_REWRITES,
	NAMED_IMPORT_RENAMES,
	REMOVED_NAMED_IMPORTS,
	PROP_RENAMES,
	PROP_TODOS,
	PROP_REMOVE,
	MENUBAR_ITEMS,
	ELEMENT_TODOS,
	BUTTON_FAMILY,
};
