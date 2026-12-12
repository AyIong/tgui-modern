import { CSS_COLORS, type CssColors } from '@common/constants';
import { type ComponentProps, type PropsWithChildren, useState } from 'react';
import type { Meta } from 'storybook-react-rsbuild';
import { Button } from '../Button';
import { Stack } from '../Stack';
import { Slider } from '.';

type StoryProps = ComponentProps<typeof Slider>;
export default {
	component: Slider,
	title: 'Components/Slider',
} satisfies Meta<StoryProps>;

type PreviewProps = {
	color?: CssColors;
	vertical?: boolean;
	ranges?: Record<string, [number, number]>;
} & PropsWithChildren;

function SliderPreview(props: PreviewProps) {
	const [value, setValue] = useState(50);
	const { color, ranges, vertical } = props;

	return (
		<Stack.Item key={color} mt={2}>
			<Stack fill g={0.5}>
				<Button color={color} startIcon="angles-left" onClick={() => setValue(0)} />
				<Slider
					vertical={vertical}
					color={color}
					value={value}
					minValue={0}
					maxValue={100}
					size={15}
					ranges={ranges || { primary: [0, 50], secondary: [51, 100] }}
					onChange={(value) => setValue(value)}
				/>
				<Button color={color} startIcon="angles-right" onClick={() => setValue(100)} />
			</Stack>
		</Stack.Item>
	);
}

export const Default = {
	render: () => {
		return (
			<Stack justify="center">
				<SliderPreview />
			</Stack>
		);
	},
};

export const Vertical = {
	render: () => {
		return (
			<Stack justify="center">
				<SliderPreview vertical />
			</Stack>
		);
	},
};

export const Colors = {
	render: () => {
		return (
			<Stack justify="center" wrap>
				{CSS_COLORS.map((color) => (
					<SliderPreview color={color} key={color} />
				))}
			</Stack>
		);
	},
};

export const Ranges = {
	render: () => {
		return (
			<Stack justify="center">
				<SliderPreview ranges={{ average: [50, 75], bad: [75, 100], good: [0, 50] }} />
			</Stack>
		);
	},
};
