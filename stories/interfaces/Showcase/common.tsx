import type { ReactNode } from 'react';
import { LabeledList, Section, Stack } from 'tgui-modern/components/index';

/** Section with a stack of variants */
export function Group(props: { title: string; children: ReactNode; vertical?: boolean }) {
	const { title, children, vertical } = props;

	return (
		<Section title={title}>
			<Stack wrap vertical={vertical} g={1} align="center">
				{children}
			</Stack>
		</Section>
	);
}

/** One labeled variant inside a LabeledList-like table */
export function Variants(props: { title: string; children: ReactNode }) {
	const { title, children } = props;

	return (
		<Section title={title}>
			<LabeledList>{children}</LabeledList>
		</Section>
	);
}
