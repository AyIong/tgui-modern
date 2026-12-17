import { useState } from 'react';
import type { CSS_COLORS } from 'tgui-modern/common/constants';
import {
	Dropdown,
	Input,
	Knob,
	LabeledList,
	NumberInput,
	RestrictedInput,
	Slider,
	TextArea,
} from 'tgui-modern/components/index';
import { Group, Variants } from './common';

const options = ['First', 'Second', 'Third', 'Fourth'];
const manyOptions = Array.from({ length: 100 }, (_, index) => ({
	displayText: `Option ${index}`,
	value: `option-${index}`,
}));
const sliderRanges = { good: [0, 33], average: [34, 66], bad: [67, 100] } as Record<
	string,
	[number, number]
>;

export function InputsTab() {
	const [text, setText] = useState('');
	const [number, setNumber] = useState(50);
	const [selected, setSelected] = useState<string>();
	const [selectedMany, setSelectedMany] = useState<string>();

	return (
		<>
			<Variants title="Input / TextArea / RestrictedInput">
				<LabeledList.Item label="Input">
					<Input placeholder="Placeholder" value={text} onChange={setText} />
				</LabeledList.Item>
				<LabeledList.Item label="Fluid">
					<Input fluid placeholder="Fluid input" />
				</LabeledList.Item>
				<LabeledList.Item label="Monospace">
					<Input monospace value="monospace" />
				</LabeledList.Item>
				<LabeledList.Item label="Disabled">
					<Input disabled value="Disabled" />
				</LabeledList.Item>
				<LabeledList.Item label="TextArea">
					<TextArea fluid height={5} placeholder="Multiline text" />
				</LabeledList.Item>
				<LabeledList.Item label="Restricted (0-100)">
					<RestrictedInput minValue={0} maxValue={100} value={number} onChange={setNumber} />
				</LabeledList.Item>
			</Variants>
			<Variants title="NumberInput">
				<LabeledList.Item label="Default">
					<NumberInput value={number} minValue={0} maxValue={100} step={1} onChange={setNumber} />
				</LabeledList.Item>
				<LabeledList.Item label="With unit">
					<NumberInput
						unit="kPa"
						value={number}
						minValue={0}
						maxValue={100}
						step={1}
						onChange={setNumber}
					/>
				</LabeledList.Item>
				<LabeledList.Item label="Disabled">
					<NumberInput
						disabled
						value={number}
						minValue={0}
						maxValue={100}
						step={1}
						onChange={setNumber}
					/>
				</LabeledList.Item>
			</Variants>
			<Group title="Dropdown">
				<Dropdown options={options} selected={selected} onSelected={setSelected} width={12} />
				<Dropdown buttons options={options} selected={selected} onSelected={setSelected} />
				<Dropdown disabled options={options} selected="First" onSelected={() => {}} />
				<Dropdown
					color="good"
					options={options}
					selected={selected}
					onSelected={setSelected}
					placeholder="Colored"
				/>
				<Dropdown
					iconOnly
					icon={{ name: 'cog' }}
					options={options}
					selected={selected}
					onSelected={setSelected}
					menuWidth={10}
				/>
				<Dropdown
					options={manyOptions}
					selected={selectedMany}
					onSelected={setSelectedMany}
					displayText={selectedMany || 'With search (100 items)'}
					width={14}
				/>
			</Group>
			<Variants title="Slider">
				{[undefined, 'good', 'bad', 'primary', 'secondary'].map((color) => (
					<LabeledList.Item key={color || 'default'} label={color || 'default'}>
						<Slider
							color={color as (typeof CSS_COLORS)[number]}
							value={number}
							minValue={0}
							maxValue={100}
							step={1}
							onChange={setNumber}
						/>
					</LabeledList.Item>
				))}
				<LabeledList.Item label="Ranges">
					<Slider
						value={number}
						minValue={0}
						maxValue={100}
						step={1}
						ranges={sliderRanges}
						onChange={setNumber}
					/>
				</LabeledList.Item>
				<LabeledList.Item label="Fill value">
					<Slider value={number} fillValue={75} minValue={0} maxValue={100} onChange={setNumber} />
				</LabeledList.Item>
				<LabeledList.Item label="Disabled">
					<Slider disabled value={number} minValue={0} maxValue={100} onChange={setNumber} />
				</LabeledList.Item>
			</Variants>
			<Group title="Knob">
				<Knob value={number} minValue={0} maxValue={100} step={1} onChange={setNumber} />
				<Knob bipolar value={number - 50} minValue={-50} maxValue={50} onChange={() => {}} />
				<Knob size={2} unit="%" value={number} minValue={0} maxValue={100} onChange={setNumber} />
				<Knob
					value={number}
					minValue={0}
					maxValue={100}
					ranges={sliderRanges}
					onChange={setNumber}
				/>
				<Knob disabled value={number} minValue={0} maxValue={100} onChange={setNumber} />
				{['good', 'bad', 'primary'].map((color) => (
					<Knob
						key={color}
						color={color as (typeof CSS_COLORS)[number]}
						value={number}
						minValue={0}
						maxValue={100}
						onChange={setNumber}
					/>
				))}
			</Group>
		</>
	);
}
