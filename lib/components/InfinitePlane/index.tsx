import { useLocalStorage } from '@uidotdev/usehooks';
import { useEffect, useRef, useState } from 'react';
import {
  KeepScale,
  MiniMap,
  TransformComponent,
  TransformWrapper,
  useControls,
  useTransformComponent,
} from 'react-zoom-pan-pinch';
import { colorClassName } from 'tgui-modern/common/color';
import { clamp01 } from 'tgui-modern/common/math';
import { classes } from 'tgui-modern/common/react';
import { debounce } from 'tgui-modern/common/timer';
import { Button } from '../Button';
import { Image } from '../Image';
import { defaultStorageKey, loadView } from './helpers';
import type { BackgroundProps, InfinitePlaneProps, ItemProps, ViewProps } from './types';

/**
 * ## InfinitePlane
 *
 * Creates a scrolling infinite plane using a background image.
 *
 * Example:
 *
 * ```tsx
 * <InfinitePlane background={{ src: 'https://example.com/image.png', tileSize: 100 }}>
 *   <Box position="absolute" top={0} left={0}>
 *     Hello, world!
 *   </Box>
 *   <Box position="absolute" top={0} left={100}>
 *     Hello, world!
 *   </Box>
 *   <Box position="absolute" top={0} left={200}>
 *     Hello, world!
 *   </Box>
 * </InfinitePlane>
 * ```
 */
export function InfinitePlane(props: InfinitePlaneProps) {
  const {
    children,
    buttons,
    buttonsBottom,
    minimapDisabled,
    background,
    planeImage,
    minScale,
    maxScale,
    storageKey,
  } = props;

  const viewKey = `${storageKey || defaultStorageKey}-view`;
  const minScaleFinal = minScale || 0.125;
  const maxScaleFinal = maxScale || 1.5;

  /**
   * Read once, component owns view afterwards, so panning
   * does not re-render this component.
   */
  const [initialView] = useState(() => loadView(viewKey));
  const [saveView] = useState(() =>
    debounce((view: ViewProps) => {
      localStorage.setItem(viewKey, JSON.stringify(view));
    }, 250),
  );
  const [minimapVisible, setMinimapVisible] = useLocalStorage(
    `${storageKey || defaultStorageKey}-minimap`,
    true,
  );

  const minimapDisabledFinal = minimapDisabled || !minimapVisible;
  const planeImageFinal = planeImage?.src && (
    <Image
      src={planeImage.src}
      width={`${planeImage.size || 4080}px`}
      height={`${planeImage.size || 4080}px`}
    />
  );

  return (
    <TransformWrapper
      centerOnInit={!initialView}
      limitToBounds={!!planeImage?.src}
      minScale={minScaleFinal}
      maxScale={maxScaleFinal}
      initialScale={initialView?.scale || minScale}
      initialPositionX={initialView?.positionX || 0}
      initialPositionY={initialView?.positionY || 0}
      smooth={false}
      wheel={{ step: minScaleFinal }}
      doubleClick={{ disabled: true }}
      panning={{ velocityDisabled: true }}
      onTransform={(_, state) => saveView(state)}
    >
      <div className="infiniteplane section-border">
        <div className="infiniteplane-inner">
          <div
            className={classes(
              'infiniteplane-minimap',
              minimapDisabledFinal && 'minimap--disabled',
            )}
          >
            <Controls minScale={minScaleFinal} maxScale={maxScaleFinal} />
            {!minimapDisabledFinal && (
              <MiniMap className="minimap" width={135} height={135}>
                {planeImageFinal || children}
              </MiniMap>
            )}
            <div className="infiniteplane-buttons">
              {buttons && <div className="infiniteplane-buttons--top">{buttons}</div>}
              <div className="infiniteplane-buttons--bottom">
                {buttonsBottom}
                {!minimapDisabled && (
                  <Button
                    variant="outlined"
                    color={!minimapVisible && 'bad'}
                    startIcon={minimapVisible ? 'eye' : 'eye-slash'}
                    onClick={() => {
                      setMinimapVisible(!minimapVisible);
                    }}
                  />
                )}
              </div>
            </div>
          </div>
          {background && <Background {...background} />}
          <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }}>
            {planeImageFinal}
            <div>{children}</div>
          </TransformComponent>
        </div>
      </div>
    </TransformWrapper>
  );
}

function Background(props: BackgroundProps) {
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

function Controls(props) {
  const { maxScale } = props;

  const { zoomIn, zoomOut, centerView } = useControls();
  const scale = useTransformComponent(({ state }) => state.scale);

  return (
    <div className="infiniteplane-controls">
      <Button startIcon="minus" variant="outlined" onClick={() => zoomOut(maxScale)} />
      <Button
        fluid
        variant="outlined"
        overflow="hidden"
        textAlign="center"
        onClick={() => centerView()}
      >
        <div
          className="infiniteplane-controls--zoom"
          style={{ width: `${clamp01(scale / maxScale) * 100}%` }}
        />
        Center
      </Button>
      <Button variant="outlined" startIcon="plus" onClick={() => zoomIn(maxScale)} />
    </div>
  );
}

function Item(props: ItemProps) {
  const { x, y, tracked, hidden, className, children } = props;

  const elementRef = useRef<HTMLDivElement>(null);
  const { zoomToElement, instance } = useControls();

  function toLength(value: number | string) {
    return typeof value === 'number' ? `${value}px` : value;
  }

  useEffect(() => {
    if (tracked && !hidden && elementRef.current) {
      const { scale } = instance.state;
      zoomToElement(elementRef.current, scale, 1000, 'linear');
    }
  }, [x, y, tracked, hidden]);

  return (
    <div
      ref={elementRef}
      className={classes(['infiniteplane-item', className])}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        transform: `translate(${toLength(x)}, ${toLength(y)}) scale(var(--map-button-scale, 1))`,
      }}
    >
      <KeepScale>{children}</KeepScale>
    </div>
  );
}

InfinitePlane.Item = Item;
