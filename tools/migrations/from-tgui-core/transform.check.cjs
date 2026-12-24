'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const jscodeshift = require('jscodeshift');

const transform = require('./transform.cjs');

function run(source, options = {}) {
	const api = { jscodeshift, j: jscodeshift, stats: () => {}, report: () => {} };
	return transform({ path: 'file.tsx', source }, api, options);
}

const imp = (names) => `import { ${names} } from 'tgui-core/components';\n`;

test('files without tgui-core are skipped', () => {
	assert.equal(run("import { Button } from 'other';\n"), undefined);
});

test('imports are renamed and the result is stable', () => {
	const out = run(`${imp('Button')}export const a = <Button content="x" icon="y" />;\n`);
	assert.ok(out.includes("from 'tgui-modern/components'"));
	assert.ok(out.includes('startIcon="y"'));
	assert.equal(run(out), undefined);
});

test('Flex -> Stack keeps direction', () => {
	const out = run(
		`${imp('Flex')}export const a = <Flex direction="column"><Flex.Item grow /></Flex>;\n`,
	);
	assert.ok(out.includes('<Stack direction="column"><Stack.Item grow /></Stack>'));
	assert.ok(!out.includes('TODO'));
});

test('Button color="transparent"', () => {
	const out = run(
		`${imp('Button')}export const a = <><Button color="transparent" /><Button color={s ? 'good' : 'transparent'} /><Button.Checkbox color="transparent" /><Button.Checkbox color={s ? 'good' : 'transparent'} /></>;\n`,
	);
	assert.ok(out.includes('<Button variant="transparent" />'));
	assert.ok(out.includes(`<Button color={s && 'good'} variant="transparent" />`));
	assert.ok(out.includes('<Button.Checkbox />'));
	assert.ok(out.includes(`<Button.Checkbox color={s && 'good'} />`));
});

test('removed props are dropped without TODO', () => {
	const out = run(
		`${imp('Button, Dropdown, Section, Tabs, Knob')}export const a = <><Button compact ellipsis verticalAlignContent="top" /><Button.Confirm confirmColor="bad" /><Dropdown autoScroll noChevron over searchInput menuWidth="auto" /><Section scrollableHorizontal /><Tabs scrollable /><Knob animated stepPixelSize={4} onChange={(e, v) => v} /></>;\n`,
	);
	assert.ok(!out.includes('TODO'));
	for (const prop of [
		'compact',
		'ellipsis',
		'confirmColor',
		'autoScroll',
		'searchInput',
		'menuWidth',
		'scrollable',
		'animated',
		'stepPixelSize',
	]) {
		assert.ok(!out.includes(prop), prop);
	}
});

test('Dropdown fluid, Collapsible icons', () => {
	const out = run(
		`${imp('Dropdown, Collapsible, Slider')}export const a = <><Dropdown fluid /><Dropdown fluid={w} /><Collapsible icon="a" /><Collapsible sideIcon="b" /><Slider /></>;\n`,
	);
	assert.ok(out.includes('<Dropdown width="100%" />'));
	assert.ok(out.includes(`width={w && '100%'}`));
	assert.ok(out.includes('<Collapsible endIcon="a" />'));
	assert.ok(out.includes('<Collapsible endIcon="b" />'));
});

test('Dialog.Button, MenuBar items', () => {
	const out = run(
		`${imp('Dialog, MenuBar')}export const a = <><Dialog><Dialog.Button /></Dialog><MenuBar.Dropdown entry="e"><MenuBar.Dropdown.MenuItem /><MenuBar.Dropdown.MenuItemToggle /></MenuBar.Dropdown></>;\n`,
	);
	assert.ok(out.includes('<Modal.Inline><Button /></Modal.Inline>'));
	assert.ok(out.includes('import { Modal, MenuBar, Button }'));
	assert.ok(out.includes('<MenuBar.Dropdown>'));
	assert.equal(out.match(/<MenuBar\.Item \/>/g).length, 2);
});

test('Slider without onChange does not fail', () => {
	const out = run(`${imp('Slider')}export const a = <Slider value={1} />;\n`);
	assert.ok(out.includes('TODO(tgui-modern): Slider has no inline onChange'));
});

test('--todo=false inserts no TODO comments', () => {
	const out = run(`${imp('Slider')}export const a = <Slider value={1} />;\n`, { todo: 'false' });
	assert.ok(!out.includes('TODO(tgui-modern)'));
});

test('--componentSources handles local barrels', () => {
	const source =
		'import { Button } from \'../components\';\nexport const a = <Button icon="x" />;\n';
	assert.equal(run(source), undefined);
	const out = run(source, { componentSources: '^\\.\\./components$' });
	assert.ok(out.includes('startIcon="x"'));
});

test('Popper -> Popup', () => {
	const out = run(
		`${imp('Popper')}export const a = <><Popper isOpen={o} placement="bottom-start" baseZIndex={5} onClickOutside={close} content="x"><b /></Popper><Popper isOpen placement="top" onClickOutside={() => set(open)} content="x" /><Popper isOpen placement={p} content="x" /></>;\n`,
	);
	assert.ok(out.includes('Popup'));
	assert.ok(!out.includes('<Popper'));
	assert.ok(!out.includes('baseZIndex'));
	assert.ok(out.includes('isOpen={o}'));
	assert.ok(out.includes('position="bottom" align="start"'));
	assert.ok(out.includes('onOpenChange={open => !open && close()}'));
	assert.ok(out.includes('position="top"'));
	assert.ok(out.includes('onOpenChange={nextOpen => !nextOpen && (() => set(open))()}'));
	assert.equal((out.match(/TODO\(tgui-modern\)/g) || []).length, 1);
	assert.equal(run(out), undefined);
});

test('Floating -> Popup', () => {
	const source = [
		"import { Section } from 'tgui-core/components';",
		"import { Button, Floating } from 'tgui-modern/components';",
		'export const a = (',
		'	<Floating',
		'		handleOpen={o}',
		'		hoverOpen',
		'		placement="top-end"',
		'		contentClasses="x"',
		'		contentStyles={{ a: 1 }}',
		'		contentAutoWidth',
		'		contentOffset={4}',
		'		animationDuration={0}',
		'		hoverDelay={1}',
		'		closeAfterInteract',
		'		onMounted={f}',
		'		onOpenChange={g}',
		'		content="c"',
		'	>',
		'		<Button />',
		'	</Floating>',
		');',
		'',
	].join('\n');
	const out = run(source);
	assert.ok(out.includes("import { Button, Popup } from 'tgui-modern/components'"));
	assert.ok(out.includes('<Popup'));
	assert.ok(out.includes('isOpen={o}'));
	assert.ok(out.includes('openOnHover'));
	assert.ok(out.includes('position="top"') && out.includes('align="end"'));
	assert.ok(out.includes('className="x"'));
	assert.ok(out.includes('style={{ a: 1 }}'));
	assert.ok(out.includes('autoWidth'));
	assert.ok(out.includes('onOpenChange={g}'));
	for (const gone of [
		'contentOffset',
		'animationDuration',
		'hoverDelay',
		'closeAfterInteract',
		'onMounted',
	]) {
		assert.ok(!out.includes(gone), gone);
	}
	assert.ok(!out.includes('TODO'));
	assert.equal(run(out), undefined);
});

test('Modal / Dialog -> Modal.Inline', () => {
	const out = run(
		`${imp('Button, Dialog, Modal')}export const a = <>{open && <Modal onEscape={close}>Content</Modal>}<Dialog title="T" width="1px" onClose={close}>Body</Dialog></>;\n`,
	);
	assert.ok(out.includes('{open && <Modal.Inline onEscape={close}>Content</Modal.Inline>}'));
	assert.ok(out.includes('<Modal.Inline title="T" width="1px">Body</Modal.Inline>'));
	assert.ok(out.includes("import { Button, Modal } from 'tgui-modern/components'"));
	assert.equal((out.match(/TODO\(tgui-modern\)/g) || []).length, 1);
	assert.equal(run(out), undefined);
});

test('already migrated Modal is left alone', () => {
	const out = run(
		`${imp('Button')}import { Modal } from 'tgui-modern/components';\nexport const a = <Modal trigger={<Button />}>x</Modal>;\n`,
	);
	assert.ok(out.includes('<Modal trigger={<Button />}>x</Modal>'));
});

test('MenuBar item displayText, Dialog onClose, NumberInput width, Tooltip position, color default', () => {
	const out = run(
		[
			imp('Button, Dialog, MenuBar, NumberInput, Tooltip'),
			'export const a = (',
			'	<>',
			'		<MenuBar.Dropdown.MenuItem displayText="Open" onClick={f} />',
			'		<MenuBar.Dropdown.MenuItemToggle displayText={label} />',
			'		<Dialog title="T" onClose={close}>x</Dialog>',
			'		<NumberInput width="100%" value={1} />',
			'		<NumberInput width="5" value={1} />',
			'		<Tooltip content="c" position="bottom-start"><b /></Tooltip>',
			'		<Tooltip content="c" position={p}><b /></Tooltip>',
			'		<Button tooltip="t" tooltipPosition="top-end" color="default" />',
			"		<Button color={x ? 'default' : 'good'} />",
			'	</>',
			');',
			'',
		].join('\n'),
	);
	assert.ok(out.includes('<MenuBar.Item onClick={f}>Open</MenuBar.Item>'));
	assert.ok(out.includes('<MenuBar.Item>{label}</MenuBar.Item>'));
	assert.ok(!/onClose=/.test(out));
	assert.ok(out.includes('<NumberInput value={1} fluid />') || /<NumberInput[^>]*fluid/.test(out));
	assert.ok(out.includes('width="5"'));
	assert.ok(out.includes('position="bottom"') && out.includes('align="start"'));
	assert.ok(out.includes('tooltipPosition="top"') && out.includes('tooltipAlign="end"'));
	assert.ok(!out.includes('top-end'));
	assert.ok(out.includes('color="primary"'));
	assert.ok(out.includes("color={x ? 'primary' : 'good'}"));
	assert.ok(
		!out.includes('displayText') && !out.includes("'default'") && !out.includes('"default"'),
	);
	const todos = out.match(/TODO\(tgui-modern\): .*/g) || [];
	assert.ok(todos.some((todo) => todo.includes('`onClose` prop was removed')));
	assert.ok(todos.some((todo) => todo.includes('position')));
	assert.equal(run(out), undefined);
});

test('Popper / Floating: children -> trigger, content -> children', () => {
	const out = run(
		[
			imp('Button, Popper'),
			"import { Floating } from 'tgui-modern/components';",
			'export const a = (',
			'	<>',
			'		<Popper isOpen content={<b>hi</b>}><Button>Open</Button></Popper>',
			'		<Popper isOpen content="Text"><Button /><i>two</i></Popper>',
			'		<Popper isOpen content={render()}>{anchor}</Popper>',
			'		<Floating content="Floating text"><Button /></Floating>',
			'	</>',
			');',
			'',
		].join('\n'),
	);
	assert.ok(out.includes('trigger={<Button>Open</Button>}'));
	assert.ok(out.includes('<b>hi</b></Popup>'));
	assert.ok(out.includes('trigger={<><Button /><i>two</i></>}'));
	assert.ok(out.includes('>Text</Popup>'));
	assert.ok(out.includes('trigger={anchor}') && out.includes('>{render()}</Popup>'));
	assert.ok(out.includes('trigger={<Button />}') && out.includes('>Floating text</Popup>'));
	assert.ok(!/content=/.test(out));
	assert.equal(run(out), undefined);
});
