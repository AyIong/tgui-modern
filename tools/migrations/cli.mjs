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
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TRANSFORM = path.join(HERE, 'from-tgui-core', 'transform.cjs');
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

	printNextSteps(options);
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
  4. Update stylesheet imports by hand: @use "~tgui-core/styles/..." -> tgui-modern styles.
`);
}
