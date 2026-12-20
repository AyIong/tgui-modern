import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { Stack } from '../Stack';
import { Divider } from '.';

type StoryProps = ComponentProps<typeof Divider>;

export default {
	component: Divider,
	title: 'Components/Divider',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
	args: {
		title: 'Title',
		icon: 'book',
		center: true,
	},
	render(args) {
		return (
			<Stack>
				<Stack vertical width={10} height={10}>
					<Stack.Item grow />
					<Divider {...args} />
					<Stack.Item grow />
				</Stack>
				<Stack width={10} height={10}>
					<Stack.Item grow />
					<Divider vertical {...args} />
					<Stack.Item grow />
				</Stack>
			</Stack>
		);
	},
};
