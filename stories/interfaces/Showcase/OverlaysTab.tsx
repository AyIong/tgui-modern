import { useState } from 'react';
import { CSS_COLORS } from 'tgui-modern/common/constants';
import {
	Box,
	Button,
	Dimmer,
	Floating,
	Modal,
	openModal,
	Section,
	Stack,
	Tooltip,
	toast,
} from 'tgui-modern/components/index';
import { Group } from './common';

const placements = ['top', 'right', 'bottom', 'left'] as const;

export function OverlaysTab() {
	const [modalOpen, setModalOpen] = useState(false);
	const [dimmed, setDimmed] = useState(false);

	return (
		<>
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
			<Group title="Floating">
				<Floating content={<Section title="Click floating">Content</Section>}>
					<Button>Click</Button>
				</Floating>
				<Floating hoverOpen content={<Section title="Hover floating">Content</Section>}>
					<Button>Hover</Button>
				</Floating>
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
			</Group>
			<Group title="Modal / Dimmer">
				<Button onClick={() => setModalOpen(true)}>Static modal</Button>
				<Button
					onClick={() =>
						openModal({
							title: 'Modal title',
							width: 17.5,
							height: 12,
							content: <Box p={1}>Modal content</Box>,
						})
					}
				>
					openModal()
				</Button>
				<Button selected={dimmed} onClick={() => setDimmed(!dimmed)}>
					Dimmer
				</Button>
				{modalOpen && (
					<Modal>
						<Stack align="center">
							<Stack.Item>Static modal</Stack.Item>
							<Button startIcon="times" onClick={() => setModalOpen(false)} />
						</Stack>
					</Modal>
				)}
				{dimmed && <Dimmer onClick={() => setDimmed(false)}>Click to hide</Dimmer>}
			</Group>
		</>
	);
}
