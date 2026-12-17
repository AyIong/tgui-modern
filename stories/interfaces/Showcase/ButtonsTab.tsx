import { useState } from 'react';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import { Button, ImageButton, toast } from 'tgui-modern/components/index';
import { Group } from './common';

const variants = ['filled', 'outlined', 'transparent'] as const;

export function ButtonsTab() {
	const [checked, setChecked] = useState(false);
	const [selected, setSelected] = useState(false);
	const [text, setText] = useState('Click to edit');

	return (
		<>
			{variants.map((variant) => (
				<Group key={variant} title={`Button — ${variant}, all colors`}>
					{CSS_COLORS.map((color) => (
						<Button key={color} variant={variant} color={color}>
							{color}
						</Button>
					))}
				</Group>
			))}
			<Group title="Button — states">
				<Button>Default</Button>
				<Button selected>Selected</Button>
				<Button disabled>Disabled</Button>
				<Button selected disabled>
					Selected disabled
				</Button>
				<Button color={false}>No color</Button>
				<Button fluid>Fluid</Button>
			</Group>
			<Group title="Button — icons and shapes">
				<Button startIcon="gamepad">Start icon</Button>
				<Button endIcon="arrow-right">End icon</Button>
				<Button startIcon="check" endIcon="times">
					Both icons
				</Button>
				<Button circular startIcon="plus" />
				<Button startIcon={{ name: 'spinner', animation: 'spin' }}>Animated</Button>
				<Button tooltip="Tooltip text" tooltipPosition="bottom">
					With tooltip
				</Button>
			</Group>
			<Group title="Button — variants">
				<Button.Checkbox checked={checked} onClick={() => setChecked(!checked)}>
					Checkbox
				</Button.Checkbox>
				<Button.Checkbox checked disabled>
					Disabled checked
				</Button.Checkbox>
				<Button.Confirm onClick={() => toast({ title: 'Confirmed' })}>Confirm</Button.Confirm>
				<Button.Confirm color="bad" confirmedContent="Sure?">
					Custom confirm
				</Button.Confirm>
				<Button.Input value={text} onCommit={setText}>
					{text}
				</Button.Input>
				<Button.File accept=".txt" onSelectFiles={(files) => console.log(files)}>
					Pick file
				</Button.File>
				<Button selected={selected} onClick={() => setSelected(!selected)}>
					Toggle
				</Button>
			</Group>
			<Group title="ImageButton">
				<ImageButton>Default</ImageButton>
				<ImageButton selected>Selected</ImageButton>
				<ImageButton disabled>Disabled</ImageButton>
				{CSS_COLORS.slice(0, 8).map((color) => (
					<ImageButton key={color} color={color}>
						{color}
					</ImageButton>
				))}
				<ImageButton fluid description="Takes the whole width">
					Fluid
				</ImageButton>
			</Group>
		</>
	);
}
