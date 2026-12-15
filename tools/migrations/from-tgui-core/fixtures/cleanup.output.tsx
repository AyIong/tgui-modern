import { Button, Collapsible, Modal, Dropdown, Knob, MenuBar, Section, Slider, NumberInput } from 'tgui-modern/components';
// TODO(tgui-modern): Button: dynamic `color` contains "transparent"; use variant="transparent" instead.
// TODO(tgui-modern): Knob `stepPixelSize` -> `sensitivity`: different semantics (px per step vs. multiplier), adjust the value.
// TODO(tgui-modern): Slider `stepPixelSize` -> `sensitivity`: different semantics (px per step vs. multiplier), adjust the value.
// TODO(tgui-modern): Slider has no inline onChange; if it comes from spread props, its signature changed from (event, value) to (value, event?).
// TODO(tgui-modern): NumberInput `stepPixelSize` -> `sensitivity`: different semantics (px per step vs. multiplier), adjust the value.
export const A = () => (
  <>
    <Button color={cat === sel && 'good'} variant="transparent" />
    <Button color={!(a || b) && 'bad'} variant="transparent" />
    <Button color={foo || 'transparent'} />
    <Dropdown width="100%" options={o} />
    <Dropdown width={wide && '100%'} options={o} />
    <Knob sensitivity={4} value={1} onChange={(v, e) => v} />
    <Slider sensitivity={2} value={1} />
    <NumberInput sensitivity={2} value={1} />
    <Section />
    <Collapsible endIcon="x" title="t" />
    <Collapsible endIcon="y" title="t" />
    <Modal title="x" onClose={c}><Button onClick={c}>ok</Button></Modal>
    <MenuBar.Dropdown display="A">
      <MenuBar.Item entry="x" />
      <MenuBar.Item checked />
    </MenuBar.Dropdown>
    <Button.Confirm>x</Button.Confirm>
  </>
);
