import { Combobox } from '@base-ui/react';
import { unit } from '@common/ui';
import { useLayoutEffect, useRef, useState } from 'react';
import { classes } from 'tgui-modern/common/react';
import { VirtualList } from '../../VirtualList';
import {
	entryClassName,
	getMaxHeight,
	getOptionDisplayText,
	getOptionIndex,
	getOptionValue,
} from '../helpers';
import type { DropdownOption } from '../types';
import type { DropdownMenuProps } from './types';

export function DropdownMenu(props: DropdownMenuProps) {
	const { options, maxItems, scrollToIndex, selected, onSelected } = props;

	const selectedIndex = getOptionIndex(options, selected);
	const selectedValue = selected && getOptionValue(selected);

	const scrollRef = useRef<HTMLDivElement | null>(null);
	const [entryHeight, setEntryHeight] = useState<number>(20); // 20 is fallback

	// Calculate entry height, to use it for maxHeight
	useLayoutEffect(() => {
		const hostElement = scrollRef.current;
		if (!hostElement) {
			return;
		}

		const entryElement = hostElement.querySelector(`.${entryClassName}`);
		const entrySize = entryElement?.getBoundingClientRect().height;
		if (entrySize) {
			setEntryHeight(entrySize);
		}
	}, []);

	return (
		<div className="popup-content">
			<Combobox.Empty className={entryClassName}>No options</Combobox.Empty>
			<Combobox.List>
				<VirtualList
					data={options}
					scrollableRef={scrollRef}
					scrollToIndex={scrollToIndex ?? selectedIndex}
					style={{
						position: 'relative',
						maxHeight: unit(`${getMaxHeight(maxItems, entryHeight)}px`),
					}}
				>
					{(option: DropdownOption, index: number) => {
						const optionValue = getOptionValue(option);
						return (
							<Combobox.Item
								index={index}
								className={classes(
									entryClassName,
									'button',
									'transparent',
									'pal-primary',
									selectedValue === optionValue && 'selected pal-good',
								)}
								value={optionValue}
								onClick={() => {
									onSelected?.(optionValue);
								}}
							>
								{getOptionDisplayText(option)}
							</Combobox.Item>
						);
					}}
				</VirtualList>
			</Combobox.List>
		</div>
	);
}
