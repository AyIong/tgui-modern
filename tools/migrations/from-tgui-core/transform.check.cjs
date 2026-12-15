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
		`${imp('Button, Dropdown, Section, Tabs, Knob')}export const a = <><Button compact ellipsis verticalAlignContent="top" /><Button.Confirm confirmColor="bad" /><Dropdown autoScroll noChevron over searchInput menuWidth="auto" /><Section scrollableHorizontal /><Tabs scrollable /><Knob animated onChange={(e, v) => v} /></>;\n`,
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
	]) {
		assert.ok(!out.includes(prop), prop);
	}
});

test('Dropdown fluid, Collapsible icons, stepPixelSize', () => {
	const out = run(
		`${imp('Dropdown, Collapsible, Slider')}export const a = <><Dropdown fluid /><Dropdown fluid={w} /><Collapsible icon="a" /><Collapsible sideIcon="b" /><Slider stepPixelSize={2} /></>;\n`,
	);
	assert.ok(out.includes('<Dropdown width="100%" />'));
	assert.ok(out.includes(`width={w && '100%'}`));
	assert.ok(out.includes('<Collapsible endIcon="a" />'));
	assert.ok(out.includes('<Collapsible endIcon="b" />'));
	assert.ok(out.includes('sensitivity={2}'));
	assert.ok(out.includes('TODO(tgui-modern): Slider `stepPixelSize`'));
});

test('Dialog.Button, MenuBar items', () => {
	const out = run(
		`${imp('Dialog, MenuBar')}export const a = <><Dialog><Dialog.Button /></Dialog><MenuBar.Dropdown entry="e"><MenuBar.Dropdown.MenuItem /><MenuBar.Dropdown.MenuItemToggle /></MenuBar.Dropdown></>;\n`,
	);
	assert.ok(out.includes('<Modal><Button /></Modal>'));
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
