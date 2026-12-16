import { osOptions } from '@common/constants';
import { isEnter, KEY } from '@common/keys';
import { unit } from '@common/ui';
import {
	OverlayScrollbarsComponent,
	type OverlayScrollbarsComponentRef,
} from 'overlayscrollbars-react';
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { classes } from 'tgui-modern/common/react';
import { useButton } from 'tgui-modern/hooks/useButton';
import { useFuzzySearch } from 'tgui-modern/hooks/useFuzzySearch';
import { Input } from '../../Input';
import {
	entryClassName,
	getMaxHeight,
	getOptionDisplayText,
	getOptionIndex,
	getOptionValue,
	maxItemsDefault,
	scrollToElement,
} from '../helpers';
import type { DropdownMenuEntryProps, DropdownMenuFloatingProps, DropdownMenuProps } from './types';

export function DropdownMenu(props: DropdownMenuProps & DropdownMenuFloatingProps) {
	const { ref, styles, position, transitionStatus, options, maxItems, selected, onSelected } =
		props;

	const selectedIndex = getOptionIndex(options, selected);
	const selectedValue = selectedIndex < 0 ? undefined : getOptionValue(options[selectedIndex]);
	const [entryHeight, setEntryHeight] = useState<number>(20); // 20 is fallback
	const [highlightedIndex, setHighlightedIndex] = useState(selectedIndex);
	const { query, setQuery, results } = useFuzzySearch({
		searchArray: options,
		getSearchString: (option) => getOptionDisplayText(option),
	});

	const isEmpty = options.length === 0;
	const displayOptions = query ? results : options;

	function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (isEmpty) {
			return;
		}

		if (event.key === KEY.Up) {
			event.preventDefault();
			setHighlightedIndex(Math.max(highlightedIndex - 1, 0));
		}

		if (event.key === KEY.Down) {
			event.preventDefault();
			setHighlightedIndex(Math.min(highlightedIndex + 1, displayOptions.length - 1));
		}

		if (isEnter(event.key)) {
			const option = displayOptions[highlightedIndex];
			if (option) {
				onSelected?.(getOptionValue(option));
			}
		}
	}

	// OverlayScrollbars ref, which contains 2 functions. See OS docs
	const osRef = useRef<OverlayScrollbarsComponentRef>(null);
	function getViewport(): HTMLElement | null {
		return osRef.current?.osInstance()?.elements().viewport || null;
	}

	// Calculate entry height, to use it for maxHeight
	useLayoutEffect(() => {
		const hostElement = osRef.current?.getElement();
		if (!hostElement) {
			return;
		}

		const entryElement = hostElement.querySelector(`.${entryClassName}`);
		const entrySize = entryElement?.getBoundingClientRect().height;
		if (entrySize) {
			setEntryHeight(entrySize);
		}
	}, []);

	// Reset highlightedIndex on search
	// and keep it in sync with selected (e.g. prev / next buttons) if no query
	useEffect(() => {
		setHighlightedIndex(query ? 0 : selectedIndex);
	}, [query, selectedIndex]);

	// Keep highlighted entry in view
	useEffect(() => {
		const viewport = getViewport();
		if (viewport) {
			scrollToElement(viewport, highlightedIndex);
		}
	}, [highlightedIndex]);

	return (
		<div
			ref={ref}
			className={classes('dropdown-menu', 'floating', 'animated')}
			style={styles}
			data-position={position}
			data-transition={transitionStatus}
		>
			{options.length > (maxItems || maxItemsDefault) && (
				<div className="dropdown-menu-input">
					<Input
						fluid
						autoFocus
						placeholder="Search..."
						value={query}
						onChange={setQuery}
						onKeyDown={handleKeyDown}
					/>
				</div>
			)}
			<div className="dropdown-menu-entries">
				<OverlayScrollbarsComponent
					ref={osRef}
					style={{
						maxHeight: unit(`${getMaxHeight(maxItems, entryHeight)}px`),
					}}
					{...osOptions}
					events={{
						initialized: (instance) => {
							scrollToElement(instance.elements().viewport, highlightedIndex);
						},
					}}
				>
					{isEmpty || (query && results.length === 0) ? (
						<div className={entryClassName}>No options</div>
					) : (
						displayOptions.map((option, index) => {
							const value = getOptionValue(option);
							return (
								<DropdownMenuEntry
									key={value}
									option={option}
									selectedValue={selectedValue}
									highlighted={index === highlightedIndex}
									onSelected={onSelected}
								/>
							);
						})
					)}
				</OverlayScrollbarsComponent>
			</div>
		</div>
	);
}

function DropdownMenuEntry(props: DropdownMenuEntryProps) {
	const { option, selectedValue, highlighted, onSelected } = props;
	const value = getOptionValue(option);
	const interactions = useButton({
		captureKeys: true,
		onClick: () => onSelected?.(value),
	});

	return (
		<div
			className={classes(
				'dropdown-menu-entry',
				'button',
				'transparent',
				'pal-primary',
				selectedValue === value && 'selected',
				highlighted && 'highlighted',
			)}
			{...interactions}
		>
			{getOptionDisplayText(option)}
		</div>
	);
}
