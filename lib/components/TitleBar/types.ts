import type React from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { BooleanLike } from 'tgui-modern/common/react';

export type TitleBarProps = Partial<{
	children: ReactNode;
	className: string;
	title: string;
	status: number;
	canClose: BooleanLike;
	style: CSSProperties;
	devMode: () => void;
	onClose: (event) => void;
	onDragStart: (event: React.MouseEvent<HTMLDivElement>) => void;
}>;
