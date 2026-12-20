import { CSS_COLORS } from '@common/constants';
import { type ComponentProps, useState } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { Button } from '../Button';
import { Stack } from '../Stack';
import { ActionCard } from '.';

type StoryProps = ComponentProps<typeof ActionCard>;

export default {
	component: ActionCard,
	title: 'Components/ActionCard',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
	args: {
		children: 'Buy hamburger',
	},
	render: (args) => {
		const [checked, setChecked] = useState(false);

		return (
			<Stack vertical>
				<ActionCard
					selected={checked}
					startIcon={{ name: 'hamburger' }}
					endIcon={{ name: 'skull' }}
					description="You will die from diabete"
					onClick={() => setChecked(!checked)}
					{...args}
				/>
				<ActionCard
					disabled
					selected={checked}
					startIcon={{ name: 'hamburger' }}
					endIcon={{ name: 'skull' }}
					description="You will die from diabete"
					buttons={<Button startIcon={{ name: 'times', color: 'gold' }} color="gold" />}
					onClick={() => setChecked(!checked)}
					{...args}
				/>
			</Stack>
		);
	},
};

export const ActionCardColors: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);
		return (
			<Stack g={0} vertical>
				{CSS_COLORS.map((color) => (
					<ActionCard
						key={color}
						color={color}
						selected={checked}
						onClick={() => setChecked(!checked)}
					>
						{color}
					</ActionCard>
				))}
			</Stack>
		);
	},
};
