import { classes } from 'tgui-core/react';
import { CssColor } from 'tgui-core/constants';
import { Box, Button, Icon, Image, Section, Stack } from 'tgui-core/components';

type Props = { color: CssColor };

export function Demo(props: Props) {
  const { busy, hot } = props as any;
  return (
    <Section title="Demo" container_id="demo">
      <Stack>
        <Stack.Item>
          <Button icon="plus" onClick={() => null}>
            Add
          </Button>
          <Button icon="spinner" iconSpin color="good" content="Wait" />
          <Button
            icon="arrow-right"
            iconPosition="right"
            iconColor="red"
            iconRotation={90}
            iconSpin={busy}
          >
            Next
          </Button>
          <Button.Confirm icon="trash" confirmContent="Sure?" confirmColor="bad">
            Delete
          </Button.Confirm>
        </Stack.Item>
        <Stack.Item>
          <Icon name="sync" spin />
          <Icon name="sync" spin={busy} />
          <Icon name="sync" spin={false} />
          <Image src="a.png" fixBlur={false} />
          <Image src="b.png" fixBlur />
          <Image src="c.png" fixBlur={hot} />
        </Stack.Item>
      </Stack>
    </Section>
  );
}

export const x = classes(['a']);
