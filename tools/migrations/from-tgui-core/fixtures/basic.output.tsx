import { classes } from 'tgui-modern/react';
import { CssColors } from 'tgui-modern/constants';
import { Box, Button, Icon, Image, Section, Stack } from 'tgui-modern/components';

type Props = { color: CssColors };

export function Demo(props: Props) {
  const { busy, hot } = props as any;
  // TODO(tgui-modern): Button.Confirm now confirms by holding the button (confirmDelay) instead of clicking twice - check UX.
  // TODO(tgui-modern): Button.Confirm `confirmColor` was removed.
  return (
    <Section title="Demo" containerId="demo">
      <Stack>
        <Stack.Item>
          <Button startIcon="plus" onClick={() => null}>
            Add
          </Button>
          <Button
            startIcon={{
              name: 'spinner',
              animation: 'spin'
            }}
            color="good">Wait</Button>
          <Button
            endIcon={{
              name: 'arrow-right',
              color: 'red',
              rotation: 90,
              animation: busy ? 'spin' : undefined
            }}>
            Next
          </Button>
          <Button.Confirm startIcon="trash" confirmedContent="Sure?" confirmColor="bad">
            Delete
          </Button.Confirm>
        </Stack.Item>
        <Stack.Item>
          <Icon name="sync" animation="spin" />
          <Icon name="sync" animation={busy ? 'spin' : undefined} />
          <Icon name="sync" />
          <Image src="a.png" allowBlur />
          <Image src="b.png" />
          <Image src="c.png" allowBlur={!hot} />
        </Stack.Item>
      </Stack>
    </Section>
  );
}

export const x = classes(['a']);

