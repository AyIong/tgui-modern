import { useControls, useTransformComponent } from 'react-zoom-pan-pinch';
import { clamp01 } from 'tgui-modern/common/math';
import { Button } from '../../Button';

export function Controls(props) {
  const { maxScale } = props;

  const { zoomIn, zoomOut, centerView } = useControls();
  const scale = useTransformComponent(({ state }) => state.scale);

  return (
    <div className="infiniteplane-controls">
      <Button startIcon="minus" variant="outlined" onClick={() => zoomOut(maxScale)} />
      <Button
        fluid
        variant="outlined"
        overflow="hidden"
        textAlign="center"
        onClick={() => centerView()}
      >
        <div
          className="infiniteplane-controls--zoom"
          style={{ width: `${clamp01(scale / maxScale) * 100}%` }}
        />
        Center
      </Button>
      <Button variant="outlined" startIcon="plus" onClick={() => zoomIn(maxScale)} />
    </div>
  );
}
