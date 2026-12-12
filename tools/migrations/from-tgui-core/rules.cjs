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
	Popper: 'Floating',
};

/** Components that have no automatic replacement. */
const REMOVED_COMPONENTS = {
	StyleableSection: 'StyleableSection was removed. Use <Section styleable className="...">.',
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
	'Button.Confirm': { confirmContent: 'confirmedContent', confirmIcon: 'confirmedIcon' },
	Popper: { isOpen: 'handleOpen' },
};

/**
 * Props that cannot be migrated mechanically. They stay in place and get a
 * TODO comment. Key = canonical component name.
 */
const PROP_TODOS = {
	Button: {
		compact: 'Button `compact` was removed.',
		ellipsis: 'Button `ellipsis` was removed.',
		verticalAlignContent: 'Button `verticalAlignContent` was removed.',
	},
	Section: {
		flexGrow: 'Section `flexGrow` was removed.',
		scrollableHorizontal: 'Section `scrollableHorizontal` was removed.',
		stretchContents: 'Section `stretchContents` was removed.',
	},
	Collapsible: {
		icon: 'Collapsible `icon` -> probably `startIcon` (IconProps | name); check how the icon is positioned.',
		sideIcon:
			'Collapsible `sideIcon` was removed; maybe `endIcon` - semantics differ, check visually.',
		child_mt: 'Collapsible `child_mt` was removed.',
		childStyles: 'Collapsible `childStyles` was removed.',
	},
	Dropdown: {
		fluid: 'Dropdown `fluid` was removed (try width="100%").',
		autoScroll: 'Dropdown `autoScroll` was removed.',
		styledInput: 'Dropdown `styledInput` was removed.',
		noChevron: 'Dropdown `noChevron` was removed.',
		over: 'Dropdown `over` was removed.',
		searchInput: 'Dropdown `searchInput` was removed.',
		clipSelectedText: 'Dropdown `clipSelectedText` was removed.',
		maxHeight: 'Dropdown `maxHeight` was removed; use `maxItems`.',
	},
	Knob: {
		animated: 'Knob `animated` was removed.',
		stepPixelSize:
			'Knob `stepPixelSize` -> `sensitivity` has different semantics (px per step vs. multiplier).',
		unclamped: 'Knob `unclamped` was removed.',
		popupPosition: 'Knob `popupPosition` was removed.',
	},
	Slider: {
		animated: 'Slider `animated` was removed.',
		stepPixelSize:
			'Slider `stepPixelSize` -> `sensitivity` has different semantics (px per step vs. multiplier).',
	},
	NumberInput: {
		animated: 'NumberInput `animated` was removed.',
		fluid: 'NumberInput `fluid` was removed (use width).',
		stepPixelSize:
			'NumberInput `stepPixelSize` -> `sensitivity` has different semantics (px per step vs. multiplier).',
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
	'Button.Confirm': {
		confirmColor: 'Button.Confirm `confirmColor` was removed.',
	},
	Popper: {
		onClickOutside:
			'Popper -> Floating: `onClickOutside` -> `onOpenChange={(open) => !open && ...}`; check behaviour.',
		baseZIndex: 'Popper -> Floating: `baseZIndex` was removed.',
	},
	Tabs: {
		scrollable: 'Tabs `scrollable` was removed (tabs scroll by default; see `wrap`).',
	},
	ImageButton: {
		assetSize: 'ImageButton `assetSize` was removed.',
		dmFallback: 'ImageButton `dmFallback` was removed.',
		dmIconState: 'ImageButton `dmIconState` was removed.',
		dmDirection: 'ImageButton `dmDirection` was removed.',
		title: 'ImageButton `title` was removed.',
	},
};

/** Elements that need attention regardless of props. */
const ELEMENT_TODOS = {
	Modal:
		'Modal API changed: now <Modal isOpen title onClose>; `onEscape` and Box props were removed.',
	InfinitePlane:
		'InfinitePlane API changed completely (minScale/maxScale/background/planeImage/storageKey/buttons...); migrate by hand.',
	'LabeledList.Divider': 'LabeledList.Divider was removed.',
	'Dialog.Button': 'Dialog.Button has no equivalent in Modal; use <Button>.',
	'Button.Confirm':
		'Button.Confirm now confirms by holding the button (confirmDelay) instead of clicking twice - check UX.',
};

/** Props of Button-family components that are folded into startIcon/endIcon. */
const BUTTON_FAMILY = [
	'Button',
	'Button.Checkbox',
	'Button.Confirm',
	'Button.Input',
	'Button.File',
];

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
	ELEMENT_TODOS,
	BUTTON_FAMILY,
};
