import type { ReactNode } from 'react';
import type { CssColors } from 'tgui-modern/common/constants';

export type ViewProps = { scale: number; positionX: number; positionY: number };

export type BackgroundProps = {
  /** URL of an infinitely tiled background that follows pan and zoom */
  src: string;
  /** Background tile size in px at scale 1 */
  tileSize?: number;
  /** Background color. Best looking if SVG used. */
  color?: CssColors;
};

export type InfinitePlaneProps = {
  /** Plane content. Use InfinitePlane.Item for positioned objects */
  children: ReactNode;
} & Partial<{
  minScale: number;
  maxScale: number;
  /** Infinite background image. Like tiles */
  background: BackgroundProps;
  /** Finite image lying on the plane. Also feeds the minimap */
  planeImage: {
    /** Link to the image */
    src: string;
    /** Plane image size in px */
    size?: number;
  };
  /** Must be unique per interface, otherwise views are shared */
  storageKey: string;
  /** Control how minimap looks, or not. */
  minimap: {
    /** Disables minimap */
    disabled?: boolean;
    /** Where minimap should be. Default: 'top-left' */
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  };
  /** Controls at the top of the side panel */
  buttons: ReactNode;
  /** Controls at the bottom of the side panel */
  buttonsBottom: ReactNode;
}>;

export type ControlsProps = {
  minScale: number;
  maxScale: number;
};

export type ItemProps = {
  /** Hotizontal position in px or any CSS length */
  x: number | string;
  /** Vertical position in px or any CSS length */
  y: number | string;
  children: ReactNode;
} & Partial<{
  className: string;
  /** Keeps the view centered on this item */
  tracked: boolean;
  /** Hides item via CSS */
  hidden: boolean;
}>;
