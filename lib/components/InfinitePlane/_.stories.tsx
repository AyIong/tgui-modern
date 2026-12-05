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
            background={{
              src: 'https://www.svgrepo.com/show/353085/dot-single.svg',
            }}
            planeImage={{
              src: 'https://raw.githubusercontent.com/SpaceStation220/Primera/refs/heads/master/icons/_nanomaps/MetaStation_nanomap_z1.png',
            }}
            buttons={
              <>
                <Button startIcon="chevron-up" />
                <Button startIcon="chevron-down" />
              </>
            }
            buttonsBottom={
              <>
                <Button startIcon="chevron-up" />
                <Button startIcon="chevron-down" />
              </>
            }
          >
            Some content
          </InfinitePlane>
        </Window.Content>
      </Window>
    );
  },
};
