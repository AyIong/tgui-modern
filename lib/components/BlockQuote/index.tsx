import { colorClassName } from 'tgui-modern/common/color';
import { classes } from 'tgui-modern/common/react';
import { Box } from '../Box';
import type { BoxProps } from '../Box/types';

/**
 * ## BlockQuote
 *
 * Just a block quote, just like this example in markdown:
 * > Here's an example of a block quote.
 */
export function BlockQuote(props: BoxProps) {
  const { className, color, ...rest } = props;

  return (
    <Box
      as="blockquote"
      className={classes('blockquote', className, colorClassName(color || 'label'))}
      {...rest}
    />
  );
}
