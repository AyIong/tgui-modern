'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { migrateStyles } = require('./styles.cjs');
const rules = require('./style-rules.cjs');

const fixturesDir = path.join(__dirname, 'fixtures', 'styles');
const inputs = fs.readdirSync(fixturesDir).filter((f) => /\.input\.s?css$/.test(f));

for (const input of inputs) {
	const name = input.replace('.input.', '.output.');
	const inputPath = path.join(fixturesDir, input);
	const outputPath = path.join(fixturesDir, name);

	test(`styles fixture: ${input}`, () => {
		const result = migrateStyles(fs.readFileSync(inputPath, 'utf8'), { filePath: inputPath });
		assert.equal(result.code, fs.readFileSync(outputPath, 'utf8'));
	});

	test(`styles idempotent: ${input}`, () => {
		const expected = fs.readFileSync(outputPath, 'utf8');
		const result = migrateStyles(expected, { filePath: outputPath });
		assert.equal(result.changed, false);
		assert.equal(result.code, expected);
	});
}

test('styles: todo=false adds no comments', () => {
	const source = '.Button--compact { padding: 0; --color-action: red; }\n';
	const result = migrateStyles(source, { filePath: 'a.scss', todo: false });
	assert.ok(!result.code.includes('TODO(tgui-modern)'));
	assert.equal(result.todos.length, 2);
});

test('styles: files without tgui-core classes/variables stay untouched', () => {
	const source = '.MyThing {\n  &__part { color: var(--my-var); }\n  .Other--x { margin: 0 }\n}\n';
	const result = migrateStyles(source, { filePath: 'a.scss' });
	assert.equal(result.changed, false);
});

test('styles: strings and comments are not treated as selectors', () => {
	const source =
		'/* .Button { */\n.a::after { content: ".Button {"; }\n// } .Button\n.b { color: red; }\n';
	const result = migrateStyles(source, { filePath: 'a.scss' });
	assert.equal(result.code, source);
});

test('styles: custom block with BEM children is not renamed', () => {
	const source = '.Foo { &__bar { color: var(--color-text); } }\n';
	const result = migrateStyles(source, { filePath: 'a.scss' });
	assert.equal(result.code, '.Foo { &__bar { color: var(--text-color); } }\n');
});

test('styles: :not() keeps only the state class', () => {
	const result = migrateStyles('.Button:not(.Button--disabled) { color: red; }\n', {
		filePath: 'a.scss',
	});
	assert.equal(result.code, '.button:not(.disabled) { color: red; }\n');
});

test('rules: modifiers of one block never point to a class of another', () => {
	for (const [core, modern] of Object.entries(rules.CLASS_MAP)) {
		if (modern === null) continue;
		assert.match(
			modern,
			/^(#remove|(\.[a-z][a-z0-9-]*(--[a-z0-9-]+)?)+( (\.[a-z][a-z0-9-]*(--[a-z0-9-]+)?)+)*)$/,
			`${core} -> ${modern}`,
		);
	}
});

test('rules: variable targets are unique custom properties', () => {
	for (const [from, to] of Object.entries(rules.VAR_MAP)) {
		assert.match(from, /^--[a-z0-9-]+$/);
		if (typeof to === 'string') assert.match(to, /^--[a-z0-9-]+$/, from);
	}
});
