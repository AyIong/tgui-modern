#!/usr/bin/env node
/**
 * tgui-modern CLI.
 *
 *   tgui-modern migrate [paths...] [options]
 *
 * Runs the tgui-core -> tgui-modern codemod (jscodeshift) over your project.
 * Run `tgui-modern migrate --help` for the options.
 */
import { spawnSync } from 'node:child_process';
import {
	existsSync,
	readdirSync,
	readFileSync,
	statSync,
	unlinkSync,
	writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRANSFORM = path.join(HERE, 'from-tgui-core', 'transform.cjs');
const STYLES_TRANSFORM = path.join(HERE, 'from-tgui-core', 'styles.cjs');
/** Used only when jscodeshift is not installed in the project. */
const JSCODESHIFT_VERSION = '17.3.0';
const DEFAULT_IGNORES = ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.git/**'];

const HELP = `Usage: tgui-modern <command> [options]

Commands:
  migrate [paths...]   Migrate a project from tgui-core to tgui-modern

Options for "migrate":
  -d, --dry                      Do not write files, only show what would change
      --print                    Print the resulting source (useful with --dry)
      --ext <list>               File extensions to process (default: ts,tsx,js,jsx)
      --style-ext <list>         Stylesheet extensions to process (default: scss,css)
      --no-styles                Do not migrate stylesheets (class selectors, CSS
                                 variables, @use paths)
      --styles-only              Only migrate stylesheets
      --keep-style-files         Keep local base/colors/reset .scss files (by default they
                                 are deleted: they now live in tgui-modern/styles)
      --ignore <glob>            Extra glob to ignore, repeatable
                                 (default: node_modules, dist, build, .git)
      --component-sources <re>   Comma separated regexes of local modules that
                                 re-export tgui-core components, e.g. "^\\.\\.?/(.+/)?components$"
      --no-todo                  Do not insert TODO(tgui-modern) comments
      --force                    Run even if the git working tree is not clean
  -h, --help                     Show this help

paths default to the current directory.
Without jscodeshift in your project it is fetched through npx (needs network).
`;

main();

function main() {
	const [command, ...rest] = process.argv.slice(2);

	if (!command || command === '-h' || command === '--help') {
		console.log(HELP);
		return;
	}
	if (command === '-v' || command === '--version') {
		console.log(readVersion());
		return;
	}
	if (command !== 'migrate') {
		console.error(`Unknown command "${command}".\n\n${HELP}`);
		process.exit(2);
	}

	const options = parseMigrateArgs(rest);
	if (options.help) {
		console.log(HELP);
		return;
	}
	runMigrate(options);
}

function readVersion() {
	try {
		return JSON.parse(readFileSync(path.join(HERE, '..', '..', 'package.json'), 'utf8')).version;
	} catch {
		return 'unknown';
	}
}

function parseMigrateArgs(args) {
	const options = {
		dry: false,
		print: false,
		force: false,
		todo: true,
		help: false,
		ext: 'ts,tsx,js,jsx',
		styleExt: 'scss,css',
		styles: true,
		keepStyleFiles: false,
		code: true,
		ignore: [],
		componentSources: '',
		paths: [],
	};

	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		const [flag, inline] = arg.startsWith('--') && arg.includes('=') ? splitOnce(arg, '=') : [arg];
		const value = () => {
			const v = inline ?? args[++i];
			if (v === undefined) fail(`Option ${flag} needs a value.`);
			return v;
		};

		switch (flag) {
			case '-d':
			case '--dry':
				options.dry = true;
				break;
			case '--print':
				options.print = true;
				break;
			case '--force':
				options.force = true;
				break;
			case '--no-todo':
				options.todo = false;
				break;
			case '--ext':
				options.ext = value();
				break;
			case '--style-ext':
				options.styleExt = value();
				break;
			case '--no-styles':
				options.styles = false;
				break;
			case '--keep-style-files':
				options.keepStyleFiles = true;
				break;
			case '--styles-only':
				options.code = false;
				break;
			case '--ignore':
				options.ignore.push(value());
				break;
			case '--component-sources':
				options.componentSources = value();
				break;
			case '-h':
			case '--help':
				options.help = true;
				break;
			default:
				if (arg.startsWith('-')) fail(`Unknown option ${arg}.`);
				options.paths.push(arg);
		}
	}

	if (options.paths.length === 0) options.paths.push('.');
	return options;
}

function splitOnce(text, separator) {
	const index = text.indexOf(separator);
	return [text.slice(0, index), text.slice(index + separator.length)];
}

function fail(message) {
	console.error(message);
	process.exit(2);
}

function runMigrate(options) {
	if (!options.dry && !options.force && isGitTreeDirty()) {
		fail(
			'The git working tree has uncommitted changes. Commit or stash them first ' +
				'(so the migration is easy to review/revert), or pass --force.',
		);
	}

	if (options.code) runCode(options);
	if (options.styles) runStyles(options);

	printNextSteps(options);
}

function runCode(options) {
	const jscodeshiftArgs = [
		'-t',
		TRANSFORM,
		`--extensions=${options.ext}`,
		'--parser=tsx',
		...[...DEFAULT_IGNORES, ...options.ignore].map((glob) => `--ignore-pattern=${glob}`),
	];
	if (options.dry) jscodeshiftArgs.push('--dry');
	if (options.print) jscodeshiftArgs.push('--print');
	if (!options.todo) jscodeshiftArgs.push('--todo=false');
	if (options.componentSources)
		jscodeshiftArgs.push(`--componentSources=${options.componentSources}`);
	jscodeshiftArgs.push(...options.paths);

	const local = findLocalJscodeshift();
	const result = local
		? spawnSync(process.execPath, [local, ...jscodeshiftArgs], { stdio: 'inherit' })
		: runViaNpx(jscodeshiftArgs);

	if (result.error) {
		fail(`Could not start jscodeshift: ${result.error.message}`);
	}
	if (result.status !== 0) {
		process.exit(result.status ?? 1);
	}
}

/** tgui-core -> tgui-modern for .scss/.css (no jscodeshift needed). */
function runStyles(options) {
	const { migrateStyles } = createRequire(import.meta.url)(STYLES_TRANSFORM);
	const extensions = options.styleExt
		.split(',')
		.map((ext) => ext.trim().replace(/^\./, ''))
		.filter(Boolean);
	const ignores = [...DEFAULT_IGNORES, ...options.ignore].map(globToRegExp);
	const files = options.paths.flatMap((target) => collectFiles(target, extensions, ignores));

	let changedFiles = 0;
	let todos = 0;
	const obsolete = new Set();
	for (const file of files) {
		const source = readFileSync(file, 'utf8');
		if (!/tgui-core|\.[A-Z][A-Za-z]*(?:__|--)|(?:^|[^\w-])--[a-z]|\.[A-Z][a-z]+/.test(source))
			continue;
		const result = migrateStyles(source, { filePath: file, todo: options.todo });
		todos += result.todos.length;
		for (const target of result.localModules) {
			for (const candidate of localModuleCandidates(file, target)) {
				if (existsSync(candidate)) obsolete.add(candidate);
			}
		}
		if (!result.changed) continue;
		changedFiles++;
		console.log(
			`${options.dry ? 'would change' : 'changed'}: ${path.relative(process.cwd(), file)}`,
		);
		if (options.print) console.log(result.code);
		if (!options.dry) writeFileSync(file, result.code);
	}
	if (!options.keepStyleFiles) {
		for (const file of obsolete) {
			console.log(
				`${options.dry ? 'would delete' : 'deleted'}: ${path.relative(process.cwd(), file)}`,
			);
			if (!options.dry) unlinkSync(file);
		}
	}
	console.log(
		`Stylesheets: ${files.length} scanned, ${changedFiles} ${options.dry ? 'would be changed' : 'changed'}, ${todos} TODO(tgui-modern) note(s).`,
	);
}

/** Files a Sass `@use` of a local base/colors/reset can point to. */
function localModuleCandidates(fromFile, target) {
	const clean = target.replace(/\.s?css$/, '');
	const dir = path.resolve(path.dirname(fromFile), path.dirname(clean));
	const name = path.basename(clean);
	return [`${name}.scss`, `_${name}.scss`].map((file) => path.join(dir, file));
}

function collectFiles(target, extensions, ignores) {
	const result = [];
	const visit = (entry) => {
		const normalized = entry.split(path.sep).join('/');
		if (ignores.some((re) => re.test(normalized) || re.test(`${normalized}/`))) return;
		let stats;
		try {
			stats = statSync(entry);
		} catch {
			return;
		}
		if (stats.isDirectory()) {
			for (const name of readdirSync(entry)) visit(path.join(entry, name));
		} else if (extensions.some((ext) => entry.endsWith(`.${ext}`))) {
			result.push(entry);
		}
	};
	visit(target);
	return result;
}

/** Minimal glob support: `**`, `*` and `?`. */
function globToRegExp(glob) {
	const source = glob
		.replace(/[.+^${}()|[\]\\]/g, '\\$&')
		.replace(/\*\*\//g, '\uE000')
		.replace(/\*\*/g, '\uE001')
		.replace(/\*/g, '[^/]*')
		.replace(/\?/g, '[^/]')
		.replace(/\uE000/g, '(?:.*/)?')
		.replace(/\uE001/g, '.*');
	return new RegExp(`(?:^|/)${source}$`);
}

/** jscodeshift installed next to tgui-modern or in the project being migrated. */
function findLocalJscodeshift() {
	const bases = [import.meta.url, pathToFileURL(path.join(process.cwd(), 'noop.js')).href];
	for (const base of bases) {
		try {
			return createRequire(base).resolve('jscodeshift/bin/jscodeshift.js');
		} catch {
			// try the next location
		}
	}
	return null;
}

function runViaNpx(args) {
	console.log(
		`jscodeshift is not installed, running it through npx (jscodeshift@${JSCODESHIFT_VERSION})...`,
	);
	const isWindows = process.platform === 'win32';
	const npxArgs = ['--yes', `jscodeshift@${JSCODESHIFT_VERSION}`, ...args];
	// .cmd shims need a shell on Windows; quote everything for cmd.exe there.
	return spawnSync(isWindows ? 'npx.cmd' : 'npx', isWindows ? npxArgs.map(quoteForCmd) : npxArgs, {
		stdio: 'inherit',
		shell: isWindows,
	});
}

function quoteForCmd(arg) {
	return /[\s"&|<>^*]/.test(arg) ? `"${arg.replaceAll('"', '\\"')}"` : arg;
}

function isGitTreeDirty() {
	const result = spawnSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
	if (result.error || result.status !== 0) return false; // no git / not a repo: nothing to check
	return result.stdout.trim().length > 0;
}

function printNextSteps(options) {
	if (options.dry) {
		console.log('\nDry run: nothing was written. Re-run without --dry to apply.');
		return;
	}
	console.log(`
Next steps:
  1. Replace "tgui-core" with "tgui-modern" in package.json and remove tgui-core.
  2. Find what needs manual work:   grep -rn "TODO(tgui-modern)" ${options.paths.join(' ')}
  3. Run your formatter and "tsc" (the codemod does not format its output).
  4. Stylesheets: classes, CSS variables and "@use" paths were migrated${options.styles ? '' : ' (skipped: --no-styles)'}.
     tgui-modern uses OKLCH colors and different component markup, so check the result visually.
`);
}
