'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const jscodeshift = require('jscodeshift');

const transform = require('./transform.cjs');
const fixturesDir = path.join(__dirname, 'fixtures');

function run(source, filePath, options = {}) {
	const api = { jscodeshift, j: jscodeshift, stats: () => {}, report: () => {} };
	return transform({ path: filePath, source }, api, options);
}

const inputs = fs.readdirSync(fixturesDir).filter((f) => /\.input\.(tsx?|jsx?)$/.test(f));

for (const input of inputs) {
	const ext = path.extname(input);
	const name = input.replace(/\.input\.\w+$/, '');
	const expectedPath = path.join(fixturesDir, `${name}.output${ext}`);

	test(`fixture: ${name}`, () => {
		const source = fs.readFileSync(path.join(fixturesDir, input), 'utf8');
		const out = run(source, path.join(fixturesDir, input));
		if (!fs.existsSync(expectedPath)) {
			assert.equal(out, undefined, 'files without tgui-core imports must be skipped');
			return;
		}
		assert.equal(out.trim(), fs.readFileSync(expectedPath, 'utf8').trim());
	});

	test(`idempotent: ${name}`, () => {
		if (!fs.existsSync(expectedPath)) return;
		const expected = fs.readFileSync(expectedPath, 'utf8');
		assert.equal(run(expected, path.join(fixturesDir, `${name}.output${ext}`)), undefined);
	});
}

test('--todo=false inserts no TODO comments', () => {
	const source = fs.readFileSync(path.join(fixturesDir, 'edge.input.tsx'), 'utf8');
	const out = run(source, 'edge.tsx', { todo: 'false' });
	assert.ok(!out.includes('TODO(tgui-modern)'));
	assert.ok(out.includes("from 'tgui-modern/components'"));
});

test('--componentSources handles local barrels', () => {
	const source =
		'import { Button } from \'../components\';\nexport const a = <Button icon="x" />;\n';
	assert.equal(run(source, 'a.tsx'), undefined);
	const out = run(source, 'a.tsx', { componentSources: '^\\.\\./components$' });
	assert.ok(out.includes('startIcon="x"'));
});
