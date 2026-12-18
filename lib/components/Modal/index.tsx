import { useSyncExternalStore } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transitioning';
import { Button } from '../Button';
import { ModalBase } from './ModalStatic';
import type { ModalEntry, OpenModalProps } from './types';

let entries: ModalEntry[] = [];
let nextId = 0;
const listeners = new Set<() => void>();

function emit() {
	for (const listener of listeners) listener();
}
function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
function getSnapshot() {
	return entries;
}

export function closeModal(id: number) {
	entries = entries.filter((entry) => entry.id !== id);
	emit();
}

export function openModal(props: OpenModalProps) {
	if (!props.content) {
		return;
	}

	const id = nextId++;
	entries = [...entries, { id, props }];
	emit();
	return () => closeModal(id);
}

function OpenedModal(props: OpenModalProps & { modalId: number; isTop: boolean }) {
	const { modalId, isTop, title, content, onEnter, onEscape, ...rest } = props;
	const close = () => closeModal(modalId);

	return (
		<ModalBase
			{...rest}
			onEnter={
				isTop
					? () => {
							close();
							onEnter?.(onEnter);
						}
					: undefined
			}
			onEscape={
				isTop
					? () => {
							close();
							onEscape?.(onEnter);
						}
					: undefined
			}
		>
			<div className="modal-header">
				<div className="modal-header--title">{title}</div>
				<Button
					className="modal-header--button"
					variant="outlined"
					startIcon="times"
					tooltip="Close"
					onClick={close}
				/>
			</div>
			<div className="modal-content">{content}</div>
		</ModalBase>
	);
}

export function ModalHost() {
	const modals = useSyncExternalStore(subscribe, getSnapshot);
	return (
		<TransitionGroup appear exit duration={200}>
			{modals.map(({ id, props }, index) => (
				<CSSTransition key={id} classNames="modal-wrapper modal">
					<div>
						<OpenedModal modalId={id} isTop={index === modals.length - 1} {...props} />
					</div>
				</CSSTransition>
			))}
		</TransitionGroup>
	);
}
