import type { ComponentProps } from 'react';
import { useState } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { Button } from '../Button';
import { Stack } from '../Stack';
import { Input } from '.';

type StoryProps = ComponentProps<typeof Input>;

export default {
	component: Input,
	title: 'Components/Input',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
	args: {
		autoFocus: true,
		autoSelect: false,
		disabled: false,
		fluid: false,
		maxLength: 100,
		placeholder: 'Type something here...',
		value: 'Hello, world!',
	},

	render(args) {
		return <Input {...args} />;
	},
};

export const AutoSelect: Story = {
	args: {
		...Default.args,
		autoSelect: true,
	},
};

export const Expensive: Story = {
	args: {
		...Default.args,
		expensive: true,
		onChange: (v) => console.log('New value: ', v),
		value: "I'm debounced!",
	},
};

export const UpdateOnExternalChange: Story = {
	render: () => {
		const [value, setValue] = useState('Change my value');
		const randomStr = Math.random().toString(36).substring(2);

		return (
			<Stack g={2} vertical>
				<Stack.Item>
					<Stack>
						<Button onClick={() => setValue(randomStr)}>Set random</Button>
						<Button startIcon={{ name: 'trash-can' }} onClick={() => setValue('')} />
					</Stack>
				</Stack.Item>
				<Stack.Item>
					<Input placeholder="I'm empty..." value={value} onChange={setValue} />
				</Stack.Item>
			</Stack>
		);
	},
};

export const OnKeyDown: Story = {
	args: {
		...Default.args,
		onKeyDown: (e) => console.log('onKeyDown', e.key, e),
	},
};
