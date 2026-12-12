import type { CssColors } from 'tgui-modern/common/constants';

export type BackgroundProps = {
  /** URL of an infinitely tiled background that follows pan and zoom */
  src: string;
  /** Background tile size in px at scale 1 */
  tileSize?: number;
  /** Background color. Best looking if SVG used. */
  color?: CssColors;
};
