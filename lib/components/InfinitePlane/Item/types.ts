import type { ReactNode } from 'react';

export type ItemProps = {
  children: ReactNode;
  /** Hotizontal position in px or any CSS length */
  x: number | string;
  /** Vertical position in px or any CSS length */
  y: number | string;
} & Partial<{
  className: string;
  /** Keeps the view centered on this item */
  tracked: boolean;
  /** Hides item via CSS */
  hidden: boolean;
}>;
