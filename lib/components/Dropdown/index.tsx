import { unit } from '@common/ui';
import {
	autoUpdate,
	FloatingPortal,
	flip,
	size,
	useDismiss,
	useFloating,
	useInteractions,
	useTransitionStatus,
} from '@floating-ui/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { uiRootId } from 'tgui-modern/common/constants';
import { classes } from 'tgui-modern/common/react';
import { useButton } from 'tgui-modern/hooks/useButton';
import { ButtonContainer, ButtonContent, ButtonIcon } from '../Button';
import { Icon } from '../Icon';
import { DropdownButtons } from './DropdownButtons';
import { DropdownMenu } from './DropdownMenu';
import { getOptionValue } from './helpers';
import type { DropdownProps } from './types';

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

	const [isOpen, setOpen] = useState(false);
	const interactions = useButton({
		captureKeys: true,
		disabled: disabled && !isOpen,
		onClick: (value) => {
			onClick?.(value);
			setOpen((wasOpen) => !wasOpen);
		},
	});

	const { refs, floatingStyles, context } = useFloating({
		open: isOpen,
		onOpenChange: setOpen,
		placement: iconOnly ? 'bottom-start' : 'bottom',
		transform: false,
		middleware: [
			flip(),
			!menuWidth &&
				size({
					apply({ rects, elements }) {
						elements.floating.style.width = `${rects.reference.width}px`;
					},
				}),
		],
		whileElementsMounted: (reference, floating, update) =>
			autoUpdate(reference, floating, update, {
				ancestorResize: false,
				ancestorScroll: false,
			}),
	});

	const dismiss = useDismiss(context, { ancestorScroll: true });
	const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);
	// TODO: Calculate CSS var value
	const { isMounted, status } = useTransitionStatus(context, { duration: 200 });

	// ButtonContainer accepts only object refs, so pass the element to Floating UI manually
	const handlerRef = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		refs.setReference(handlerRef.current);
	}, [refs]);

	return (
		<div style={{ width: unit(width) }} className={classes('dropdown', className)}>
			<ButtonContainer
				ref={handlerRef}
				color={color}
				variant={variant}
				disabled={disabled}
				className={classes('dropdown-handler', isOpen && 'dropdown-open', iconOnly && 'icon-only')}
				{...getReferenceProps(interactions)}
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
			{isMounted && (
				<FloatingPortal id={uiRootId}>
					<DropdownMenu
						ref={refs.setFloating}
						width={menuWidth}
						options={options}
						maxItems={maxItems}
						selected={selected}
						onSelected={(value) => {
							onSelected?.(value);
							setOpen(false);
						}}
						position={context.placement}
						transitionStatus={status}
						styles={{ ...floatingStyles, ...(menuWidth && { width: unit(menuWidth) }) }}
						{...getFloatingProps}
					/>
				</FloatingPortal>
			)}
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
