import { Window } from '@stories/window';
import { useState } from 'react';
import { Section, Stack, Tabs } from 'tgui-modern/components/index';
import { ButtonsTab } from './ButtonsTab';
import { DisplayTab } from './DisplayTab';
import { InputsTab } from './InputsTab';
import { LayoutTab } from './LayoutTab';
import { OverlaysTab } from './OverlaysTab';

const tabs = {
	buttons: { title: 'Buttons', content: ButtonsTab },
	inputs: { title: 'Inputs', content: InputsTab },
	display: { title: 'Display', content: DisplayTab },
	layout: { title: 'Layout', content: LayoutTab },
	overlays: { title: 'Overlays', content: OverlaysTab },
};
type TabName = keyof typeof tabs;

/** Mock UI which shows every component with its colors, variants and states. */
export function Showcase() {
	const [tab, setTab] = useState<TabName>('buttons');
	const TabContent = tabs[tab].content;

	return (
		<Window width={620} height={700} title="Component showcase">
			<Window.Content>
				<Stack fill vertical>
					<Stack.Item>
						<Tabs fluid>
							{(Object.keys(tabs) as TabName[]).map((name) => (
								<Tabs.Tab key={name} selected={tab === name} onClick={() => setTab(name)}>
									{tabs[name].title}
								</Tabs.Tab>
							))}
						</Tabs>
					</Stack.Item>
					<Stack.Item grow>
						<Section fill scrollable fitted>
							<TabContent />
						</Section>
					</Stack.Item>
				</Stack>
			</Window.Content>
		</Window>
	);
}
