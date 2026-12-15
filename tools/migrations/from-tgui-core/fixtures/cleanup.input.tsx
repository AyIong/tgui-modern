import { Button, Collapsible, Dialog, Dropdown, Knob, MenuBar, Section, Slider, NumberInput } from 'tgui-core/components';
export const A = () => (
  <>
    <Button compact ellipsis verticalAlignContent="top" color={cat === sel ? 'good' : 'transparent'} />
    <Button color={a || b ? 'transparent' : 'bad'} />
    <Button color={foo || 'transparent'} />
    <Dropdown fluid autoScroll noChevron over options={o} />
    <Dropdown fluid={wide} options={o} />
    <Knob animated stepPixelSize={4} value={1} onChange={(e, v) => v} />
    <Slider animated stepPixelSize={2} value={1} />
    <NumberInput animated stepPixelSize={2} value={1} />
    <Section scrollableHorizontal />
    <Collapsible icon="x" title="t" />
    <Collapsible sideIcon="y" title="t" />
    <Dialog title="x" onClose={c}><Dialog.Button onClick={c}>ok</Dialog.Button></Dialog>
    <MenuBar.Dropdown entry="a" display="A">
      <MenuBar.Dropdown.MenuItem entry="x" />
      <MenuBar.Dropdown.MenuItemToggle checked />
    </MenuBar.Dropdown>
    <Button.Confirm content="x" />
  </>
);
