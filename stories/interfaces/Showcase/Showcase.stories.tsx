import type { ComponentProps } from 'react';
import type { Meta } from 'storybook-react-rsbuild';
import { Showcase } from './ui';

type StoryProps = ComponentProps<typeof Showcase>;

export default {
	component: Showcase,
	title: 'Interfaces/Showcase',
	tags: ['!autodocs'],
} satisfies Meta<StoryProps>;

export const Default = {
	render: () => {
		return <Showcase />;
	},
};
