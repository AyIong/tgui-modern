import gridBackground from '@assets/grid_background.svg';
import { Window } from '@stories/window';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from 'storybook-react-rsbuild';
import { Button } from '../Button';
import { InfinitePlane } from '.';

type StoryProps = ComponentProps<typeof InfinitePlane>;
export default {
  component: InfinitePlane,
  title: 'Components/InfinitePlane',
} satisfies Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
  render() {
    return (
      <Window width={475} height={400}>
        <Window.Content>
          <InfinitePlane
            background={{ src: gridBackground }}
            planeImage={{
              src: 'https://raw.githubusercontent.com/SpaceStation220/Primera/refs/heads/master/icons/_nanomaps/MetaStation_nanomap_z1.png',
            }}
            buttons={
              <>
                <Button variant="outlined" startIcon="chevron-up" />
                <Button variant="outlined" disabled startIcon="chevron-down" />
              </>
            }
          >
            <InfinitePlane.Item x={2048} y={2048}>
              <Button startIcon="0" />
            </InfinitePlane.Item>
          </InfinitePlane>
        </Window.Content>
      </Window>
    );
  },
};
