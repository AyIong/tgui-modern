import { Slider, Knob } from 'tgui-modern/components';
// TODO(tgui-modern): Slider has no inline onChange; if it comes from spread props, its signature changed from (event, value) to (value, event?).
export const A = () => <Slider value={1} minValue={0} maxValue={2} />;
// TODO(tgui-modern): Slider onChange signature changed from (event, value) to (value, event?) - check this handler.
export const B = (p) => <Slider {...p} onChange={p.fn} />;
// TODO(tgui-modern): Knob onChange signature changed from (event, value) to (value, event?) - check this handler.
export const C = () => <Knob value={1} onChange={handle} />;
