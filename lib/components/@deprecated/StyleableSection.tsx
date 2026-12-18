import type { PropsWithChildren, ReactNode } from 'react';
import { Box } from '../Box';

type Props = Partial<{
	style: Record<string, any>;
	textStyle: Record<string, any>;
	title: ReactNode;
	titleStyle: Record<string, any>;
	titleSubtext: string;
}> &
	PropsWithChildren;

/** @deprecated Use default Section woth className prop. */
export function StyleableSection(props: Props) {
	const { children, titleStyle, titleSubtext, title, textStyle, style } = props;

	return (
		<Box style={style}>
			{/* Yes, this box (line above) is missing the "Section" class. This is very intentional, as the layout looks *ugly* with it.*/}
			<Box className="section-title" style={titleStyle}>
				<Box className="left-side" style={textStyle}>
					{title}
				</Box>
				<div className="right-side">{titleSubtext}</div>{' '}
			</Box>
			<Box className="section-content-wrapper">
				<Box className="section-content">{children}</Box>
			</Box>
		</Box>
	);
}
