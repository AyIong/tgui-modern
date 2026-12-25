import { Combobox } from '@base-ui/react/combobox';
import { unit } from '@common/ui';
import { useEffect, useState } from 'react';
import { classes } from 'tgui-modern/common/react';
import { useButton } from 'tgui-modern/hooks/useButton';
import { useFuzzySearch } from 'tgui-modern/hooks/useFuzzySearch';
import { ButtonContainer, ButtonContent, ButtonIcon } from '../Button/parts';
import { Icon } from '../Icon';
import { portalRootRef } from '../Layout';
import { popupOffset } from '../Popup/helpers';
import { DropdownButtons } from './DropdownButtons';
import { DropdownMenu } from './DropdownMenu';
import { entryClassName, getOptionDisplayText, getOptionValue, maxItemsDefault } from './helpers';
import type { DropdownOption, DropdownProps } from './types';

/**
 * ## Dropdown
 *
 * A modern Dropdown component.
 * It features a built-in search function that activates automatically when needed.
 * It also utilizes a VirtualList to prevent lag when handling a large number of items.
 */
export function Dropdown(props: DropdownProps) {
	const {
		color,
		buttons,
		placeholder,
		className,
		displayText,
		icon,
		iconOnly,
		maxItems,
		options,
		width,
		menuWidth,
		variant,
		selected,
		disabled,
		onClick,
		onSelected,
	} = props;

	const interactions = useButton({
		captureKeys: true,
		disabled: disabled,
		onClick: (value) => {
			onClick?.(value);
		},
	});

	const { query, setQuery, results } = useFuzzySearch({
		searchArray: options,
		getSearchString: (option) =>
			(getOptionDisplayText(option) || getOptionValue(option)).toString(),
	});

	const currentOptions = query ? results : options;
	const [highlightIndex, setHighlightIndex] = useState<number>();

	useEffect(() => {
		setHighlightIndex(query ? 0 : undefined);
	}, [query]);

	return (
		<div style={{ width: unit(width) }} className={classes('dropdown', className)}>
			<Combobox.Root
				virtualized
				autoHighlight={!selected || query !== ''}
				items={currentOptions}
				onInputValueChange={setQuery}
				isItemEqualToValue={(item: DropdownOption, value: string | null) =>
					getOptionValue(item) === value
				}
				onItemHighlighted={(_, { reason, index }) => {
					if (reason === 'keyboard' && index >= 0) {
						setHighlightIndex(index);
					}
				}}
				onOpenChange={() => setHighlightIndex(undefined)}
			>
				<Combobox.Trigger
					nativeButton={false}
					className={(state) => (state.open ? 'open' : '')}
					render={
						<ButtonContainer
							color={color}
							variant={variant}
							disabled={disabled}
							className={classes('dropdown-handler', iconOnly && 'icon-only')}
							{...interactions}
						>
							{icon && <ButtonIcon className="dropdown-icon" {...icon} />}
							<ButtonContent className="dropdown-text">
								{displayText || (selected && getOptionValue(selected)) || placeholder}
							</ButtonContent>
							<div className="dropdown-chevrons">
								<Icon className="dropdown-chevron up" name="chevron-up" />
								<Icon className="dropdown-chevron down" name="chevron-down" />
							</div>
						</ButtonContainer>
					}
				/>
				<Combobox.Portal container={portalRootRef}>
					<Combobox.Positioner sideOffset={popupOffset}>
						<Combobox.Popup
							className="dropdown-menu popup popup-transition"
							style={{
								width: menuWidth ? unit(menuWidth) : 'var(--anchor-width)',
							}}
						>
							{options.length > (maxItems || maxItemsDefault) && (
								<div className="popup-footer">
									<Combobox.Input className="input" placeholder="Search..." />
								</div>
							)}
							<DropdownMenu
								className={entryClassName}
								options={currentOptions}
								maxItems={maxItems}
								scrollToIndex={highlightIndex}
								selected={selected}
								onSelected={onSelected}
							/>
						</Combobox.Popup>
					</Combobox.Positioner>
				</Combobox.Portal>
			</Combobox.Root>
			{buttons && (
				<DropdownButtons
					color={color}
					variant={variant}
					disabled={disabled}
					options={options}
					selected={selected}
					onSelected={onSelected}
				/>
			)}
		</div>
	);
}
