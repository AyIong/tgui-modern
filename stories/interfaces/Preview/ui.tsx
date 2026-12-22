import { Window } from '@stories/window';
import { useEffect, useRef, useState } from 'react';
import { Button } from 'tgui-modern/components/Button/index';
import { Collapsible } from 'tgui-modern/components/Collapsible/index';
import { Dropdown } from 'tgui-modern/components/Dropdown/index';
import { FitText } from 'tgui-modern/components/FitText/index';
import { Icon } from 'tgui-modern/components/Icon/index';
import { Input } from 'tgui-modern/components/Input/index';
import { ActionCard, Grid, Modal, Tabs } from 'tgui-modern/components/index';
import { NoticeBox } from 'tgui-modern/components/NoticeBox/index';
import { Section } from 'tgui-modern/components/Section/index';
import { Stack } from 'tgui-modern/components/Stack/index';
import { toast } from 'tgui-modern/components/Toast/index';

export function Preview() {
	const [selectedTab, setTab] = useState(1);
	return (
		<Window>
			<NoticeBox info>Some things can be done, if you do them</NoticeBox>
			<Window.Content>
				<Stack fill vertical>
					<Tabs>
						<Tabs.Tab selected={selectedTab === 1} onClick={() => setTab(1)}>
							Default
						</Tabs.Tab>
						<Tabs.Tab selected={selectedTab === 2} onClick={() => setTab(2)}>
							Scroll Test
						</Tabs.Tab>
					</Tabs>
					{selectedTab === 1 && <Content />}
					{selectedTab === 2 && <ScrollTest />}
				</Stack>
			</Window.Content>
		</Window>
	);
}

const defaultItems: any[] = [];
for (let i = 0; i < 1000; i++) {
	defaultItems.push({
		displayText: `Item ${i}`,
		value: `item-${i}`,
	});
}

function ScrollTest() {
	return (
		<Section fill scrollable>
			<Stack width={100} height={100} />
		</Section>
	);
}

function Content() {
	const [selected, setSelected] = useState(false);
	const [isScrollable, setScrollable] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [dropdownSelected, setDropdownSelected] = useState<string>();
	const displayText = dropdownSelected
		? defaultItems.find((item) => item.value === dropdownSelected)?.displayText
		: 'Dropdown';

	const sectionRef = useRef(null);
	useEffect(() => {
		console.log(sectionRef.current);
	}, []);

	return (
		<Stack fill vertical>
			<Section
				fill
				scrollable
				wrapTitle
				ref={sectionRef}
				title="Section title"
				buttons={
					<>
						{modalOpen && (
							<Modal>
								<Stack>
									<Button startIcon="times" onClick={() => setModalOpen(false)} />
									<Stack.Item>Poor Content</Stack.Item>
								</Stack>
							</Modal>
						)}
						<Button
							startIcon={{ animation: 'fade', name: 'gamepad' }}
							tooltip="This is a tooltip"
							onClick={() => setModalOpen(true)}
						>
							Button
						</Button>
						<Input placeholder="Search..." />
					</>
				}
			>
				<Stack fill vertical>
					<Stack.Item>
						<FitText>That text will be fitted. Used default values</FitText>
						<Dropdown
							buttons
							options={defaultItems}
							displayText={displayText}
							selected={dropdownSelected}
							onSelected={setDropdownSelected}
						/>
					</Stack.Item>
					<Stack.Item grow>
						{selected &&
							Array.from({ length: 10 }, (_, i) => <div key={i}>Section content 1234567890</div>)}
						<Icon.Stack>
							<Icon name="circle-o" size={2} />
							<Icon name="book" />
						</Icon.Stack>
					</Stack.Item>
				</Stack>
				<Section title="Second section">
					<Grid columns={2}>
						<ActionCard startIcon={{ name: 'skull' }} description="Neat and shiny">
							Action Card
						</ActionCard>
						<ActionCard startIcon={{ name: 'skull' }} description="Neat and shiny">
							Action Card
						</ActionCard>
						<ActionCard startIcon={{ name: 'skull' }} description="Neat and shiny">
							Action Card
						</ActionCard>
						<ActionCard startIcon={{ name: 'skull' }} color="good" description="Neat and shiny">
							Action Card
						</ActionCard>
					</Grid>
				</Section>
			</Section>
			<Section
				scrollable={isScrollable}
				title="Section title"
				buttons={
					<>
						<Button selected={selected} onClick={() => setSelected(!selected)}>
							Primary
						</Button>
						<Button color="secondary" onClick={() => setScrollable(!isScrollable)}>
							Secondary
						</Button>
					</>
				}
			>
				Section content
				<Collapsible
					title="Collapsible"
					buttons={
						<>
							<Button
								onClick={() =>
									toast({
										title: 'Unexpected',
										content: 'Well, actually, this button creates a toast.',
										icon: { name: 'question' },
									})
								}
							>
								Do nothing
							</Button>
							<Button startIcon={{ name: 'times' }} tooltip="This button do nothing." />
						</>
					}
				>
					<Dropdown
						buttons
						options={defaultItems}
						displayText={displayText}
						selected={dropdownSelected}
						onSelected={setDropdownSelected}
					/>
					Interactive story playground Controls give you an easy to use interface to test your
					components. Set your story args and you'll see controls appearing here automatically.
				</Collapsible>
			</Section>
		</Stack>
	);
}
