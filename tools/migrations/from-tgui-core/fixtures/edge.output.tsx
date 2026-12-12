import { useState } from 'react';
// TODO(tgui-modern): COMPONENT_COLORS was removed from constants.
import { COMPONENT_COLORS, type CssColors } from 'tgui-modern/constants';
import { useFuzzySearch } from 'tgui-modern/hooks';
import {
  Button as Btn,
  Chart,
  Collapsible,
  Dropdown,
  Stack,
  InfinitePlane,
  Knob,
  LabeledList,
  Modal,
  Slider,
  Tabs,
} from 'tgui-modern/components';

export * from 'tgui-modern/components';
export { Box } from 'tgui-modern/components';

jest.mock('tgui-modern/format', () => ({}));
const math = require('tgui-modern/math');

// A local component named Button must be left alone.
function Button(props: { icon?: string; spin?: boolean }) {
  return <button {...props} />;
}

function handleSlide(): void {}

export function Edge() {
  const [v, setV] = useState(0);
  // TODO(tgui-modern): Button `compact` was removed.
  // TODO(tgui-modern): Button `ellipsis` was removed.
  // TODO(tgui-modern): Button: `content` was removed, but the element already has children.
  // TODO(tgui-modern): Dropdown `fluid` was removed (try width="100%").
  // TODO(tgui-modern): Knob `animated` was removed.
  // TODO(tgui-modern): Knob `stepPixelSize` -> `sensitivity` has different semantics (px per step vs. multiplier).
  // TODO(tgui-modern): Slider onChange signature changed from (event, value) to (value, event?) - check this handler.
  // TODO(tgui-modern): Dropdown `menuWidth` is number-only now (was string | number).
  // TODO(tgui-modern): Collapsible `icon` -> probably `startIcon` (IconProps | name); check how the icon is positioned.
  // TODO(tgui-modern): Collapsible `sideIcon` was removed; maybe `endIcon` - semantics differ, check visually.
  // TODO(tgui-modern): Chart.Line `strokeColor` -> `color` (CssColors, not an arbitrary string).
  // TODO(tgui-modern): Chart.Line `fillColor` was removed.
  // TODO(tgui-modern): LabeledList.Divider was removed.
  // TODO(tgui-modern): Modal API changed: now <Modal isOpen title onClose>; `onEscape` and Box props were removed.
  // TODO(tgui-modern): InfinitePlane API changed completely (minScale/maxScale/background/planeImage/storageKey/buttons...); migrate by hand.
  return (
    <>
      <Button icon="x" />
      <Btn endIcon="check" fluid>
        Go
      </Btn>
      <Btn startIcon={v ? 'a' : 'b'} compact ellipsis>
        Dyn
      </Btn>
      <Btn startIcon="plus" content="Has both">
        child
      </Btn>
      <Dropdown
        options={['a']}
        selected="a"
        icon={{
          name: 'cog',
          rotation: 45,
          animation: 'spin'
        }}
        fluid
        onSelected={() => null} />
      <Knob value={v} minValue={0} maxValue={10} animated stepPixelSize={10} onChange={n => setV(n)} />
      <Slider value={v} minValue={0} maxValue={5} onChange={(value, e) => setV(value)} />
      <Slider value={v} minValue={0} maxValue={5} onChange={handleSlide} />
      <Dropdown options={[]} selected="" menuWidth="15rem" onSelected={() => null} />
      <Collapsible title="t" icon="chevron-down" sideIcon="cog">
        x
      </Collapsible>
      <Chart.Line data={[[0, 0]]} strokeColor="red" fillColor="blue" />
      <LabeledList>
        <LabeledList.Item label="a">b</LabeledList.Item>
        <LabeledList.Divider />
      </LabeledList>
      <Stack vertical>
        <Stack.Item grow>a</Stack.Item>
      </Stack>
      <Tabs>
        <Tabs.Tab>1</Tabs.Tab>
      </Tabs>
      <Modal onEscape={() => null}>m</Modal>
      <InfinitePlane />
    </>
  );
}

export const sorted = useFuzzySearch;
export const colors = COMPONENT_COLORS;
export type C = CssColors;
export { math };

