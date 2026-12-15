import { useCallback, useLayoutEffect, useRef } from 'react';
import { getCssVariableValue } from 'tgui-modern/common/css';
import { classes } from 'tgui-modern/common/react';
import { unit } from 'tgui-modern/common/ui';
import type { FitTextProps } from './types';

const EPSILON = 0.001;

export function FitText(props: FitTextProps) {
	const { children, ellipsis, maxFontSize, minFontSize } = props;

	const containerRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLSpanElement>(null);

	const textWidthRef = useRef(0);
	const scaleRef = useRef(-1);

	const applyScale = useCallback(() => {
		const container = containerRef.current;
		if (!container) {
			return;
		}

		const textWidth = textWidthRef.current;
		const nextScale = textWidth > 0 ? Math.min(1, container.clientWidth / textWidth) : 1;

		if (Math.abs(nextScale - scaleRef.current) < EPSILON) {
			return;
		}

		scaleRef.current = nextScale;
		container.style.setProperty('--scale', String(nextScale));
	}, []);

	const measureText = useCallback(() => {
		const text = textRef.current;
		if (!text) {
			return;
		}

		const { style } = text;
		style.display = 'inline-block';
		style.whiteSpace = 'nowrap';
		style.fontSize = unit(maxFontSize || `${getCssVariableValue('font-size')}px`) as string;

		textWidthRef.current = text.offsetWidth;

		style.display = '';
		style.whiteSpace = '';
		style.fontSize = '';

		applyScale();
	}, [maxFontSize, applyScale]);

	useLayoutEffect(measureText, [children, measureText]);

	useLayoutEffect(() => {
		const container = containerRef.current;
		if (!container) {
			return;
		}

		const observer = new ResizeObserver(applyScale);
		observer.observe(container);

		document.fonts?.addEventListener('loadingdone', measureText);

		return () => {
			observer.disconnect();
			document.fonts?.removeEventListener('loadingdone', measureText);
		};
	}, [applyScale, measureText]);

	return (
		<div
			ref={containerRef}
			className={classes('fittext', ellipsis && 'ellipsis')}
			style={{
				'--font-size-min': unit(minFontSize || '8px'),
				'--font-size-max': unit(maxFontSize),
			}}
		>
			<span ref={textRef}>{children}</span>
		</div>
	);
}
