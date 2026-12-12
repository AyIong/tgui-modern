import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { TimeDisplay } from '.';

type StoryProps = ComponentProps<typeof TimeDisplay>;

export default {
	component: TimeDisplay,
	title: 'Components/TimeDisplay',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
	args: {
		auto: true,
		value: 6000,
	},
};
