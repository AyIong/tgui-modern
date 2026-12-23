'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { migrateStyles } = require('./styles.cjs');
const rules = require('./style-rules.cjs');

const run = (source, options = {}) => migrateStyles(source, { filePath: 'a.scss', ...options });

test('classes, nesting and modifiers', () => {
	const { code } = run(
		'.Button { &__content { x: 1; } &--fluid { y: 1; } &--color--good { z: 1; } }\n.Section__title, .Stack__item { a: b; }\n.Button.Button--circular:not(.Button--disabled) { c: d; }\n',
	);
	assert.equal(
		code,
		'.button { &-content { x: 1; } &.fluid { y: 1; } &.pal-good { z: 1; } }\n.section-title, .stack-item { a: b; }\n.button.circular:not(.disabled) { c: d; }\n',
	);
});

test('Section__titleText and removed NumberInput__input', () => {
	const { code } = run(
		'.Section { &__titleText { a: b; } }\n.NumberInput__input, .NumberInput { c: d; }\n.NumberInput__input { e: f; &:hover { g: h; } }\n',
	);
	assert.equal(code, '.section { &-title .left-side { a: b; } }\n.numberinput { c: d; }\n');
});

test('variables', () => {
	const { code } = run(
		'a { color: var(--color-text); b: var(--color-border-primary); c: var(--color-scrollbar-thumb); d: var(--color-scrollbar-base); e: var(--font-size); f: var(--color-white); }\n',
	);
	assert.equal(
		code,
		'a { color: var(--text-color); b: var(--border-color-primary); c: var(--scrollbar-thumb); d: var(--scrollbar-track); e: var(--font-size); f: white; }\n',
	);
});

test('one summary TODO at the top of the file', () => {
	const source =
		'.Button--compact { x: var(--primary-hue); }\n.Foo { y: var(--dropdown-menu-background); z: var(--tab-color); }\n';
	const { code } = run(source);
	const lines = code.split('\n');
	assert.match(lines[0], /^\/\/ TODO\(tgui-modern\): check by hand: .*\.Button--compact/);
	assert.match(lines[0], /--primary-hue/);
	assert.match(lines[0], /--dropdown-menu-background, --tab-color/);
	assert.equal(code.match(/TODO\(tgui-modern\)/g).length, 1);
	assert.equal(lines.slice(1).join('\n'), source);
	assert.equal(run(code).code, code);
});

test('todo=false adds no comments', () => {
	const { code } = run('.Button--compact { padding: 0; }\n', { todo: false });
	assert.ok(!code.includes('TODO(tgui-modern)'));
});

test('plain css gets a block comment', () => {
	const { code } = run('.Button--compact { padding: 0; }\n', { filePath: 'a.css' });
	assert.match(code, /^\/\* TODO\(tgui-modern\)/);
});

test('@use paths', () => {
	const { code } = run(
		[
			"@use '~tgui-core/styles';",
			"@use 'tgui-core/styles/functions' as fn;",
			"@use 'tgui-core/styles/vars-components';",
			"@use '~tgui-core/styles/all-atomic.scss';",
			"@use 'tgui-core/styles/all-themes.scss';",
			"@use '../base.scss';",
			"@use 'tgui-core/styles/colors' as c;",
			"@use '../reset';",
			'.a { p: base.rem(2px) c.fg(red) c.$x; }',
			'',
		].join('\n'),
	);
	assert.equal(
		code,
		[
			"@use '~tgui-modern/styles';",
			"@use '~tgui-modern/styles/components';",
			"@use 'tgui-modern/styles/functions' as fn;",
			"@use '~tgui-modern/styles/atomic/_all-atomic.scss';",
			"@use 'tgui-modern/styles/themes/_all-themes.scss';",
			"@use 'tgui-modern/styles/colors' as c;",
			'.a { p: fn.rem(2px) fn.fg(red) c.$x; }',
			'',
		].join('\n'),
	);
	assert.equal(run(code).code, code);
});

test('local colors import is not touched', () => {
	const source = "@use './colors';\n@use '../colors' as c;\n.a { color: c.$x; }\n";
	const { code, changed } = run(source);
	assert.equal(code, source);
	assert.equal(changed, false);
});

test('all-atomic imports point to tgui-modern', () => {
	const target = 'tgui-modern/styles/atomic/_all-atomic.scss';
	for (const [line, expected] of [
		["@use '~tgui-core/styles/all-atomic';", `@use '~${target}';`],
		['@use "tgui-core/styles/all-atomic.scss";', `@use "${target}";`],
		["@import 'tgui-core/styles/all-atomic';", `@import '${target}';`],
		["@use 'tgui-core/styles/atomic/all-atomic';", `@use '${target}';`],
		["@use 'tgui-core/styles/all-atomic' as *;", `@use '${target}' as *;`],
	]) {
		assert.equal(run(`${line}\n.a { b: c; }\n`).code, `${expected}\n.a { b: c; }\n`, line);
	}
});

test('strings and comments are not treated as selectors', () => {
	const source =
		'/* .Button { */\n.a::after { content: ".Button {"; }\n// } .Button\n.b { color: red; }\n';
	assert.equal(run(source).code, source);
});

test('custom BEM blocks are not renamed', () => {
	const source = '.Foo { &__bar { color: red; } }\n';
	assert.equal(run(source).changed, false);
});

test('rules: class targets are lowercase selectors', () => {
	for (const [core, modern] of Object.entries(rules.CLASS_MAP)) {
		if (modern === null) continue;
		assert.match(
			modern,
			/^(#remove|(\.[a-z][a-z0-9-]*(--[a-z0-9-]+)?)+( (\.[a-z][a-z0-9-]*(--[a-z0-9-]+)?)+)*)$/,
			`${core} -> ${modern}`,
		);
	}
});

test('rules: variable targets are custom properties', () => {
	for (const [from, to] of Object.entries(rules.VAR_MAP)) {
		assert.match(from, /^--[a-z0-9-]+$/);
		if (typeof to === 'string') assert.match(to, /^--[a-z0-9-]+$/, from);
	}
});

test('Floating -> popup, lowercase classes are not touched', () => {
	const { code } = run('.Floating { a: b; }\n.floating { c: d; }\n');
	assert.equal(code, '.popup { a: b; }\n.floating { c: d; }\n');
});
