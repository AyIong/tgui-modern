'use strict';

// jscodeshift transform: tgui-core -> tgui-modern.
//
//   npx jscodeshift -t tgui-core-to-modern.js --extensions=ts,tsx,js,jsx \
//     --ignore-pattern="**/node_modules/**" [--dry --print] <paths>
//
// Options:
//   --componentSources=<re>[,<re>...]
//       Extra module specifiers (regexes) that re-export tgui-core components,
//       e.g. a local barrel: --componentSources="^\.\.?/(.+/)?components$"
//   --todo=false
//       Do not insert TODO comments (only mechanical changes).
//
// Safe to run twice: files without `tgui-core` (or an extra source) are skipped.

const rules = require('./rules.cjs');

const TODO_PREFIX = 'TODO(tgui-modern):';

module.exports = function transformer(file, api, options) {
	const extraSources = String(options.componentSources || '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean)
		.map((s) => new RegExp(s));
	const withTodo = options.todo !== 'false' && options.todo !== false;

	const hasCore = file.source.includes(rules.FROM_PACKAGE);
	if (!hasCore && !importsFromExtraSource(file.source, extraSources)) return undefined;

	const j = pickParser(api.jscodeshift, file.path);
	const root = j(file.source);
	const report = { file: file.path, auto: 0, todo: 0 };
	let changed = false;

	const quote = detectQuote(j, root);

	// ---------------------------------------------------------------- helpers

	function markChanged() {
		changed = true;
		report.auto++;
	}

	function isStringLiteral(n) {
		return (
			!!n && (n.type === 'StringLiteral' || (n.type === 'Literal' && typeof n.value === 'string'))
		);
	}

	function isCoreSpecifier(value) {
		return value === rules.FROM_PACKAGE || value.startsWith(`${rules.FROM_PACKAGE}/`);
	}

	function isComponentSource(value) {
		return (
			value === `${rules.FROM_PACKAGE}/components` ||
			value === `${rules.TO_PACKAGE}/components` ||
			extraSources.some((re) => re.test(value))
		);
	}

	/** Nearest enclosing statement (comments are attached to it). */
	function statementOf(path) {
		let p = path;
		while (p?.parent) {
			if (j.Statement.check(p.node) && p.node.type !== 'BlockStatement') {
				const parentNode = p.parent.node;
				if (
					parentNode &&
					(parentNode.type === 'Program' ||
						parentNode.type === 'BlockStatement' ||
						parentNode.type === 'TSModuleBlock')
				) {
					return p;
				}
			}
			p = p.parent;
		}
		return null;
	}

	function addTodo(path, message) {
		if (!withTodo || !message) return;
		const stmt = statementOf(path);
		if (!stmt) return;
		const text = ` ${TODO_PREFIX} ${message}`;
		if (!stmt.node.comments) stmt.node.comments = [];
		const comments = stmt.node.comments;
		if (comments.some((c) => c.value === text)) return;
		const comment = j.commentLine(text, true, false);
		comments.push(comment);
		changed = true;
		report.todo++;
		api.stats(`TODO ${message.slice(0, 80)}`);
	}

	// ------------------------------------------------------------ 1. imports

	const bindings = new Map(); // local identifier -> exported (canonical) name
	const bindingDecls = new Map(); // local identifier -> ImportDeclaration it came from
	const renamedLocals = new Map(); // old identifier -> new identifier (named import renames)
	const pendingRenames = []; // component renames applied after the JSX pass (Flex -> Stack, ...)

	root.find(j.ImportDeclaration).forEach((path) => {
		const decl = path.node;
		const original = decl.source.value;
		if (typeof original !== 'string') return;

		// component bindings (before the specifier is rewritten)
		if (isComponentSource(original) && decl.importKind !== 'type') {
			for (const spec of decl.specifiers || []) {
				if (spec.type !== 'ImportSpecifier' || spec.importKind === 'type') continue;
				const imported = spec.imported.name;
				const local = spec.local ? spec.local.name : imported;
				bindings.set(local, imported);
				bindingDecls.set(local, decl);
				if (rules.COMPONENT_RENAMES[imported]) {
					pendingRenames.push({
						decl,
						spec,
						to: rules.COMPONENT_RENAMES[imported],
						from: local,
						aliased: local !== imported,
					});
				}
				if (rules.REMOVED_COMPONENTS[imported]) {
					addTodo(path, `${imported}: ${rules.REMOVED_COMPONENTS[imported]}`);
				}
			}
		}

		if (!isCoreSpecifier(original)) return;

		// named import renames / removals
		const renames = rules.NAMED_IMPORT_RENAMES[original];
		const removed = rules.REMOVED_NAMED_IMPORTS[original];
		for (const spec of decl.specifiers || []) {
			if (spec.type !== 'ImportSpecifier') continue;
			const imported = spec.imported.name;
			if (renames?.[imported]) {
				const newName = renames[imported];
				const aliased = spec.local && spec.local.name !== imported;
				spec.imported = j.identifier(newName);
				if (!aliased) {
					spec.local = j.identifier(newName);
					renamedLocals.set(imported, newName);
				}
				markChanged();
			}
			if (removed?.[imported]) addTodo(path, removed[imported]);
		}

		// module move or plain package rename
		const move = rules.MODULE_REWRITES[original];
		if (move) {
			setSource(decl, move.to);
			addTodo(path, move.todo);
		} else {
			setSource(decl, renamePackage(original));
		}
	});

	function renamePackage(value) {
		return rules.TO_PACKAGE + value.slice(rules.FROM_PACKAGE.length);
	}

	function setSource(node, newValue) {
		node.source = rawString(newValue, quote);
		markChanged();
	}

	// re-exports: export { X } from 'tgui-core/...' / export * from '...'
	[j.ExportNamedDeclaration, j.ExportAllDeclaration].forEach((type) => {
		root.find(type).forEach((path) => {
			const src = path.node.source;
			if (!src || !isStringLiteral(src) || !isCoreSpecifier(src.value)) return;
			const move = rules.MODULE_REWRITES[src.value];
			if (move) {
				setSource(path.node, move.to);
				addTodo(path, move.todo);
			} else {
				setSource(path.node, renamePackage(src.value));
			}
		});
	});

	// require('tgui-core/x'), import('tgui-core/x'), jest.mock('tgui-core/x'), vi.mock(...)
	root.find(j.CallExpression).forEach((path) => {
		const call = path.node;
		const arg = call.arguments[0];
		if (!arg || !isStringLiteral(arg) || !isCoreSpecifier(arg.value)) return;
		const callee = call.callee;
		const isRequire = callee.type === 'Identifier' && callee.name === 'require';
		const isDynamicImport = callee.type === 'Import';
		const isMock =
			callee.type === 'MemberExpression' &&
			callee.object.type === 'Identifier' &&
			['jest', 'vi'].includes(callee.object.name) &&
			callee.property.type === 'Identifier' &&
			['mock', 'doMock', 'requireActual', 'importActual'].includes(callee.property.name);
		if (!isRequire && !isDynamicImport && !isMock) return;
		const move = rules.MODULE_REWRITES[arg.value];
		const next = move ? move.to : renamePackage(arg.value);
		call.arguments[0] = rawString(next, quote);
		markChanged();
		if (move) addTodo(path, move.todo);
	});

	/** Renames unaliased identifier references (CssColor -> CssColors, Flex -> Stack, ...). */
	function renameReferences() {
		if (!renamedLocals.size) return;
		root.find(j.Identifier).forEach((path) => {
			const next = renamedLocals.get(path.node.name);
			if (!next) return;
			const parent = path.parent.node;
			// skip property keys / member properties / import specifiers (already handled)
			if (parent.type === 'ImportSpecifier') return;
			if (parent.type === 'MemberExpression' && parent.property === path.node && !parent.computed)
				return;
			if (
				(parent.type === 'ObjectProperty' || parent.type === 'Property') &&
				parent.key === path.node &&
				!parent.computed &&
				!parent.shorthand
			) {
				return;
			}
			path.node.name = next;
			markChanged();
		});
	}

	/** Applies component renames to import specifiers (dedupes if the target is already imported). */
	function applyPendingRenames() {
		for (const r of pendingRenames) {
			if (r.aliased) {
				r.spec.imported = j.identifier(r.to);
				markChanged();
				continue;
			}
			const alreadyImported = root
				.find(j.ImportSpecifier)
				.paths()
				.some((p) => p.node !== r.spec && (p.node.local || p.node.imported).name === r.to);
			if (alreadyImported) {
				r.decl.specifiers = r.decl.specifiers.filter((x) => x !== r.spec);
			} else {
				r.spec.imported = j.identifier(r.to);
				r.spec.local = j.identifier(r.to);
			}
			renamedLocals.set(r.from, r.to);
			markChanged();
		}
	}

	// ---------------------------------------------------- 2. JSX transformations

	function resolveName(nameNode) {
		if (nameNode.type === 'JSXIdentifier') return bindings.get(nameNode.name) || null;
		if (nameNode.type === 'JSXMemberExpression') {
			const base = resolveName(nameNode.object);
			return base ? `${base}.${nameNode.property.name}` : null;
		}
		return null;
	}

	function attrName(a) {
		return a.type === 'JSXAttribute' && a.name.type === 'JSXIdentifier' ? a.name.name : null;
	}

	function getAttr(opening, name) {
		return (opening.attributes || []).find((a) => attrName(a) === name);
	}

	function removeAttr(opening, name) {
		opening.attributes = (opening.attributes || []).filter((a) => attrName(a) !== name);
	}

	/** Expression node of an attribute value (`<X a />` -> true). */
	function valueExpr(attr) {
		if (attr.value == null) return j.booleanLiteral(true);
		if (attr.value.type === 'JSXExpressionContainer') return attr.value.expression;
		return attr.value; // string literal
	}

	function isTrueExpr(e) {
		return e.type === 'BooleanLiteral' || e.type === 'Literal' ? e.value === true : false;
	}
	function isFalseExpr(e) {
		return e.type === 'BooleanLiteral' || e.type === 'Literal' ? e.value === false : false;
	}

	/** String literal printed with an explicit quote style (recast ignores raw on StringLiteral). */
	function rawString(value, q) {
		const lit = j.literal(value);
		const raw =
			q === 'single'
				? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
				: JSON.stringify(value);
		lit.extra = { raw, rawValue: value };
		return lit;
	}

	/** JS-expression string in the file's quote style. */
	function singleQuoted(value) {
		return rawString(value, quote);
	}

	function jsxStringAttr(name, value) {
		// JSX attribute strings cannot contain escapes; fall back to an expression container.
		if (value.includes('"') || value.includes('\n')) {
			return j.jsxAttribute(
				j.jsxIdentifier(name),
				j.jsxExpressionContainer(rawString(value, quote)),
			);
		}
		return j.jsxAttribute(j.jsxIdentifier(name), rawString(value, 'double'));
	}

	function makeAttr(name, expr) {
		if (isStringLiteral(expr)) return jsxStringAttr(name, expr.value);
		return j.jsxAttribute(j.jsxIdentifier(name), j.jsxExpressionContainer(expr));
	}

	/** Re-creates string literals so they match the quote style of the new context (object property). */
	function asJsExpr(expr) {
		return isStringLiteral(expr) ? rawString(expr.value, quote) : expr;
	}

	function replaceAttr(opening, oldName, newAttr) {
		const idx = opening.attributes.findIndex((a) => attrName(a) === oldName);
		if (idx === -1) opening.attributes.push(newAttr);
		else opening.attributes.splice(idx, 1, newAttr);
	}

	function spinExpr(expr) {
		// <x spin={cond}> -> animation={cond ? 'spin' : undefined}
		return j.conditionalExpression(expr, singleQuoted('spin'), j.identifier('undefined'));
	}

	function cloneName(n) {
		if (n.type === 'JSXIdentifier') return j.jsxIdentifier(n.name);
		if (n.type === 'JSXMemberExpression')
			return j.jsxMemberExpression(cloneName(n.object), cloneName(n.property));
		return n;
	}

	/** <Icon spin /> -> <Icon animation="spin" /> */
	function migrateSpin(opening, propName, targetName) {
		const attr = getAttr(opening, propName);
		if (!attr) return false;
		const expr = valueExpr(attr);
		if (isFalseExpr(expr)) removeAttr(opening, propName);
		else if (isTrueExpr(expr)) replaceAttr(opening, propName, jsxStringAttr(targetName, 'spin'));
		else replaceAttr(opening, propName, makeAttr(targetName, spinExpr(expr)));
		markChanged();
		return true;
	}

	/** <Image fixBlur={false}> -> <Image allowBlur>, fixBlur / fixBlur={true} -> (removed, default) */
	function migrateFixBlur(opening) {
		const attr = getAttr(opening, 'fixBlur');
		if (!attr) return;
		const expr = valueExpr(attr);
		if (isTrueExpr(expr)) removeAttr(opening, 'fixBlur');
		else if (isFalseExpr(expr))
			replaceAttr(opening, 'fixBlur', j.jsxAttribute(j.jsxIdentifier('allowBlur'), null));
		else
			replaceAttr(
				opening,
				'fixBlur',
				makeAttr('allowBlur', j.unaryExpression('!', parenthesizeIfNeeded(expr))),
			);
		markChanged();
	}

	/** recast adds parentheses itself where the printed AST needs them. */
	function parenthesizeIfNeeded(expr) {
		return expr;
	}

	/** Builds `{ name, color, rotation, size, animation }` from separate icon props. */
	function buildIconObject(nameExpr, extras) {
		const props = [j.objectProperty(j.identifier('name'), asJsExpr(nameExpr))];
		for (const [key, expr] of extras)
			props.push(j.objectProperty(j.identifier(key), asJsExpr(expr)));
		return j.objectExpression(props);
	}

	/**
	 * Button family: icon/iconPosition/iconColor/iconRotation/iconSize/iconSpin
	 * -> startIcon | endIcon (string, or an IconProps object when extras exist).
	 */
	function migrateButtonIcon(opening, canonical, path) {
		const iconAttr = getAttr(opening, 'icon');
		const extraNames = ['iconColor', 'iconRotation', 'iconSize', 'iconSpin', 'iconPosition'];
		const hasExtras = extraNames.some((n) => getAttr(opening, n));
		if (!iconAttr) {
			if (hasExtras)
				addTodo(
					path,
					`${canonical}: icon* props without \`icon\` could not be migrated automatically.`,
				);
			return;
		}

		// position
		let target = 'startIcon';
		const posAttr = getAttr(opening, 'iconPosition');
		if (posAttr) {
			const pe = valueExpr(posAttr);
			if (isStringLiteral(pe) && pe.value === 'right') target = 'endIcon';
			else if (isStringLiteral(pe) && pe.value === 'left') target = 'startIcon';
			else {
				addTodo(
					path,
					`${canonical}: dynamic \`iconPosition\` -> choose between startIcon and endIcon by hand.`,
				);
				return;
			}
		}
		if (target === 'endIcon' && canonical === 'Button.Confirm') {
			addTodo(
				path,
				'Button.Confirm does not support `endIcon`; `icon` with iconPosition="right" left as is.',
			);
			return;
		}

		const iconExpr = valueExpr(iconAttr);
		if (isFalseExpr(iconExpr)) {
			for (const n of ['icon', ...extraNames]) removeAttr(opening, n);
			markChanged();
			return;
		}

		const extras = [];
		const color = getAttr(opening, 'iconColor');
		const rotation = getAttr(opening, 'iconRotation');
		const size = getAttr(opening, 'iconSize');
		const spin = getAttr(opening, 'iconSpin');
		if (color) extras.push(['color', valueExpr(color)]);
		if (rotation) extras.push(['rotation', valueExpr(rotation)]);
		if (size) extras.push(['size', valueExpr(size)]);
		if (spin) {
			const se = valueExpr(spin);
			if (isTrueExpr(se)) extras.push(['animation', singleQuoted('spin')]);
			else if (!isFalseExpr(se)) extras.push(['animation', spinExpr(se)]);
		}

		const finalExpr = extras.length ? buildIconObject(iconExpr, extras) : iconExpr;
		const newAttr = makeAttr(target, finalExpr);
		replaceAttr(opening, 'icon', newAttr);
		for (const n of extraNames) removeAttr(opening, n);
		markChanged();
	}

	/** Dropdown / Tabs.Tab: icon (string) + iconRotation + iconSpin -> icon={{ name, rotation, animation }} */
	function migrateIconObject(opening) {
		const iconAttr = getAttr(opening, 'icon');
		const rotation = getAttr(opening, 'iconRotation');
		const spin = getAttr(opening, 'iconSpin');
		if (!iconAttr) return;
		const nameExpr = valueExpr(iconAttr);
		if (nameExpr.type === 'ObjectExpression') return; // already IconProps
		const extras = [];
		if (rotation) extras.push(['rotation', valueExpr(rotation)]);
		if (spin) {
			const se = valueExpr(spin);
			if (isTrueExpr(se)) extras.push(['animation', singleQuoted('spin')]);
			else if (!isFalseExpr(se)) extras.push(['animation', spinExpr(se)]);
		}
		replaceAttr(opening, 'icon', makeAttr('icon', buildIconObject(nameExpr, extras)));
		removeAttr(opening, 'iconRotation');
		removeAttr(opening, 'iconSpin');
		markChanged();
	}

	/**
	 * Knob/Slider: onChange (event, value) -> (value, event?). Inline handlers get
	 * their parameters swapped; anything else is flagged.
	 */
	function migrateOnChangeOrder(opening, canonical, path) {
		const attr = getAttr(opening, 'onChange');
		if (!attr) {
			addTodo(
				path,
				`${canonical} has no inline onChange; if it comes from spread props, its signature changed from (event, value) to (value, event?).`,
			);
			return;
		}
		if (attr.value?.type !== 'JSXExpressionContainer') return;
		const fn = attr.value.expression;
		const isInline = fn.type === 'ArrowFunctionExpression' || fn.type === 'FunctionExpression';
		if (isInline && fn.params.length === 2) {
			const [event, value] = fn.params;
			const keepEvent = !(event.type === 'Identifier' && event.name.startsWith('_'));
			fn.params = keepEvent ? [value, event] : [value];
			markChanged();
		} else {
			addTodo(
				path,
				`${canonical} onChange signature changed from (event, value) to (value, event?) - check this handler.`,
			);
		}
	}

	/** <Dropdown menuWidth="..."> - modern accepts only numbers. */
	function checkDropdownMenuWidth(opening, path) {
		const attr = getAttr(opening, 'menuWidth');
		if (!attr || !isStringLiteral(valueExpr(attr))) return;
		if (valueExpr(attr).value === 'auto') {
			removeAttr(opening, 'menuWidth'); // "auto" is the default now
			markChanged();
			return;
		}
		addTodo(path, 'Dropdown `menuWidth` is number-only now (was string | number).');
	}

	/** <Dropdown fluid> -> <Dropdown width="100%"> */
	function migrateDropdownFluid(opening, path) {
		const attr = getAttr(opening, 'fluid');
		if (!attr) return;
		if (getAttr(opening, 'width')) {
			removeAttr(opening, 'fluid');
			addTodo(path, 'Dropdown: `fluid` removed, but `width` is already set; check the width.');
			markChanged();
			return;
		}
		const expr = valueExpr(attr);
		let replacement;
		if (isTrueExpr(expr)) replacement = jsxStringAttr('width', '100%');
		else if (isFalseExpr(expr)) replacement = null;
		else replacement = makeAttr('width', j.logicalExpression('&&', expr, singleQuoted('100%')));
		if (replacement) replaceAttr(opening, 'fluid', replacement);
		else removeAttr(opening, 'fluid');
		markChanged();
	}

	/**
	 * Popper / Floating -> Popup:
	 * - `placement="bottom-start"` -> `position="bottom" align="start"`
	 * - `onClickOutside={fn}` -> `onOpenChange={(open) => !open && fn()}`
	 */
	/**
	 * `bottom-start` -> `position="bottom" align="start"`.
	 * Without `alignProp` the alignment is dropped. Dynamic values get a TODO.
	 */
	function migratePlacement(opening, path, fromProp, positionProp, alignProp) {
		const attr = getAttr(opening, fromProp);
		if (!attr) return;
		const expr = valueExpr(attr);
		const match = isStringLiteral(expr)
			? expr.value.match(/^(top|bottom|left|right)(?:-(start|end))?$/)
			: null;
		if (!match) {
			addTodo(
				path,
				`\`${fromProp}\` -> \`${positionProp}\` (side)${alignProp ? ` + \`${alignProp}\` (start | end)` : ''}: migrate by hand.`,
			);
			return;
		}
		if (fromProp === positionProp && !match[2]) return; // already a plain side
		removeAttr(opening, fromProp);
		opening.attributes.push(jsxStringAttr(positionProp, match[1]));
		if (match[2] && alignProp) opening.attributes.push(jsxStringAttr(alignProp, match[2]));
		markChanged();
	}

	/** Popper / Floating: `children` -> `trigger`, `content` -> children */
	function swapPopupSlots(el, opening) {
		if (getAttr(opening, 'trigger')) return; // already migrated
		const isBlank = (child) => child.type === 'JSXText' && child.value.trim() === '';
		const kids = (el.children || []).filter((child) => !isBlank(child));

		let trigger = null;
		if (kids.length === 1 && kids[0].type === 'JSXExpressionContainer') {
			trigger = kids[0].expression;
		} else if (kids.length === 1 && kids[0].type === 'JSXElement') {
			trigger = kids[0];
		} else if (kids.length > 0) {
			trigger = j.jsxFragment(j.jsxOpeningFragment(), j.jsxClosingFragment(), el.children);
		}

		const contentAttr = getAttr(opening, 'content');
		let content = [];
		if (contentAttr) {
			const expr = valueExpr(contentAttr);
			if (expr.type === 'JSXElement' || expr.type === 'JSXFragment') content = [expr];
			else if (isStringLiteral(expr) && !/[{}<>]/.test(expr.value))
				content = [j.jsxText(expr.value)];
			else content = [j.jsxExpressionContainer(expr)];
			removeAttr(opening, 'content');
		}

		if (trigger) {
			opening.attributes.unshift(
				j.jsxAttribute(j.jsxIdentifier('trigger'), j.jsxExpressionContainer(trigger)),
			);
		}
		el.children = content;
		if (content.length > 0 && opening.selfClosing) {
			opening.selfClosing = false;
			el.closingElement = j.jsxClosingElement(j.jsxIdentifier(opening.name.name));
		}
		markChanged();
	}

	function migratePopper(opening, path) {
		const placement = getAttr(opening, 'placement');
		if (placement && isFalseExpr(valueExpr(placement))) {
			removeAttr(opening, 'placement');
			markChanged();
		} else {
			migratePlacement(opening, path, 'placement', 'position', 'align');
		}
		migratePopperOutside(opening);
	}

	function migratePopperOutside(opening) {
		const outside = getAttr(opening, 'onClickOutside');
		if (outside) {
			const handler = valueExpr(outside);
			const usesOpen =
				(handler.type === 'Identifier' && handler.name === 'open') ||
				j(handler).find(j.Identifier, { name: 'open' }).size() > 0;
			const param = j.identifier(usesOpen ? 'nextOpen' : 'open');
			const body = j.logicalExpression(
				'&&',
				j.unaryExpression('!', j.identifier(param.name)),
				j.callExpression(handler, []),
			);
			replaceAttr(
				opening,
				'onClickOutside',
				j.jsxAttribute(
					j.jsxIdentifier('onOpenChange'),
					j.jsxExpressionContainer(j.arrowFunctionExpression([param], body)),
				),
			);
			markChanged();
		}
	}

	/**
	 * Old Modal / Dialog were rendered by the parent when needed: `<Modal>` -> `<Modal.Inline>`
	 * (Modal.Inline is always rendered, there is no state API to migrate).
	 * Modals which already use `isOpen` / `trigger` are migrated.
	 */
	function migrateModalInline(el, opening, canonical) {
		if (getAttr(opening, 'isOpen') || getAttr(opening, 'trigger')) return;
		const objectName =
			canonical === 'Dialog' ? rules.COMPONENT_RENAMES.Dialog : bindingLocal('Modal');
		if (!objectName) return;
		const inline = () =>
			j.jsxMemberExpression(j.jsxIdentifier(objectName), j.jsxIdentifier('Inline'));
		opening.name = inline();
		if (el.closingElement) el.closingElement.name = inline();
		markChanged();
	}

	/** Collapsible `icon` / `sideIcon` -> `endIcon` */
	function migrateCollapsibleIcons(opening, path) {
		for (const name of ['icon', 'sideIcon']) {
			const attr = getAttr(opening, name);
			if (!attr) continue;
			if (getAttr(opening, 'endIcon')) {
				addTodo(
					path,
					`Collapsible: \`${name}\` -> \`endIcon\`, but \`endIcon\` is already set; merge by hand.`,
				);
				continue;
			}
			attr.name = j.jsxIdentifier('endIcon');
			markChanged();
		}
	}

	/** MenuBar.Item `displayText` -> children */
	function migrateMenuItemText(el, opening, path) {
		const attr = getAttr(opening, 'displayText');
		if (!attr) return;
		const hasChildren = (el.children || []).some(
			(child) => !(child.type === 'JSXText' && child.value.trim() === ''),
		);
		if (hasChildren) {
			addTodo(path, 'MenuBar.Item: `displayText` -> children, but the item already has children.');
			return;
		}
		const expr = valueExpr(attr);
		const text =
			isStringLiteral(expr) && !/[{}<>]/.test(expr.value)
				? j.jsxText(expr.value)
				: j.jsxExpressionContainer(expr);
		removeAttr(opening, 'displayText');
		const name = opening.name;
		el.children = [text];
		opening.selfClosing = false;
		el.closingElement = j.jsxClosingElement(
			name.type === 'JSXMemberExpression'
				? j.jsxMemberExpression(
						j.jsxIdentifier(name.object.name),
						j.jsxIdentifier(name.property.name),
					)
				: j.jsxIdentifier(name.name),
		);
		markChanged();
	}

	/** `color="default"` -> `color="primary"` (also inside conditional expressions) */
	function migrateDefaultColor(opening) {
		const attr = getAttr(opening, 'color');
		if (!attr?.value) return;
		if (isStringLiteral(attr.value)) {
			if (attr.value.value === 'default') {
				replaceAttr(opening, 'color', jsxStringAttr('color', 'primary'));
				markChanged();
			}
			return;
		}
		if (attr.value.type !== 'JSXExpressionContainer') return;
		const replaced = [];
		j(attr.value.expression)
			.find(j.Literal)
			.forEach((literal) => {
				if (literal.node.value === 'default') replaced.push(literal);
			});
		j(attr.value.expression)
			.find(j.StringLiteral)
			.forEach((literal) => {
				if (literal.node.value === 'default') replaced.push(literal);
			});
		if (isStringLiteral(attr.value.expression) && attr.value.expression.value === 'default') {
			attr.value.expression = rawString('primary', quote);
			markChanged();
			return;
		}
		for (const literal of replaced) {
			literal.replace(rawString('primary', quote));
			markChanged();
		}
	}

	/** MenuBar.Dropdown.MenuItem / MenuItemToggle -> MenuBar.Item */
	function renameMenuBarItem(el, opening) {
		const rename = (name) => {
			if (name.type !== 'JSXMemberExpression') return;
			let root = name;
			while (root.object.type === 'JSXMemberExpression') root = root.object;
			const owner = j.jsxIdentifier(root.object.name);
			name.object = owner;
			name.property = j.jsxIdentifier('Item');
		};
		rename(opening.name);
		if (el.closingElement) rename(el.closingElement.name);
		markChanged();
	}

	/** <Dialog.Button> -> <Button> (adds the import when needed). */
	function migrateDialogButton(path, el, opening) {
		let local = null;
		for (const [name, imported] of bindings) {
			if (imported === 'Button') local = name;
		}
		if (!local) {
			const owner = opening.name.object.name;
			const decl = bindingDecls.get(owner);
			const taken = [
				...root.find(j.Identifier, { name: 'Button' }).paths(),
				...root.find(j.JSXIdentifier, { name: 'Button' }).paths(),
			].some((p) => {
				const parent = p.parent.node;
				const isProperty =
					['JSXMemberExpression', 'MemberExpression'].includes(parent.type) &&
					parent.property === p.node;
				return !isProperty && parent.type !== 'ImportSpecifier';
			});
			if (taken || !decl) {
				addTodo(path, 'Dialog.Button -> <Button>: could not add the import automatically.');
				return;
			}
			decl.specifiers.push(j.importSpecifier(j.identifier('Button')));
			bindings.set('Button', 'Button');
			bindingDecls.set('Button', decl);
			local = 'Button';
		}
		opening.name = j.jsxIdentifier(local);
		if (el.closingElement) el.closingElement.name = j.jsxIdentifier(local);
		markChanged();
	}

	/** Renames the JSX tag of a component that is replaced (Flex -> Stack, Flex.Item -> Stack.Item). */
	function renameTag(el, canonical) {
		const base = canonical.split('.')[0];
		const to = rules.COMPONENT_RENAMES[base];
		if (!to) return;
		const rename = (name) => {
			if (name.type === 'JSXIdentifier' && name.name === bindingLocal(base)) name.name = to;
			else if (
				name.type === 'JSXMemberExpression' &&
				name.object.type === 'JSXIdentifier' &&
				name.object.name === bindingLocal(base)
			) {
				name.object.name = to;
			}
		};
		rename(el.openingElement.name);
		if (el.closingElement) rename(el.closingElement.name);
		markChanged();
	}

	/** Local name an (unaliased) component is imported under, or null when it is aliased. */
	function bindingLocal(base) {
		return bindings.has(base) && bindings.get(base) === base ? base : null;
	}

	/** <Button content="x" /> -> <Button>x</Button> */
	function migrateContent(path, canonical) {
		const el = path.node;
		const opening = el.openingElement;
		const attr = getAttr(opening, 'content');
		if (!attr) return;
		const hasChildren = (el.children || []).some((c) => !(c.type === 'JSXText' && !c.value.trim()));
		if (hasChildren) {
			addTodo(path, `${canonical}: \`content\` was removed, but the element already has children.`);
			return;
		}
		const expr = valueExpr(attr);
		removeAttr(opening, 'content');
		setSingleChild(el, opening, expr);
		markChanged();
	}

	/** Replaces the children of an element with a single child (text when it is safe, else `{expr}`). */
	function setSingleChild(el, opening, expr) {
		let child;
		if (isStringLiteral(expr) && !/[{}<>&]|^\s|\s$|\n/.test(expr.value))
			child = j.jsxText(expr.value);
		else child = j.jsxExpressionContainer(asJsExpr(expr));
		opening.selfClosing = false;
		el.closingElement = j.jsxClosingElement(cloneName(opening.name));
		el.children = [child];
	}

	/** Identifiers, literals and member chains: cheap and side-effect free, so safe to evaluate twice. */
	function isSimpleExpr(e) {
		if (!e) return false;
		if (e.type === 'Identifier' || e.type === 'ThisExpression') return true;
		if (
			isStringLiteral(e) ||
			e.type === 'NumericLiteral' ||
			e.type === 'BooleanLiteral' ||
			e.type === 'NullLiteral'
		) {
			return true;
		}
		if (e.type === 'MemberExpression' || e.type === 'OptionalMemberExpression') {
			const propertyOk = e.computed ? isSimpleExpr(e.property) : e.property.type === 'Identifier';
			return propertyOk && isSimpleExpr(e.object);
		}
		return false;
	}

	/** Fresh copy of a simple expression, so a node is never shared between two places of the AST. */
	function cloneSimple(e) {
		switch (e.type) {
			case 'Identifier':
				return j.identifier(e.name);
			case 'ThisExpression':
				return j.thisExpression();
			case 'NumericLiteral':
				return j.numericLiteral(e.value);
			case 'BooleanLiteral':
				return j.booleanLiteral(e.value);
			case 'NullLiteral':
				return j.nullLiteral();
			case 'MemberExpression':
				return j.memberExpression(cloneSimple(e.object), cloneSimple(e.property), e.computed);
			case 'OptionalMemberExpression':
				return j.optionalMemberExpression(
					cloneSimple(e.object),
					cloneSimple(e.property),
					e.computed,
					e.optional,
				);
			default:
				return isStringLiteral(e) ? rawString(e.value, quote) : e;
		}
	}

	function objectOf(entries) {
		return j.objectExpression(
			entries.map(([key, expr]) => j.objectProperty(j.identifier(key), asJsExpr(expr))),
		);
	}

	/** `test ? value : undefined` */
	function orUndefined(test, value) {
		return j.conditionalExpression(test, value, j.identifier('undefined'));
	}

	/** `!test`, simplified for `!x` and comparisons. */
	function negate(test) {
		if (test.type === 'UnaryExpression' && test.operator === '!') return test.argument;
		const flips = { '===': '!==', '!==': '===', '==': '!=', '!=': '==' };
		if (test.type === 'BinaryExpression' && flips[test.operator]) {
			return j.binaryExpression(flips[test.operator], test.left, test.right);
		}
		return j.unaryExpression('!', test);
	}

	/** <Button color="transparent"> -> <Button variant="transparent"> */
	function migrateTransparent(opening, canonical, path) {
		const attr = getAttr(opening, 'color');
		if (!attr) return;
		const expr = valueExpr(attr);
		if (isStringLiteral(expr)) {
			if (expr.value !== 'transparent') return;
			if (canonical === 'Button.Checkbox') {
				removeAttr(opening, 'color'); // Button.Checkbox is transparent by default
				markChanged();
				return;
			}
			if (getAttr(opening, 'variant')) {
				addTodo(path, `${canonical}: has color="transparent" and a \`variant\`; merge by hand.`);
				return;
			}
			replaceAttr(opening, 'color', jsxStringAttr('variant', 'transparent'));
			markChanged();
			return;
		}
		const mentionsTransparent =
			j(expr).find(j.StringLiteral, { value: 'transparent' }).size() > 0 ||
			j(expr).find(j.Literal, { value: 'transparent' }).size() > 0;
		if (!mentionsTransparent) return;
		// cond ? 'good' : 'transparent'  ->  color={cond && 'good'} variant="transparent"
		const isTransparent = (node) => isStringLiteral(node) && node.value === 'transparent';
		if (
			expr.type === 'ConditionalExpression' &&
			(canonical === 'Button.Checkbox' || !getAttr(opening, 'variant'))
		) {
			let test = null;
			let value = null;
			if (isTransparent(expr.alternate) && !isTransparent(expr.consequent)) {
				test = expr.test;
				value = expr.consequent;
			} else if (isTransparent(expr.consequent) && !isTransparent(expr.alternate)) {
				test = negate(expr.test);
				value = expr.alternate;
			}
			if (test) {
				const index = opening.attributes.indexOf(attr);
				const newAttrs = [makeAttr('color', j.logicalExpression('&&', test, asJsExpr(value)))];
				// Button.Checkbox is transparent by default and has no `variant`
				if (canonical !== 'Button.Checkbox') newAttrs.push(jsxStringAttr('variant', 'transparent'));
				opening.attributes.splice(index, 1, ...newAttrs);
				markChanged();
				return;
			}
		}
		addTodo(
			path,
			`${canonical}: dynamic \`color\` contains "transparent"; use variant="transparent" instead.`,
		);
	}

	/** <LabeledList.Divider /> -> <Divider /> (adds the import when needed). */
	function migrateLabeledListDivider(path, el, opening) {
		const owner = opening.name.object.name; // local name of LabeledList
		let local = null;
		for (const [name, imported] of bindings) {
			if (imported === 'Divider') local = name;
		}
		if (!local) {
			const isMemberProperty = (p) => {
				const parent = p.parent.node;
				return (
					['JSXMemberExpression', 'MemberExpression', 'OptionalMemberExpression'].includes(
						parent.type,
					) &&
					parent.property === p.node &&
					!parent.computed
				);
			};
			const taken = [
				...root.find(j.Identifier, { name: 'Divider' }).paths(),
				...root.find(j.JSXIdentifier, { name: 'Divider' }).paths(),
			].some((p) => !isMemberProperty(p) && p.parent.node.type !== 'ImportSpecifier');
			const decl = bindingDecls.get(owner);
			if (taken || !decl) {
				addTodo(
					path,
					'LabeledList.Divider -> <Divider />: could not add the import automatically.',
				);
				return;
			}
			decl.specifiers.push(j.importSpecifier(j.identifier('Divider')));
			bindings.set('Divider', 'Divider');
			bindingDecls.set('Divider', decl);
			local = 'Divider';
		}
		opening.name = j.jsxIdentifier(local);
		if (el.closingElement) el.closingElement.name = j.jsxIdentifier(local);
		if (getAttr(opening, 'size')) {
			removeAttr(opening, 'size');
			addTodo(
				path,
				'LabeledList.Divider `size` was spacing around the line; Divider `size` is line thickness. Re-add spacing if needed.',
			);
		}
		markChanged();
	}

	/** ImageButton: dm* props, asset/assetSize and title/children. */
	function migrateImageButton(path, el, opening) {
		migrateImageButtonDm(path, opening);
		migrateImageButtonAsset(opening);
		migrateImageButtonTitle(path, el, opening);
	}

	/** dmIcon + dmIconState + dmDirection + dmFallback -> dmIcon={{ icon, icon_state, direction, fallback }} */
	function migrateImageButtonDm(path, opening) {
		const names = ['dmIcon', 'dmIconState', 'dmDirection', 'dmFallback'];
		if (!names.some((n) => getAttr(opening, n))) return;
		const iconAttr = getAttr(opening, 'dmIcon');
		const stateAttr = getAttr(opening, 'dmIconState');
		if (!iconAttr || !stateAttr) {
			addTodo(
				path,
				'ImageButton: dm* props are now `dmIcon={{ icon, icon_state, direction, fallback }}` (both icon and state are required).',
			);
			return;
		}
		const icon = valueExpr(iconAttr);
		const state = valueExpr(stateAttr);
		if (icon.type === 'ObjectExpression') return; // already migrated
		const literals = isStringLiteral(icon) && isStringLiteral(state);
		if (!literals && !(isSimpleExpr(icon) && isSimpleExpr(state))) {
			addTodo(
				path,
				'ImageButton: complex dm* expressions; migrate to `dmIcon={{ icon, icon_state }}` by hand.',
			);
			return;
		}
		const entries = [
			['icon', icon],
			['icon_state', state],
		];
		const direction = getAttr(opening, 'dmDirection');
		const fallback = getAttr(opening, 'dmFallback');
		if (direction) entries.push(['direction', valueExpr(direction)]);
		if (fallback) entries.push(['fallback', valueExpr(fallback)]);
		const object = objectOf(entries);
		// core only rendered DmIcon when both values were truthy; keep that for dynamic values
		const value = literals
			? object
			: orUndefined(j.logicalExpression('&&', cloneSimple(icon), cloneSimple(state)), object);
		replaceAttr(opening, 'dmIcon', makeAttr('dmIcon', value));
		for (const n of names.slice(1)) removeAttr(opening, n);
		markChanged();
	}

	/** asset + assetSize -> asset  */
	function migrateImageButtonAsset(opening) {
		const sizeAttr = getAttr(opening, 'assetSize');
		if (!sizeAttr) return;

		removeAttr(opening, 'assetSize');
		markChanged();
	}

	/**
	 * Fluid ImageButton: `title` + children -> children (the bold title) + `description`
	 * (the former children). Without `fluid` the title was never rendered.
	 */
	function migrateImageButtonTitle(path, el, opening) {
		const titleAttr = getAttr(opening, 'title');
		if (!titleAttr) return;
		const fluidAttr = getAttr(opening, 'fluid');
		const fluidValue = fluidAttr ? valueExpr(fluidAttr) : null;
		if (fluidValue && !isTrueExpr(fluidValue) && !isFalseExpr(fluidValue)) {
			addTodo(
				path,
				'ImageButton: `title` with dynamic `fluid`; in fluid mode title is now the children and the old children are `description`.',
			);
			return;
		}
		const title = valueExpr(titleAttr);
		if (!fluidValue || isFalseExpr(fluidValue)) {
			removeAttr(opening, 'title'); // without fluid the title was never rendered
			markChanged();
			return;
		}

		// the former children become `description`; only unambiguous shapes are moved
		// (recast does not preserve whitespace in moved mixed text/element content)
		const meaningful = (el.children || []).filter(
			(c) => !(c.type === 'JSXText' && !c.value.trim()),
		);
		let description = null;
		if (meaningful.length > 1) {
			addTodo(
				path,
				'ImageButton: `title` + mixed children; title is now the children, old children go to `description`.',
			);
			return;
		}
		if (meaningful.length === 1) {
			const only = meaningful[0];
			if (only.type === 'JSXText' && !/&/.test(only.value)) {
				description = j.stringLiteral(only.value.replace(/\s+/g, ' ').trim());
			} else if (
				only.type === 'JSXExpressionContainer' &&
				only.expression.type !== 'JSXEmptyExpression'
			) {
				description = only.expression;
			} else if (only.type === 'JSXElement' || only.type === 'JSXFragment') {
				description = only;
			} else {
				addTodo(
					path,
					'ImageButton: `title` + children; title is now the children, old children go to `description`.',
				);
				return;
			}
		}
		removeAttr(opening, 'title');
		if (description) opening.attributes.push(makeAttr('description', description));
		setSingleChild(el, opening, title);
		markChanged();
	}

	root.find(j.JSXElement).forEach((path) => {
		try {
			migrateElement(path);
		} catch (error) {
			// never skip the whole file because of one element
			addTodo(path, `migration failed for this element (${error.message}); migrate it by hand.`);
		}
	});

	function migrateElement(path) {
		const el = path.node;
		const opening = el.openingElement;
		const canonical = resolveName(opening.name);
		if (!canonical) return;
		const base = canonical.split('.')[0];

		// removed components used in JSX
		if (rules.REMOVED_COMPONENTS[base]) {
			addTodo(path, `${base}: ${rules.REMOVED_COMPONENTS[base]}`);
		}

		// whole-element notes
		if (rules.ELEMENT_TODOS[canonical]) addTodo(path, rules.ELEMENT_TODOS[canonical]);

		// simple renames
		const renames = rules.PROP_RENAMES[canonical];
		if (renames) {
			for (const [from, to] of Object.entries(renames)) {
				const attr = getAttr(opening, from);
				if (attr) {
					attr.name = j.jsxIdentifier(to);
					markChanged();
				}
			}
		}

		// props that were simply dropped
		const removable = [
			...(rules.PROP_REMOVE[canonical] || []),
			...(rules.BUTTON_FAMILY.includes(canonical) ? rules.PROP_REMOVE.Button : []),
		];
		for (const prop of removable) {
			if (getAttr(opening, prop)) {
				removeAttr(opening, prop);
				markChanged();
			}
		}
		migrateDefaultColor(opening);
		if (canonical === 'Dropdown') migrateDropdownFluid(opening, path);
		if (canonical === 'NumberInput') {
			const width = getAttr(opening, 'width');
			const widthExpr = width && valueExpr(width);
			if (isStringLiteral(widthExpr) && widthExpr.value === '100%') {
				replaceAttr(opening, 'width', j.jsxAttribute(j.jsxIdentifier('fluid')));
				markChanged();
			}
		}
		if (canonical === 'Dialog') {
			if (getAttr(opening, 'onClose')) {
				removeAttr(opening, 'onClose');
				addTodo(path, 'Dialog: `onClose` prop was removed, check the UI.');
				markChanged();
			}
		}
		if (canonical === 'Tooltip') migratePlacement(opening, path, 'position', 'position', 'align');
		if (rules.BUTTON_FAMILY.includes(canonical) && getAttr(opening, 'tooltipPosition')) {
			migratePlacement(opening, path, 'tooltipPosition', 'tooltipPosition', 'tooltipAlign');
		}
		if (canonical === 'Collapsible') migrateCollapsibleIcons(opening, path);
		if (canonical === 'Popper' || canonical === 'Floating') {
			swapPopupSlots(el, opening);
			migratePopper(opening, path);
		}
		if (rules.MENUBAR_ITEMS.includes(canonical)) renameMenuBarItem(el, opening);
		if (rules.MENUBAR_ITEMS.includes(canonical) || canonical === 'MenuBar.Item') {
			migrateMenuItemText(el, opening, path);
		}
		if (canonical === 'Dialog.Button') migrateDialogButton(path, el, opening);
		const modalProps = canonical === 'Modal' || canonical === 'Dialog';

		// component specific migrations
		if (canonical === 'Icon') migrateSpin(opening, 'spin', 'animation');
		if (canonical === 'Image') migrateFixBlur(opening);
		if (rules.BUTTON_FAMILY.includes(canonical)) {
			migrateButtonIcon(opening, canonical, path);
			migrateContent(path, canonical);
			migrateTransparent(opening, canonical, path);
		}
		if (canonical === 'ImageButton') migrateImageButton(path, el, opening);
		if (canonical === 'LabeledList.Divider') migrateLabeledListDivider(path, el, opening);
		if (canonical === 'Tabs.Tab') migrateIconObject(opening);
		if (canonical === 'Dropdown') {
			migrateIconObject(opening);
			checkDropdownMenuWidth(opening, path);
		}
		if (canonical === 'Knob' || canonical === 'Slider')
			migrateOnChangeOrder(opening, canonical, path);

		// props we cannot migrate -> TODO
		const todos =
			rules.PROP_TODOS[canonical] ||
			(rules.BUTTON_FAMILY.includes(canonical) ? rules.PROP_TODOS.Button : null);
		if (todos) {
			for (const [prop, message] of Object.entries(todos)) {
				if (message && getAttr(opening, prop)) addTodo(path, message);
			}
		}

		if (modalProps) migrateModalInline(el, opening, canonical);
		renameTag(el, canonical);
	}

	applyPendingRenames();
	renameReferences();

	if (!changed) return undefined;
	api.report(`${file.path}: ${report.auto} change(s), ${report.todo} TODO(s)`);
	return root.toSource({ quote });
};

/** Cheap pre-check: does any import/require specifier match an extra component source? */
function importsFromExtraSource(source, extraSources) {
	if (!extraSources.length) return false;
	const re = /(?:\bfrom|\bimport|\brequire\()\s*\(?\s*['"]([^'"]+)['"]/g;
	for (const match of source.matchAll(re)) {
		if (extraSources.some((x) => x.test(match[1]))) return true;
	}
	return false;
}

function pickParser(jscodeshift, filePath) {
	if (/\.tsx$/.test(filePath)) return jscodeshift.withParser('tsx');
	if (/\.ts$/.test(filePath)) return jscodeshift.withParser('ts');
	return jscodeshift.withParser('babel');
}

/** Quote style used by the file's own imports (TGUI code is single-quoted). */
function detectQuote(j, root) {
	let q = 'single';
	const first = root.find(j.ImportDeclaration).paths()[0];
	const src = first?.node.source;
	const raw = src && (src.extra?.raw || src.raw);
	if (raw && raw[0] === '"') q = 'double';
	return q;
}

module.exports.parser = 'tsx';
