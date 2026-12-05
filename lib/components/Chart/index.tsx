import { useEffect, useRef, useState } from 'react';
import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { computeBoxProps } from 'tgui-modern/common/ui';
import { dataToPolylinePoints, normalizeData } from './helpers';
import type { ChartLineProps, ChartProps, ViewBox } from './types';

/**
 * ## Chart Line
 *
 * A simple chart component that displays a polyline based on the provided data.
 *
 * It normalizes the data to fit within the viewBox dimensions.
 */
export function ChartLine(props: ChartLineProps) {
  const { data = [], rangeX, rangeY, color, strokeWidth, ...rest } = props;

  const innerRef = useRef<HTMLDivElement>(null);
  const [viewBox, setViewBox] = useState<ViewBox>([600, 200]);

  const normalized = normalizeData(data, viewBox, rangeX, rangeY);
  const strokeWidthToUse = strokeWidth || 2;

  // Push data outside viewBox and form a fillable polygon
  if (normalized.length > 0) {
    const first = normalized[0];
    const last = normalized[normalized.length - 1];
    normalized.push([viewBox[0] + strokeWidthToUse, last[1]]);
    normalized.push([viewBox[0] + strokeWidthToUse, -strokeWidthToUse]);
    normalized.push([-strokeWidthToUse, -strokeWidthToUse]);
    normalized.push([-strokeWidthToUse, first[1]]);
  }

  const points = dataToPolylinePoints(normalized);
  function handleResize(): void {
    const element = innerRef.current;
    if (!element) {
      return;
    }

    const rect = element.getBoundingClientRect();
    setViewBox([rect.width, rect.height]);
  }

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      ref={innerRef}
      className={classes('chart-line', colorClassName(color))}
      {...computeBoxProps(rest)}
    >
      <svg preserveAspectRatio="none" viewBox={`0 0 ${viewBox[0]} ${viewBox[1]}`}>
        <polyline points={points} strokeWidth={strokeWidthToUse} />
      </svg>
    </div>
  );
}

Chart.Line = ChartLine;

/**
 * ## Chart
 *
 * Simple styled container for Chart lines
 */
export function Chart(props: ChartProps) {
  const { children, fluid, ...rest } = props;
  return (
    <div className={classes('chart', fluid && 'chart-fluid')} {...computeBoxProps(rest)}>
      {children}
    </div>
  );
}
