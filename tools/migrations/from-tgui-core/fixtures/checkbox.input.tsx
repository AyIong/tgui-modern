import { Button, Dropdown, Flex, Tabs } from 'tgui-core/components';

export const A = () => (
  <>
    <Button.Checkbox color="transparent" checked />
    <Button.Checkbox color={sel ? 'good' : 'transparent'} />
    <Button.Confirm confirmColor="bad" content="x" />
    <Flex direction="column"><Flex.Item grow /></Flex>
    <Flex direction={dir} />
    <Dropdown searchInput menuWidth="auto" options={o} />
    <Dropdown menuWidth="20rem" options={o} />
    <Tabs scrollable />
  </>
);
