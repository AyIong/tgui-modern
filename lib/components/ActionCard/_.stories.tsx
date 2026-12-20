import { CSS_COLORS } from '@common/constants';
import { type ComponentProps, useState } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { Button } from '../Button';
import { Grid } from '../Grid';
import { Stack } from '../Stack';
import { ActionCard } from '.';

type StoryProps = ComponentProps<typeof ActionCard>;

export default {
	component: ActionCard,
	title: 'Components/ActionCard',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
	render: () => {
		const [checked, setChecked] = useState(false);

		const cards: any[] = [];
		for (let i = 0; i < 100; i++) {
			cards.push(
				<ActionCard
					selected={checked}
					startIcon={{ name: 'hamburger' }}
					endIcon={{ name: 'skull' }}
					description="You will die from diabete"
					buttons={<Button startIcon={{ name: 'times', color: 'gold' }} color="gold" />}
					onClick={() => setChecked(!checked)}
				>
					Buy hanburger
				</ActionCard>,
			);
		}

		return (
			<Grid g={5} columns={3} border>
				{cards}
			</Grid>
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
