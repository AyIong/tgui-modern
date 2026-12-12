import { Button, ImageButton, LabeledList, Divider } from 'tgui-modern/components';

type Item = { icon: string | null; icon_state: string | null; asset?: string[]; name: string; desc: string };

export function Items({ items, hot }: { items: Item[]; hot: boolean }) {
  // TODO(tgui-modern): LabeledList.Divider `size` was spacing around the line; Divider `size` is line thickness. Re-add spacing if needed.
  // TODO(tgui-modern): Button.Checkbox has no `variant`; color="transparent" is not supported.
  // TODO(tgui-modern): Button: dynamic `color` contains "transparent"; use variant="transparent" instead.
  // TODO(tgui-modern): Button: has color="transparent" and a `variant`; merge by hand.
  // TODO(tgui-modern): ImageButton: dm* props are now `dmIcon={{ icon, icon_state, direction, fallback }}` (both icon and state are required).
  // TODO(tgui-modern): ImageButton: `title` + mixed children; title is now the children, old children go to `description`.
  // TODO(tgui-modern): ImageButton: `title` with dynamic `fluid`; in fluid mode title is now the children and the old children are `description`.
  return (
    <>
      <LabeledList>
        <LabeledList.Item label="a">b</LabeledList.Item>
        <Divider />
        <Divider />
      </LabeledList>
      <Button variant="transparent" startIcon="x" />
      <Button color="good" />
      <Button.Checkbox color="transparent" checked />
      <Button color={hot ? 'transparent' : 'bad'}>dyn</Button>
      <Button color="transparent" variant="outlined" />
      {items.map((item) => (
        <ImageButton
          key={item.name}
          fluid
          dmIcon={item.icon && item.icon_state ? {
            icon: item.icon,
            icon_state: item.icon_state,
            direction: 2,
            fallback: <b>?</b>
          } : undefined}
          description={item.desc}>{item.name}</ImageButton>
      ))}
      <ImageButton
        dmIcon={{
          icon: 'icons/a.dmi',
          icon_state: 'a'
        }} />
      <ImageButton dmIcon="icons/a.dmi" />
      <ImageButton
        asset={{
          src: ['gun32x32', 'rifle'],
          size: 32
        }} />
      <ImageButton
        asset={items[0].asset ? {
          src: items[0].asset,
          size: 48
        } : undefined}
        fluid
        title={hot ? 'Hot' : 'Cold'}>
        <span>one</span> two
      </ImageButton>
      <ImageButton fluid>Only title</ImageButton>
      <ImageButton fluid={hot} title="Dyn" imageSrc="a.png">
        text
      </ImageButton>
      <ImageButton imageSrc="a.png" />
    </>
  );
}

