import { useState } from 'react';
import { COMPONENT_COLORS, type CssColor } from 'tgui-core/constants';
import { useFuzzySearch } from 'tgui-core/fuzzysearch';
import {
  Button as Btn,
  Chart,
  Collapsible,
  Dropdown,
  Flex,
  InfinitePlane,
  Knob,
  LabeledList,
  Modal,
  Slider,
  Tabs,
} from 'tgui-core/components';

export * from 'tgui-core/components';
export { Box } from 'tgui-core/components';

jest.mock('tgui-core/format', () => ({}));
const math = require('tgui-core/math');

// A local component named Button must be left alone.
function Button(props: { icon?: string; spin?: boolean }) {
  return <button {...props} />;
}

function handleSlide(): void {}

export function Edge() {
  const [v, setV] = useState(0);
  return (
    <>
      <Button icon="x" />
      <Btn icon="check" iconPosition="right" fluid>
        Go
      </Btn>
      <Btn icon={v ? 'a' : 'b'} compact ellipsis>
        Dyn
      </Btn>
      <Btn icon="plus" content="Has both">
        child
      </Btn>
      <Dropdown
        options={['a']}
        selected="a"
        icon="cog"
        iconSpin
        iconRotation={45}
        fluid
        onSelected={() => null}
      />
      <Knob value={v} minValue={0} maxValue={10} animated stepPixelSize={10} onChange={(_, n) => setV(n)} />
      <Slider value={v} minValue={0} maxValue={5} onChange={(e, value) => setV(value)} />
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
      <Flex direction="column">
        <Flex.Item grow>a</Flex.Item>
      </Flex>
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
export type C = CssColor;
export { math };
