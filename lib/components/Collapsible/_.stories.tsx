import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import { Button } from '../Button';
import { Stack } from '../Stack';
import { Collapsible } from '.';

type StoryProps = ComponentProps<typeof Collapsible>;

export default {
	component: Collapsible,
	title: 'Components/Collapsible',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

const collapsibleArgs: StoryProps = {
	title: 'Click me',
	children: 'Collapsed content',
};

export const Default: Story = {
	args: collapsibleArgs,
};

export const Colors: Story = {
	args: collapsibleArgs,
	render: (args) => (
		<Stack vertical>
			{CSS_COLORS.map((color) => (
				<Collapsible key={color} color={color} {...args}>
					{color}
				</Collapsible>
			))}
		</Stack>
	),
};

export const WithButtons: Story = {
	args: collapsibleArgs,

	render: (args) => <Collapsible {...args} buttons={<Button>Button</Button>} open />,
};
