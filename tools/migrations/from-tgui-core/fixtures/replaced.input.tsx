import { useState } from 'react';
import {
  Button,
  Dialog,
  Flex,
  ImageButton,
  Modal,
  Popper,
  Stack,
  Tabs,
} from 'tgui-core/components';
import { Flex as Row } from 'tgui-core/components';

const Wrapper = Flex;

export function Replaced() {
  const [open, setOpen] = useState(false);
  const dir = open ? 'row' : 'column';
  return (
    <Flex direction="column" align="center" wrap>
      <Flex.Item grow>a</Flex.Item>
      <Flex direction="row-reverse">
        <Flex.Item basis="10px">b</Flex.Item>
      </Flex>
      <Flex direction="column-reverse" vertical={false} />
      <Flex direction={dir}>c</Flex>
      <Row inlineFlex>
        <Row.Item>d</Row.Item>
      </Row>
      <Stack>
        <Stack.Item>e</Stack.Item>
      </Stack>
      <Dialog title="Sure?" onClose={() => setOpen(false)}>
        <Button>Yes</Button>
        <Dialog.Button onClick={() => setOpen(false)}>No</Dialog.Button>
      </Dialog>
      <Modal onEscape={() => null}>legacy</Modal>
      <Popper isOpen={open} content={<div>hi</div>} placement="top" onClickOutside={() => setOpen(false)} baseZIndex={9}>
        <Button onClick={() => setOpen(true)}>Open</Button>
      </Popper>
      <Tabs scrollable>
        <Tabs.Tab icon="cog" iconSpin selected>
          One
        </Tabs.Tab>
      </Tabs>
      <ImageButton title="x" dmIconState="s" imageSrc="a.png" />
      <Wrapper />
    </Flex>
  );
}
