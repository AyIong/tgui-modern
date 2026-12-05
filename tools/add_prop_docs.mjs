/**
 * NOTE
 * Script generated via Claude.
 * You can shame my lazyness
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import ts from 'typescript';

const root = resolve(process.argv[2] ?? 'dist');
const files = ts.sys.readDirectory(root, ['.d.ts']);
const program = ts.createProgram(files, {
  strict: true,
  skipLibCheck: true,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  module: ts.ModuleKind.ESNext,
});
const checker = program.getTypeChecker();
const sections = { own: '### Props', box: '### Box props' };

const isExternalNode = (node) => node.getSourceFile().fileName.includes('/node_modules/');

/** Every declaration BoxProps consists of, whatever file it lives in */
function findBoxDeclarations() {
  for (const source of program.getSourceFiles()) {
    const node = source.statements.find(
      (statement) =>
        (ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement)) &&
        statement.name.text === 'BoxProps',
    );
    if (!node) continue;
    const type = checker.getTypeAtLocation(node.name);
    return new Set(checker.getPropertiesOfType(type).flatMap((prop) => prop.declarations ?? []));
  }
  throw new Error(`BoxProps type not found in ${root}`);
}

const boxDeclarations = findBoxDeclarations();

/** Returns documentation lines grouped into own and Box props */
function describeProps(parameter, isBox) {
  const type = checker.getTypeAtLocation(parameter);
  const groups = { own: [], box: [] };

  for (const prop of checker.getPropertiesOfType(type)) {
    const declarations = (prop.declarations ?? []).filter((node) => !isExternalNode(node));
    if (!declarations.length) continue;

    // A prop redeclared by the component counts as its own
    const own = declarations.filter((node) => !boxDeclarations.has(node));
    const group = isBox || own.length ? 'own' : 'box';
    const text = (own.length ? own : declarations)
      .map((node) => ts.getTextOfJSDocComment(node.jsDoc?.at(-1)?.comment))
      .find(Boolean)
      ?.replace(/\s+/g, ' ')
      .replaceAll('*/', '*\\/');

    if (text) groups[group].push(`- \`${prop.name}\`: ${text}`);
  }
  return groups;
}

for (const source of program.getSourceFiles()) {
  if (!resolve(source.fileName).startsWith(root + sep)) continue;
  const edits = [];

  for (const node of source.statements) {
    if (!ts.isFunctionDeclaration(node) || !node.parameters.length) continue;
    const doc = node.jsDoc?.at(-1);
    if (!doc) continue;
    const comment = source.text.slice(doc.pos, doc.end);
    if (Object.values(sections).some((title) => comment.includes(title))) {
      continue;
    }
    const groups = describeProps(node.parameters[0], node.name?.text === 'Box');
    const added = Object.entries(sections)
      .filter(([group]) => groups[group].length)
      .flatMap(([group, title]) => ['', title, '', ...groups[group]])
      .map((line) => ` * ${line}`.trimEnd());
    if (!added.length) continue;

    const body = comment.replace(/\s*\*\/$/, '').replace(/^\/\*\*[ \t]*/, '/**');
    // Tags like @example must stay last, so insert before the first one
    const tag = body.search(/\n\s*\*\s*@\w/);
    const at = tag === -1 ? body.length : tag;
    const head = body.slice(0, at).replace(/(\n[ \t]*\*[ \t]*)+$/, '');
    const tail = at < body.length ? `\n *${body.slice(at)}` : '';
    const result = `${head}\n${added.join('\n')}${tail}\n */`;
    edits.push({ start: doc.pos, end: doc.end, result });
  }

  if (!edits.length) continue;
  let text = readFileSync(source.fileName, 'utf8').replace(/^﻿/, '');
  for (const { start, end, result } of edits.reverse()) {
    text = text.slice(0, start) + result + text.slice(end);
  }
  writeFileSync(source.fileName, text);
}
