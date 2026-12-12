import type { ReactNode } from 'react';
import type { BackgroundProps } from './Background/types';

export type ViewProps = { scale: number; positionX: number; positionY: number };

export type InfinitePlaneProps = Partial<{
  minScale: number;
  maxScale: number;
  /** Plane content. Use InfinitePlane.Item for positioned objects */
  children: ReactNode;
  className: string;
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
  /** Disables minimap */
  minimapDisabled: boolean;
  /** Controls at the top of the side panel */
  buttons: ReactNode;
  /** Controls at the bottom of the side panel */
  buttonsBottom: ReactNode;
  /** A callback function that is called when the zoom value changes. */
  onZoomChange: (newZoomValue: number) => void;
  /** A callback function that is called when the background image is moved. */
  onBackgroundMoved: (newX: number, newY: number) => void;
}>;
