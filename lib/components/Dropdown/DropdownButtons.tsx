import { Button } from '../Button';
import { DIRECTION, getOptionIndex, getOptionValue } from './helpers';
import type { DropdownButtonsProps } from './types';

export function DropdownButtons(props: DropdownButtonsProps) {
	const { options, selected, onSelected, ...rest } = props;

	/** Select the previous / next option, wrapping around the list */
	function updateSelected(direction: DIRECTION): void {
		if (options.length < 1 || rest.disabled) {
			return;
		}

		const selectedIndex = getOptionIndex(options, selected);
		const lastIndex = options.length - 1;
		let newIndex: number;

		if (selectedIndex < 0) {
			newIndex = direction === DIRECTION.Next ? lastIndex : 0; // No selection yet
		} else {
			const step = direction === DIRECTION.Next ? 1 : -1;
			newIndex = (selectedIndex + step + options.length) % options.length;
		}

		onSelected?.(getOptionValue(options[newIndex]));
	}

	return (
		<>
			<Button
				{...rest}
				startIcon="chevron-left"
				onClick={() => {
					updateSelected(DIRECTION.Previous);
				}}
			/>
			<Button
				{...rest}
				startIcon="chevron-right"
				onClick={() => {
					updateSelected(DIRECTION.Next);
				}}
			/>
		</>
	);
}
