import { Slider, Knob } from 'tgui-core/components';
export const A = () => <Slider value={1} minValue={0} maxValue={2} />;
export const B = (p) => <Slider {...p} onChange={p.fn} />;
export const C = () => <Knob value={1} onChange={handle} />;
