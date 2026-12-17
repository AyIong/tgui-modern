import { useState } from 'react';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import { ANIMATION_NAMES } from 'tgui-modern/components/Icon/icons';
import {
	AnimatedNumber,
	Blink,
	BlockQuote,
	Box,
	Chart,
	ColorBox,
	Divider,
	Icon,
	LabeledList,
	NoticeBox,
	ProgressBar,
	RoundGauge,
	Slider,
	Table,
	TimeDisplay,
} from 'tgui-modern/components/index';
import { Group, Variants } from './common';

const progressRanges = { good: [0.66, 1], average: [0.33, 0.66], bad: [0, 0.33] } as Record<
	string,
	[number, number]
>;
const gaugeRanges = { good: [0, 33], average: [33, 66], bad: [66, 100] } as Record<
	string,
	[number, number]
>;
const chartData = Array.from({ length: 21 }, (_, index) => [
	index * 5,
	50 + Math.sin(index / 2) * 30,
]);
const chartDataSecond = Array.from({ length: 21 }, (_, index) => [
	index * 5,
	50 + Math.cos(index / 3) * 25,
]);

export function DisplayTab() {
	const [value, setValue] = useState(0.5);

	return (
		<>
			<Group title="NoticeBox">
				<NoticeBox>Default</NoticeBox>
				<NoticeBox info>Info</NoticeBox>
				<NoticeBox success>Success</NoticeBox>
				<NoticeBox warning>Warning</NoticeBox>
				<NoticeBox danger>Danger</NoticeBox>
				<NoticeBox color="purple">Custom color</NoticeBox>
			</Group>
			<Variants title="ProgressBar">
				<LabeledList.Item label="Value">
					<Slider value={value} minValue={0} maxValue={1} step={0.01} onChange={setValue} />
				</LabeledList.Item>
				<LabeledList.Item label="Default">
					<ProgressBar value={value} />
				</LabeledList.Item>
				<LabeledList.Item label="Ranges">
					<ProgressBar value={value} ranges={progressRanges} />
				</LabeledList.Item>
				<LabeledList.Item label="Empty">
					<ProgressBar empty value={0} />
				</LabeledList.Item>
				<LabeledList.Item label="Compact">
					<ProgressBar compact value={value} />
				</LabeledList.Item>
				{CSS_COLORS.slice(4, 12).map((color) => (
					<LabeledList.Item key={color} label={color}>
						<ProgressBar color={color} value={value} />
					</LabeledList.Item>
				))}
			</Variants>
			<Group title="ProgressBar — vertical / RoundGauge">
				<ProgressBar vertical value={value} height={6} />
				<ProgressBar vertical color="good" value={0.8} height={6} />
				<RoundGauge value={value * 100} minValue={0} maxValue={100} ranges={gaugeRanges} />
				<RoundGauge
					size={2}
					value={80}
					minValue={0}
					maxValue={100}
					alertAfter={70}
					ranges={gaugeRanges}
				/>
			</Group>
			<Group title="Icon">
				<Icon name="gamepad" />
				<Icon name="gamepad" size={2} />
				<Icon name="arrow-right" rotation={90} />
				{CSS_COLORS.slice(4, 12).map((color) => (
					<Icon key={color} name="circle" color={color} />
				))}
				{ANIMATION_NAMES.map((animation) => (
					<Icon key={animation} name="star" animation={animation} />
				))}
				<Icon.Stack>
					<Icon name="circle-o" size={2} />
					<Icon name="book" />
				</Icon.Stack>
			</Group>
			<Group title="Box text colors">
				{CSS_COLORS.map((color) => (
					<Box key={color} color={color}>
						{color}
					</Box>
				))}
			</Group>
			<Group title="Box — text styles">
				<Box bold>Bold</Box>
				<Box italic>Italic</Box>
				<Box fontSize="1.5em">Large</Box>
				<Box opacity={0.5}>Half opacity</Box>
				<Box color="label">Label</Box>
				<Box textAlign="center" width={10}>
					Centered
				</Box>
			</Group>
			<Group title="ColorBox / Blink / Numbers">
				{CSS_COLORS.slice(4, 14).map((color) => (
					<ColorBox key={color} color={`var(--color-${color})`} content={color[0]} />
				))}
				<Blink>Blink</Blink>
				<AnimatedNumber value={Math.round(value * 1000)} />
				<TimeDisplay value={3600} />
			</Group>
			<Group title="BlockQuote / Divider" vertical>
				<BlockQuote>Some quoted text that spans over a few words.</BlockQuote>
				<Divider />
				<Divider size={3} />
				<Divider hidden />
			</Group>
			<Group title="Chart">
				<Chart height="80px" fluid>
					<Chart.Line data={chartData} />
					<Chart.Line color="red" data={chartDataSecond} />
				</Chart>
			</Group>
			<Variants title="LabeledList">
				<LabeledList.Item label="Plain">Value</LabeledList.Item>
				<LabeledList.Item label="Colored" color="good" labelColor="average">
					Value
				</LabeledList.Item>
				<LabeledList.Item label="Tooltip" tooltip={{ content: 'Tooltip content' }}>
					Hover label
				</LabeledList.Item>
				<Divider />
				<LabeledList.Item label="After divider">Value</LabeledList.Item>
			</Variants>
			<Group title="Table" vertical>
				<Table>
					<Table.Row header>
						<Table.Cell>Name</Table.Cell>
						<Table.Cell collapsing>Count</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell bold>Alpha</Table.Cell>
						<Table.Cell collapsing color="label">
							1
						</Table.Cell>
					</Table.Row>
					<Table.Row>
						<Table.Cell bold>Beta</Table.Cell>
						<Table.Cell collapsing color="label">
							2
						</Table.Cell>
					</Table.Row>
				</Table>
			</Group>
		</>
	);
}
