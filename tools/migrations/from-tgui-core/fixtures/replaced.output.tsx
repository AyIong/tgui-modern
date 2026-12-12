import { useState } from 'react';
import { Button, ImageButton, Modal, Floating, Stack, Tabs } from 'tgui-modern/components';
import { Stack as Row } from 'tgui-modern/components';

const Wrapper = Stack;

export function Replaced() {
  const [open, setOpen] = useState(false);
  const dir = open ? 'row' : 'column';
  // TODO(tgui-modern): Flex `direction` is dynamic; Stack prefers the `vertical` / `reverse` props.
  // TODO(tgui-modern): Dialog.Button has no equivalent in Modal; use <Button>.
  // TODO(tgui-modern): Modal API changed: now <Modal isOpen title onClose>; `onEscape` and Box props were removed.
  // TODO(tgui-modern): Popper -> Floating: `onClickOutside` -> `onOpenChange={(open) => !open && ...}`; check behaviour.
  // TODO(tgui-modern): Popper -> Floating: `baseZIndex` was removed.
  // TODO(tgui-modern): Tabs `scrollable` was removed (tabs scroll by default; see `wrap`).
  // TODO(tgui-modern): ImageButton: dm* props are now `dmIcon={{ icon, icon_state, direction, fallback }}` (both icon and state are required).
  return (
    <Stack vertical align="center" wrap>
      <Stack.Item grow>a</Stack.Item>
      <Stack reverse>
        <Stack.Item basis="10px">b</Stack.Item>
      </Stack>
      <Stack reverse vertical={false} />
      <Stack direction={dir}>c</Stack>
      <Row inlineFlex>
        <Row.Item>d</Row.Item>
      </Row>
      <Stack>
        <Stack.Item>e</Stack.Item>
      </Stack>
      <Modal isOpen title="Sure?" onClose={() => setOpen(false)}>
        <Button>Yes</Button>
        <Modal.Button onClick={() => setOpen(false)}>No</Modal.Button>
      </Modal>
      <Modal onEscape={() => null}>legacy</Modal>
      <Floating handleOpen={open} content={<div>hi</div>} placement="top" onClickOutside={() => setOpen(false)} baseZIndex={9}>
        <Button onClick={() => setOpen(true)}>Open</Button>
      </Floating>
      <Tabs scrollable>
        <Tabs.Tab
          icon={{
            name: 'cog',
            animation: 'spin'
          }}
          selected>
          One
        </Tabs.Tab>
      </Tabs>
      <ImageButton dmIconState="s" imageSrc="a.png" />
      <Wrapper />
    </Stack>
  );
}

