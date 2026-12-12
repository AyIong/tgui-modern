import { useLocalStorage } from '@uidotdev/usehooks';
import { useState } from 'react';
import { MiniMap, TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { classes } from 'tgui-modern/common/react';
import { debounce } from 'tgui-modern/common/timer';
import { Button } from '../Button';
import { Image } from '../Image';
import { Background } from './Background';
import { Controls } from './Controls';
import { defaultStorageKey, loadView } from './helpers';
import { Item } from './Item';
import type { InfinitePlaneProps, ViewProps } from './types';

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
    onZoomChange,
    onBackgroundMoved,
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
      onTransform={(_, state) => {
        saveView(state);
        onZoomChange?.(state.scale);
        onBackgroundMoved?.(state.positionX, state.positionY);
      }}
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

InfinitePlane.Item = Item;
