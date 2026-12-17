import { useState } from 'react';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import {
	Box,
	Button,
	Collapsible,
	Divider,
	LabeledControls,
	MenuBar,
	Section,
	Stack,
	Tabs,
} from 'tgui-modern/components/index';
import { Group } from './common';

export function LayoutTab() {
	const [tab, setTab] = useState('one');
	const [checked, setChecked] = useState(false);

	return (
		<>
			<Group title="Section variants" vertical>
				<Section title="Plain">Content</Section>
				<Section title="With buttons" buttons={<Button startIcon="cog">Action</Button>}>
					Content
				</Section>
				<Section title="Scrollable" scrollable height={5}>
					{Array.from({ length: 10 }, (_, index) => (
						<div key={index}>Line {index}</div>
					))}
				</Section>
				<Section fitted title="Fitted">
					<Box p={1}>No padding from section</Box>
				</Section>
				<Section>No title</Section>
				<Section title="Nested">
					<Section title="Child section">Child content</Section>
				</Section>
			</Group>
			<Group title="Tabs" vertical>
				<Tabs>
					{['one', 'two', 'three'].map((name) => (
						<Tabs.Tab key={name} selected={tab === name} onClick={() => setTab(name)}>
							Tab {name}
						</Tabs.Tab>
					))}
					<Tabs.Tab disabled>Disabled</Tabs.Tab>
				</Tabs>
				<Tabs fluid>
					{['one', 'two'].map((name) => (
						<Tabs.Tab key={name} selected={tab === name} onClick={() => setTab(name)}>
							Fluid {name}
						</Tabs.Tab>
					))}
				</Tabs>
				<Tabs>
					{CSS_COLORS.slice(4, 12).map((color) => (
						<Tabs.Tab
							key={color}
							color={color}
							selected={tab === color}
							onClick={() => setTab(color)}
						>
							{color}
						</Tabs.Tab>
					))}
				</Tabs>
			</Group>
			<Group title="Collapsible" vertical>
				<Collapsible title="Closed by default">Hidden content</Collapsible>
				<Collapsible open title="Open by default" buttons={<Button startIcon="times" />}>
					Visible content
				</Collapsible>
				<Collapsible color="good" title="Colored" startIcon="star">
					Content
				</Collapsible>
			</Group>
			<Group title="Stack">
				<Stack g={1}>
					<Stack.Item>One</Stack.Item>
					<Stack.Divider />
					<Stack.Item grow>Grow</Stack.Item>
					<Stack.Divider />
					<Stack.Item>Three</Stack.Item>
				</Stack>
				<Stack vertical zebra width="100%">
					<Stack.Item>Zebra 1</Stack.Item>
					<Stack.Item>Zebra 2</Stack.Item>
					<Stack.Item>Zebra 3</Stack.Item>
				</Stack>
			</Group>
			<Group title="LabeledControls">
				<LabeledControls>
					<LabeledControls.Item label="One">
						<Button.Checkbox checked={checked} onClick={() => setChecked(!checked)} />
					</LabeledControls.Item>
					<LabeledControls.Item label="Two">
						<Button>Two</Button>
					</LabeledControls.Item>
				</LabeledControls>
				<Divider vertical />
				<Box color="label">After vertical divider</Box>
			</Group>
			<Group title="MenuBar" vertical>
				<MenuBar>
					<MenuBar.Dropdown display="File" openWidth={12}>
						<MenuBar.Item>Open</MenuBar.Item>
						<MenuBar.Item checked={checked} onClick={() => setChecked(!checked)}>
							Checkable
						</MenuBar.Item>
						<Divider />
						<MenuBar.Dropdown display="Submenu" openWidth={12}>
							<MenuBar.Item>Nested item</MenuBar.Item>
						</MenuBar.Dropdown>
					</MenuBar.Dropdown>
					<MenuBar.Dropdown display="Help" openWidth={12}>
						<MenuBar.Item>About</MenuBar.Item>
					</MenuBar.Dropdown>
				</MenuBar>
			</Group>
		</>
	);
}
