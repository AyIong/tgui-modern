import { useLayoutEffect, useRef } from 'react';
import { useControls, useTransformEffect } from 'react-zoom-pan-pinch';
import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import type { ViewProps } from '../types';
import type { BackgroundProps } from './types';

export function Background(props: BackgroundProps) {
  const { src, tileSize, color } = props;

  const ref = useRef<HTMLDivElement>(null);
  const sizeRef = useRef(tileSize || 64);
  sizeRef.current = tileSize || 64;

  const { instance } = useControls();

  function apply(view: ViewProps) {
    const element = ref.current;
    if (!element) {
      return;
    }

    element.style.maskSize = `${sizeRef.current * view.scale}px`;
    element.style.maskPosition = `${view.positionX}px ${view.positionY}px`;
  }

  useLayoutEffect(() => {
    apply(instance.state);
  }, [tileSize]);

  useTransformEffect(({ state }) => apply(state));

  return (
    <div
      ref={ref}
      className={classes('infiniteplane-background', colorClassName(color || 'gray'))}
      style={{ maskImage: `url(${src})` }}
    />
  );
}
