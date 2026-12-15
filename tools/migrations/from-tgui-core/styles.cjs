'use strict';

/**
 * tgui-core -> tgui-modern migration for .scss / .css files.
 *
 * Text based (no extra dependencies): a small scanner walks braces, comments
 * and strings so that nested selectors (`.Button { &__content {} }`) can be
 * resolved, everything else is replaced token by token. Formatting is kept.
 *
 *   migrateStyles(source, { todo: true, filePath }) -> { code, changed, todos, stats }
 */

const {
	CLASS_MAP,
	KNOWN_BLOCKS,
	VAR_MAP,
	VAR_HINTS,
	REMOVED_VAR_PREFIXES,
	KEPT_COMPONENT_VARS,
	STYLE_PATH_MAP,
} = require('./style-rules.cjs');

const MARK = 'TODO(tgui-modern)';
const CLASS_TOKEN = /\.(-?[A-Za-z_][\w-]*)/g;

function migrateStyles(source, options = {}) {
	const scss = !/\.css$/i.test(options.filePath || '');
	const state = {
		todos: [],
		stats: { classes: 0, vars: 0, paths: 0 },
		useTodo: options.todo !== false,
		scss,
	};

	let code = rewriteUseStatements(source, state);
	code = rewriteSelectors(code, state, scss);
	code = perLine(code, state, (line, report) =>
		rewriteModulePaths(rewriteVariables(line, state, report), state, report),
	);

	code = dedupeUses(code);

	return {
		code,
		changed: code !== source,
		todos: state.todos,
		stats: state.stats,
	};
}

/** Runs `fn` for every line; messages reported by it become TODO comments above the line. */
function perLine(code, state, fn) {
	const lines = code.split('\n');
	const out = [];
	for (const line of lines) {
		if (line.includes(MARK)) {
			out.push(line);
			continue;
		}
		const messages = [];
		const result = fn(line, (message) => addTodo(state, messages, message));
		if (messages.length && state.useTodo) {
			const indent = line.match(/^[ \t]*/)[0];
			// skip messages that already sit in the TODO block right above (re-runs)
			let top = out.length;
			while (top > 0 && out[top - 1].includes(MARK)) top--;
			const existing = out.slice(top).join('\n');
			for (const message of messages) {
				if (existing.includes(`${MARK}: ${message}`)) continue;
				out.push(
					state.scss ? `${indent}// ${MARK}: ${message}` : `${indent}/* ${MARK}: ${message} */`,
				);
			}
		}
		out.push(result);
	}
	return out.join('\n');
}

// ---------------------------------------------------------------------------
// @use of tgui-core styles / local copies of base, colors, reset
// ---------------------------------------------------------------------------

const FUNCTION_NAMES = [
	'num',
	'bg',
	'fg',
	'lighten',
	'darken',
	'em',
	'rem',
	'oklch-from',
	'color-contrast',
];
const USE_LINE =
	/^([ \t]*)@(use|forward|import)\s+(['"])(~?)((?:tgui-core\/styles|(?:\.{1,2}\/)+(?=[\w./-]*(?:base|colors|reset))|)[^'"\n]*?)\3(?:\s+as\s+([\w*-]+))?\s*;?[ \t]*$/;

/**
 * - `@use "~tgui-core/styles"` (or `.../main`) -> `@use "~tgui-modern/styles"` + `.../styles/components` below
 * - base / reset / colors (tgui-core or the local copies `../base.scss`, `../colors`):
 *   reset is part of tgui-modern/styles and removed, base becomes `functions as fn`
 *   (`base.rem(...)` -> `fn.rem(...)`), colors point to tgui-modern/styles/colors.
 */
function rewriteUseStatements(source, state) {
	const lines = source.split('\n');
	const out = [];
	const aliasToFn = new Set(); // namespaces whose function calls become fn.x()
	let fnInserted = false;
	let needFn = false;
	let firstUseIndex = -1;

	for (const line of lines) {
		const match = line.match(USE_LINE);
		if (!match) {
			out.push(line);
			continue;
		}
		const [, indent, rule, quote, tilde, target, alias] = match;
		const rest = target.replace(/^tgui-core\/styles\/?/, '');
		const isCore = target.startsWith('tgui-core/styles');
		const name = (isCore ? rest : target.split('/').pop()).replace(/\.s?css$/, '');
		const prefix = tilde || (isCore ? '' : '~');
		const q = quote;
		const line1 = (module, as) =>
			`${indent}@${rule} ${q}${prefix}${module}${q}${as ? ` as ${as}` : ''};`;
		const namespace = alias || name;

		if (isCore && (name === '' || name === 'main')) {
			state.stats.paths++;
			out.push(line1('tgui-modern/styles'), line1('tgui-modern/styles/components'));
			continue;
		}
		if (name === 'reset' && (isCore || /^\.{1,2}\//.test(target))) {
			state.stats.paths++;
			continue; // included in tgui-modern/styles
		}
		if (name === 'base' && (isCore || /^\.{1,2}\//.test(target))) {
			state.stats.paths++;
			if (firstUseIndex < 0) firstUseIndex = out.length;
			if (alias === '*') {
				out.push(line1('tgui-modern/styles/functions', '*'));
			} else {
				aliasToFn.add(namespace);
				fnInserted = true;
				out.push(line1('tgui-modern/styles/functions', 'fn'));
			}
			continue;
		}
		if (name === 'colors' && (isCore || /^\.{1,2}\//.test(target))) {
			state.stats.paths++;
			if (firstUseIndex < 0) firstUseIndex = out.length;
			if (alias !== '*') aliasToFn.add(namespace);
			out.push(line1('tgui-modern/styles/colors', alias));
			continue;
		}
		out.push(line);
	}

	let code = out.join('\n');
	for (const namespace of aliasToFn) {
		const call = new RegExp(`(?<![\\w$-])${namespace}\\.(${FUNCTION_NAMES.join('|')})\\(`, 'g');
		code = code.replace(call, (_, fnName) => {
			if (namespace !== 'fn') needFn = true;
			state.stats.paths++;
			return `fn.${fnName}(`;
		});
	}
	if (needFn && !fnInserted && !/styles\/functions["'] as fn/.test(code)) {
		const lines2 = code.split('\n');
		const at = lines2.findIndex((l) => /^\s*@use\s+["']~?tgui-modern\/styles\/colors/.test(l));
		const useLine = lines2[at];
		const [, indent, quote, tilde] = useLine.match(/^(\s*)@use\s+(["'])(~?)/);
		lines2.splice(
			at + 1,
			0,
			`${indent}@use ${quote}${tilde}tgui-modern/styles/functions${quote} as fn;`,
		);
		code = lines2.join('\n');
	}
	return dedupeUses(code);
}

/** Removes repeated identical top level `@use` lines (Sass rejects a module loaded twice under one namespace). */
function dedupeUses(code) {
	const seen = new Set();
	return code
		.split('\n')
		.filter((line) => {
			if (!/^@(?:use|forward)\s/.test(line)) return true;
			const key = line.trim().replace(/['"]~?/g, '"');
			if (seen.has(key)) return false;
			seen.add(key);
			return true;
		})
		.join('\n');
}

// ---------------------------------------------------------------------------
// Scanner
// ---------------------------------------------------------------------------

/**
 * Walks the source, finds `header {` pairs and `@extend ...;` statements and
 * rewrites selectors in place.
 */
function rewriteSelectors(source, state, scss) {
	let out = '';
	let headerStart = 0; // start of the text before the next `{`, `;` or `}`
	let i = 0;
	const stack = []; // context per open `{`
	const n = source.length;
	const comment = commentWriter(state);

	const current = () => stack[stack.length - 1] || null;

	while (i < n) {
		const ch = source[i];
		const next = source[i + 1];

		// comments & strings never end a header
		if (ch === '/' && next === '*') {
			const end = source.indexOf('*/', i + 2);
			i = end === -1 ? n : end + 2;
			continue;
		}
		if (scss && ch === '/' && next === '/' && source[i - 1] !== ':') {
			const end = source.indexOf('\n', i);
			i = end === -1 ? n : end;
			continue;
		}
		if (ch === '"' || ch === "'") {
			i = skipString(source, i);
			continue;
		}
		if (ch === '#' && next === '{') {
			i = skipInterpolation(source, i + 1);
			continue;
		}

		if (ch === '{') {
			const header = source.slice(headerStart, i);
			const ctx = processHeader(header, current(), state, comment);
			out += `${ctx.text}{`;
			headerStart = i + 1;
			stack.push(ctx.context);
			i++;
			continue;
		}
		if (ch === '}') {
			out += `${source.slice(headerStart, i)}}`;
			headerStart = i + 1;
			stack.pop();
			i++;
			continue;
		}
		if (ch === ';') {
			const statement = source.slice(headerStart, i);
			out += `${processStatement(statement, state)};`;
			headerStart = i + 1;
			i++;
			continue;
		}
		i++;
	}
	out += source.slice(headerStart);
	return out;
}

function skipString(source, start) {
	const quote = source[start];
	let i = start + 1;
	while (i < source.length) {
		if (source[i] === '\\') i += 2;
		else if (source[i] === quote) return i + 1;
		else if (source[i] === '\n')
			return i; // unterminated, bail out
		else i++;
	}
	return i;
}

function skipInterpolation(source, openBrace) {
	let depth = 0;
	let i = openBrace;
	while (i < source.length) {
		if (source[i] === '{') depth++;
		else if (source[i] === '}') {
			depth--;
			if (depth === 0) return i + 1;
		}
		i++;
	}
	return i;
}

// ---------------------------------------------------------------------------
// Headers / statements
// ---------------------------------------------------------------------------

/** `@extend .Button;` and the like: replace class names, nothing nested. */
function processStatement(statement, state) {
	if (!/^\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*@extend\b/.test(statement)) return statement;
	return mapOutsideComments(statement, (text) => replaceClassTokens(text, state, null, []).text);
}

/**
 * Rewrites one rule header. Returns the new text and the context for the
 * rules nested inside (what `&` stands for).
 */
function processHeader(header, parent, state, comment) {
	const lead = header.match(/^(\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*)/)[1];
	const body = header.slice(lead.length);
	const trimmed = body.trim();

	// at-rules (@media, @if, @include x {...}) keep the parent context
	if (trimmed.startsWith('@') || trimmed === '' || /:\s*$/.test(trimmed)) {
		return { text: header, context: parent };
	}
	const messages = [];
	const masked = maskInterpolation(body);
	const result = replaceClassTokens(masked.text, state, parent, messages);
	if (/\.[A-Z][\w-]*(?:__|--)\uE001/.test(result.text)) {
		addTodo(
			state,
			messages,
			'selector with interpolation (#{...}), rename tgui-core classes by hand',
		);
	}
	result.text = masked.restore(result.text);
	const single = trimmed.includes(',') ? null : trimmed.match(/\.(-?[A-Za-z_][\w-]*)$/);
	const relative = trimmed.match(/^&(__[A-Za-z][\w-]*|--[A-Za-z][\w-]*)$/);
	let context;
	if (relative && parent?.core) {
		const core = parent.core + relative[1];
		context = {
			core,
			modern: Object.hasOwn(CLASS_MAP, core) ? CLASS_MAP[core] : null,
			hadCore: true,
		};
	} else if (single && Object.hasOwn(CLASS_MAP, single[1]) && CLASS_MAP[single[1]]) {
		context = { core: single[1], modern: CLASS_MAP[single[1]], hadCore: true };
	} else if (!result.touched) {
		// only user classes (.MyBlock): `&__x` below stays untouched
		context = { core: null, modern: null, hadCore: false };
	} else {
		context = { core: null, modern: null, hadCore: result.touched };
	}
	return { text: lead + comment(messages, lead) + result.text, context };
}

/** Hides `#{...}` so class tokens next to it are not mangled; colour modifier loops are recognised first. */
function maskInterpolation(text) {
	const parts = [];
	let prepared = text
		.replace(
			/\.(Button|Tab|NoticeBox|ProgressBar|Knob|RoundGauge)--color--(#\{[^}]*\})/g,
			(_, block, interpolation) => `.${block.toLowerCase()}.pal-${interpolation}`,
		)
		.replace(
			/\.ImageButton__color--(#\{[^}]*\})/g,
			(_, interpolation) => `.imagebutton.pal-${interpolation}`,
		);
	prepared = prepared.replace(/#\{[^}]*\}/g, (whole) => {
		parts.push(whole);
		return `\uE001${parts.length - 1}\uE001`;
	});
	return {
		text: prepared,
		restore: (value) => value.replace(/\uE001(\d+)\uE001/g, (_, index) => parts[Number(index)]),
	};
}

function _firstClass(selector) {
	const match = selector.match(/\.(-?[A-Za-z_][\w-]*)/);
	return match ? match[1].split(/__|--/)[0] : '';
}

/** Replaces `.CoreClass` tokens and `&__x` / `&--x` suffixes inside a selector. */
function replaceClassTokens(text, state, parent, messages) {
	let touched = false;

	// 1) `&__element` / `&--modifier` relative to a known parent
	let result = text.replace(/&(__[A-Za-z][\w-]*|--[A-Za-z][\w-]*)/g, (whole, suffix) => {
		if (!parent?.hadCore) return whole;
		touched = true;
		if (!parent.core) {
			addTodo(
				state,
				messages,
				`cannot resolve "${whole}": the parent selector is not a single tgui-core class`,
			);
			return whole;
		}
		const core = parent.core + suffix;
		if (!Object.hasOwn(CLASS_MAP, core) || CLASS_MAP[core] === null) {
			addTodo(state, messages, noEquivalent(core));
			return whole;
		}
		const target = CLASS_MAP[core];
		if (target.startsWith(parent.modern)) {
			const rest = target.slice(parent.modern.length);
			state.stats.classes++;
			return `&${rest}`;
		}
		addTodo(
			state,
			messages,
			`"${core}" is ${target} in tgui-modern, it can not be written as "&…" under ${parent.modern}; move it out of the nesting`,
		);
		return whole;
	});

	// 2) absolute `.Block__element--modifier`; inside :not(...) only the state
	//    class is kept (`:not(.Button--disabled)` -> `:not(.disabled)`, not `:not(.button.disabled)`)
	const replaceToken = (name, inNot) => {
		if (Object.hasOwn(CLASS_MAP, name)) {
			touched = true;
			if (CLASS_MAP[name] === null) {
				addTodo(state, messages, noEquivalent(name));
				return `.${name}`;
			}
			state.stats.classes++;
			const fragment = CLASS_MAP[name];
			const classes = fragment.split('.').filter(Boolean);
			return inNot && classes.length > 1 ? `.${classes.slice(1).join('.')}` : fragment;
		}
		const block = name.split(/__|--/)[0];
		if (name !== block && KNOWN_BLOCKS.has(block) && /^[A-Z]/.test(name)) {
			touched = true;
			addTodo(
				state,
				messages,
				`".${name}" is not a known tgui-core class, check it by hand (block .${block} became a lowercase class)`,
			);
		}
		return `.${name}`;
	};
	result = result.replace(/:not\(([^()]*)\)|\.(-?[A-Za-z_][\w-]*)/g, (_whole, inner, name) =>
		inner === undefined
			? replaceToken(name, false)
			: `:not(${inner.replace(CLASS_TOKEN, (_, n) => replaceToken(n, true))})`,
	);

	return { text: dedupeClassRuns(result), touched };
}

function noEquivalent(coreClass) {
	return `".${coreClass}" has no equivalent in tgui-modern`;
}

/** `.button.button.circular` -> `.button.circular` (when both `.Button` and `.Button--circular` were used). */
function dedupeClassRuns(text) {
	return text.replace(/(?:\.-?[A-Za-z_][\w-]*){2,}/g, (run) => {
		const seen = new Set();
		return run
			.split(/(?=\.)/)
			.filter((cls) => !seen.has(cls) && seen.add(cls))
			.join('');
	});
}

// ---------------------------------------------------------------------------
// Variables
// ---------------------------------------------------------------------------

function rewriteVariables(source, state, report) {
	// var(--color-white) -> white
	let code = source.replace(/var\(\s*(--[A-Za-z][\w-]*)\s*\)/g, (whole, name) => {
		const rule = VAR_MAP[name];
		if (rule && typeof rule === 'object') {
			state.stats.vars++;
			return rule.literal;
		}
		return whole;
	});

	// only real custom properties: inside var(...) or as a declaration (`--x:`)
	code = code.replace(
		/(var\(\s*|(?:^|[{;])[ \t]*)(--[A-Za-z][\w-]*)(?![\w-])/gm,
		(whole, before, name) => {
			const rule = VAR_MAP[name];
			if (typeof rule === 'string') {
				state.stats.vars++;
				return `${before}${rule}`;
			}
			if (rule && typeof rule === 'object') {
				report(`${name} does not exist in tgui-modern, use the palette variables instead`);
				return whole;
			}
			if (rule === null) {
				const hint = VAR_HINTS[name] ? `: ${VAR_HINTS[name]}` : '';
				report(`${name} has no equivalent in tgui-modern${hint}`);
				return whole;
			}
			if (isRemovedComponentVar(name)) {
				report(
					`${name} is a tgui-core component variable that does not exist in tgui-modern (override the global variables instead)`,
				);
			}
			return whole;
		},
	);
	return code;
}

function isRemovedComponentVar(name) {
	if (KEPT_COMPONENT_VARS.has(name)) return false;
	return REMOVED_VAR_PREFIXES.some((prefix) => name.startsWith(prefix));
}

// ---------------------------------------------------------------------------
// Module paths: @use / @forward / @import / url()
// ---------------------------------------------------------------------------

function rewriteModulePaths(source, state, report) {
	return source
		.replace(/(['"])(~?)tgui-core((?:\/[^'"\n]*)?)\1/g, (whole, quote, tilde, rest) => {
			const mapped = mapStylePath(rest);
			if (mapped === undefined) return whole;
			state.stats.paths++;
			if (mapped === null) {
				report(`"tgui-core${rest}" has no equivalent in tgui-modern`);
				return whole;
			}
			return `${quote}${tilde}tgui-modern${mapped}${quote}`;
		})
		.replace(/(url\(\s*['"]?)(~?)tgui-core(\/[^'")\s]*)/g, (_whole, open, tilde, rest) => {
			state.stats.paths++;
			return `${open}${tilde}tgui-modern${rest}`;
		});
}

/** returns new `/styles/...` suffix, null when there is none, undefined to keep. */
function mapStylePath(rest) {
	if (rest === '') return '';
	const match = rest.match(/^\/styles(?:\/([^'"]*))?$/);
	if (!match) return rest; // assets, components... just the package name changes
	const full = match[1] || '';
	const ext = full.match(/\.s?css$/)?.[0] || '';
	const sub = full.slice(0, full.length - ext.length);
	if (sub === '') return `/styles${ext}`;
	if (Object.hasOwn(STYLE_PATH_MAP, sub)) {
		const target = STYLE_PATH_MAP[sub];
		return target === null ? null : `/styles/${target}${ext}`;
	}
	if (sub.startsWith('components/')) return null;
	return `/styles/${sub}${ext}`;
}

// ---------------------------------------------------------------------------
// TODO comments
// ---------------------------------------------------------------------------

function addTodo(state, messages, message) {
	if (!messages.includes(message)) {
		messages.push(message);
		state.todos.push(message);
	}
}

/** Returns a function that renders TODO comments, indented like `lead`'s last line. */
function commentWriter(state) {
	return (messages, lead) => {
		if (!state.useTodo) return '';
		const indent = lead.match(/[ \t]*$/)[0];
		const ownLine = lead === '' || /\n[ \t]*$/.test(lead);
		return messages
			.filter((message) => !lead.includes(`${MARK}: ${message}`))
			.map((message) => {
				if (!ownLine) return `/* ${MARK}: ${message} */ `;
				return state.scss
					? `// ${MARK}: ${message}\n${indent}`
					: `/* ${MARK}: ${message} */\n${indent}`;
			})
			.join('');
	};
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Applies `fn` to the parts of `text` that are not comments. */
function mapOutsideComments(text, fn) {
	return text.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|([^/]+|\/)/g, (_whole, comment, code) =>
		comment ? comment : fn(code),
	);
}

module.exports = { migrateStyles };
