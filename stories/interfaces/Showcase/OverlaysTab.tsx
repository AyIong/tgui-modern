import { useState } from 'react';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import {
	Button,
	Dimmer,
	Drawer,
	Modal,
	Section,
	Stack,
	Tooltip,
	toast,
} from 'tgui-modern/components/index';
import { Popup } from 'tgui-modern/components/Popup/index';
import { Group } from './common';

const placements = ['top', 'right', 'bottom', 'left'] as const;

export function OverlaysTab() {
	const [popupDisabled, setPopupDisabled] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [dimmed, setDimmed] = useState(false);
	const [drawer, setDrawer] = useState(false);

	const drawerProps = {
		title: 'Drawer component',
		footer: <Button>Additional buttons</Button>,
		children: (
			<Stack fill height={10}>
				<Stack.Item grow>
					<Section fill />
				</Stack.Item>
				<Stack.Item grow>
					<Section fill />
				</Stack.Item>
			</Stack>
		),
	};

	return (
		<Stack fill vertical>
			<Group title="Tooltip">
				<Stack vertical>
					<Stack.Item>
						<Stack>
							{placements.map((position) => (
								<Button key={position} tooltip={`Tooltip ${position}`} tooltipPosition={position}>
									{position}
								</Button>
							))}
							<Tooltip content="Always open Always open Always open" isOpen position="bottom">
								<Button>Always open</Button>
							</Tooltip>
						</Stack>
					</Stack.Item>
					<Stack.Item>
						{placements.map((position) => (
							<Tooltip key={position} content={position}>
								{position}
							</Tooltip>
						))}
					</Stack.Item>
				</Stack>
			</Group>
			<Group title="Popup">
				<Popup content={<Section title="Click popup">Content</Section>}>
					<Button>Click</Button>
				</Popup>
				<Popup openOnHover content={<Section title="Popup">Content</Section>}>
					<Button>Hover</Button>
				</Popup>
				<Stack>
					<Button.Checkbox checked={popupDisabled} onClick={() => setPopupDisabled(!popupDisabled)}>
						Toggle popup
					</Button.Checkbox>
					<Popup
						disabled={popupDisabled}
						header={'Some text'}
						content={Array.from({ length: 10 }, (_, index) => (
							<Button.Checkbox key={index}>Checkbox {index + 1}</Button.Checkbox>
						))}
						footer={<Button fluid>Just a button</Button>}
					>
						<Button>Try open popup</Button>
					</Popup>
				</Stack>
			</Group>
			<Group title="Drawer">
				<Drawer trigger={<Button>Default</Button>} {...drawerProps}></Drawer>
				<Drawer position="up" trigger={<Button>Up</Button>} {...drawerProps}></Drawer>
				<Drawer position="right" trigger={<Button>Right</Button>} {...drawerProps}></Drawer>
				<Drawer position="left" trigger={<Button>Left</Button>} {...drawerProps}></Drawer>
				<Button onClick={() => setDrawer(!drawer)}>Manual</Button>
				<Drawer isOpen={drawer} position="up" {...drawerProps}></Drawer>
			</Group>
			<Group title="Toast">
				<Button onClick={() => toast({ title: 'Default toast', content: 'Some content' })}>
					Default
				</Button>
				{CSS_COLORS.slice(4, 8).map((color) => (
					<Button
						key={color}
						color={color}
						onClick={() =>
							toast({
								title: `Toast ${color}`,
								content: 'Some content',
								color,
								icon: { name: 'info-circle' },
							})
						}
					>
						{color}
					</Button>
				))}

				<Button
					onClick={() =>
						toast({ title: 'Default toast', content: <Button fluid height={Math.random() * 10} /> })
					}
				>
					Random height
				</Button>
				<Button
					onClick={() =>
						toast({
							duration: 0,
							title: 'Toast title',
							content: (
								<>
									Some content <br />
									And Some more content
								</>
							),
							icon: { name: 'check' },
							buttons: (
								<>
									<Button>First</Button>
									<Button>Second</Button>
								</>
							),
						})
					}
				>
					All content
				</Button>
			</Group>
			<Group title="Modal / Dimmer">
				<Button onClick={() => setModalOpen(true)}>Manual controlled state</Button>
				<Modal
					width={20}
					height={10}
					title="Opened with trigger"
					footer={<Button>Do Something</Button>}
					trigger={<Button>Modal trigger</Button>}
				>
					Nice job!
				</Modal>
				<Modal title="First modal" trigger={<Button>Nested</Button>}>
					<br /> <br />
					<Modal title="Second modal" trigger={<Button>Open another</Button>}>
						Modal inside modal
						<Modal title="Third modal" trigger={<Button>Open another</Button>}>
							Modal inside modal
						</Modal>
					</Modal>
				</Modal>
				<Modal trigger={<Button>No title</Button>}>There is only content...</Modal>
				<Button selected={dimmed} onClick={() => setDimmed(!dimmed)}>
					Dimmer
				</Button>
				<Modal isOpen={modalOpen} onOpenChange={(open) => setModalOpen(open)}>
					<Stack align="center">
						<Stack.Item>Static modal</Stack.Item>
						<Button startIcon="times" onClick={() => setModalOpen(false)} />
					</Stack>
				</Modal>
				{dimmed && <Dimmer onClick={() => setDimmed(false)}>Click to hide</Dimmer>}
			</Group>
			<Stack.Item grow>
				<Section fill title="Modal.Inline (Old modal)">
					{modalOpen && <Modal.Inline>Oldschool modal... nice... (no)</Modal.Inline>}
					<Button> Why are we still here...</Button>
				</Section>
			</Stack.Item>
		</Stack>
	);
}
