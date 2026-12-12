import { Button, ImageButton, LabeledList } from 'tgui-core/components';

type Item = { icon: string | null; icon_state: string | null; asset?: string[]; name: string; desc: string };

export function Items({ items, hot }: { items: Item[]; hot: boolean }) {
  return (
    <>
      <LabeledList>
        <LabeledList.Item label="a">b</LabeledList.Item>
        <LabeledList.Divider />
        <LabeledList.Divider size={2} />
      </LabeledList>
      <Button color="transparent" icon="x" />
      <Button color="good" />
      <Button.Checkbox color="transparent" checked />
      <Button color={hot ? 'transparent' : 'bad'}>dyn</Button>
      <Button color="transparent" variant="outlined" />
      {items.map((item) => (
        <ImageButton
          key={item.name}
          fluid
          dmIcon={item.icon}
          dmIconState={item.icon_state}
          dmDirection={2}
          dmFallback={<b>?</b>}
          title={item.name}
        >
          {item.desc}
        </ImageButton>
      ))}
      <ImageButton dmIcon="icons/a.dmi" dmIconState="a" />
      <ImageButton dmIcon="icons/a.dmi" />
      <ImageButton asset={['gun32x32', 'rifle']} assetSize={32} title="Rifle" />
      <ImageButton asset={items[0].asset} assetSize={48} fluid title={hot ? 'Hot' : 'Cold'}>
        <span>one</span> two
      </ImageButton>
      <ImageButton fluid title="Only title" />
      <ImageButton fluid={hot} title="Dyn" imageSrc="a.png">
        text
      </ImageButton>
      <ImageButton assetSize={16} imageSrc="a.png" />
    </>
  );
}
