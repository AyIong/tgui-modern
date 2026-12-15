import { Button, Dropdown, Stack, Tabs } from 'tgui-modern/components';

// TODO(tgui-modern): Dropdown `menuWidth` is number-only now (was string | number).
export const A = () => (
  <>
    <Button.Checkbox checked />
    <Button.Checkbox color={sel && 'good'} />
    <Button.Confirm>x</Button.Confirm>
    <Stack direction="column"><Stack.Item grow /></Stack>
    <Stack direction={dir} />
    <Dropdown options={o} />
    <Dropdown menuWidth="20rem" options={o} />
    <Tabs />
  </>
);
