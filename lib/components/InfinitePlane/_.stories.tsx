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
            buttons={
              <>
                <Button startIcon="plus" /> <Button startIcon="plus" /> <Button startIcon="plus" />
              </>
            }
            buttonsBottom={
              <>
                <Button startIcon="minus" />
                <Button startIcon="minus" />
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
