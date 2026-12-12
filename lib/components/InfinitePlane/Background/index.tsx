import { useTransformComponent } from 'react-zoom-pan-pinch';
import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import type { BackgroundProps } from './types';

export function Background(props: BackgroundProps) {
  const { src, tileSize, color } = props;

  // The hook only re-evaluates on transform, so take a copy of the state
  // and render outside of it to react to prop changes too.
  const view = useTransformComponent(({ state }) => ({ ...state }));
  const tileSizeFinal = tileSize || 64;

  return (
    <div
      className={classes('infiniteplane-background', colorClassName(color || 'gray'))}
      style={{
        maskImage: `url(${src})`,
        maskSize: `${tileSizeFinal * view.scale}px`,
        maskPosition: `${view.positionX}px ${view.positionY}px`,
      }}
    />
  );
}
