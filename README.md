<div align="center">
  <a href="#"><img src=".github/assets/logo.svg" alt="TGUI Modern" width="300"></a>
</div>
<hr>
<div align="center">
  <a href="https://www.npmjs.com/package/tgui-modern"><img src=".github/assets/badge-npm.svg" alt="NPM"></a>
  <a href="https://www.npmjs.com/package/tgui-modern"><img src=".github/assets/badge-storybook.svg" alt="Storybook"></a>
</div>

# TGUI Modern

A collection of utilities and components for the [TGUI](https://github.com/tgstation/tgstation) framework.
This package was built as a successor to [tgui-core](https://github.com/tgstation/tgui-core), featuring expanded functionality, a refreshed design, and full removal of IE support.

> [!IMPORTANT]
> Information bellow assumes that you have a `tgui` folder in your project.\
> If you already use [tgui-core](https://github.com/tgstation/tgui-core), see [Migration](#migration) section

## Installing

1. Open terminal inside your SS13 build folder\
2. Execute:
```ps
cd ./tgui
bun add tgui-modern
```
Or just add tgui-modern dependency to your package.json

### Styles and assets

Package provides enough style exports for you to select the ones that suit your needs.\
All available items, along with their descriptions, are listed below.

| Import                                                   | Description                                                                                                                                           |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@use '~tgui-modern/styles';`                            | Contains necessary CSS variables, overrides/resets for default HTML styles.                                                                           |
| `@use '~tgui-modern/styles/components';`                 | All-in-one import for all components styles                                                                                                           |
| `@use '~tgui-modern/styles/components/<ComponentName>';` | Component-specific styles. Allows for the targeted import of component styles.                                                                        |
| `@use '~tgui-modern/styles/functions' as fn;`            | SCSS functions useful for styling. <br> Usage: `color: fn.fg(var(--some-color));` <br> Or: `--some-variable: #{fn.oklch-from(some-color, $a: 0.1)};`  |
| `@use '~tgui-modern/styles/colors';`                     | Contains an SCSS map of all available component colors. <br> For example: `colors.$base-colors`                                                       |
| `@use '~tgui-modern/styles/*';`                          | Remaining files are in the `styles` folder. This is useful if, for example, you only need to import `reset.scss`.                                     |
| `@use '~tgui-modern/fonts';`                             | Components are designed for use with the Inter and JetBrains Mono fonts.  When TGUI is compiled, these fonts will be added to the tgui/public folder. |
| `@use '~tgui-modern/fonts/fontawesome';`                 | FontAwesome 7, built manually using [fantasticon](https://github.com/tancredi/fantasticon). Includes custom TGStation icons.                          |
| `@use '~tgui-modern/assets/<asset-name>';`               | Various assets that may come in handy for interfaces and are also used in themes. <br> They can also be imported directly within the interface itself |

### Usage

You can use these components just like any other React components.\
Hovering over a component name will display its documentation (tested only in VS Code).

```tsx
import { Button } from 'tgui-modern/components';
import { Button } from 'tgui-modern/components';
import { useFuzzySearch } from 'tgui-modern/hooks';

const { query, setQuery, results } = useFuzzySearch({ searchArray, getSearchString });
<Button>Click</Button>;
```

## Migration

Migration may well be the only installation method that many people will actually use.\
Since the first method would require manually editing all the interfaces,\
this section will explain how to minimize that manual effort... at least a little.

### Preparation

1. Go to tgui folder of your SS13 build.
2. Open terminal inside it.
3. Run `bun remove react react-dom tgui-core --filter *` to remove `tgui-core`, `react` and `react-dom` dependencies from everywhere.
4. Run `bun add react react-dom tgui-core tgui-modern` to add them back, but only in single instance for every workspace.
5. Run `bun install` to get dependencies.
6. Commit changes.

### Running a script

The library includes a special migration script.

1. In the same terminal, run `bunx tgui-modern migrate`.
2. Once finished, follow the instructions it gives you.

### Manual changes

Some necessary changes are not flagged by the script, the best way to handle them is described below.

#### Fonts

First of all, you need to make some changes to your builder (rspack)

1. Add new entries:
```ts
	Fonts: 'tgui-modern/fonts', // Optional. Imports Inter and JetBrains Mono
	FontAwesome: 'tgui-modern/fonts/fontawesome',
```

2. Put font assets to own folder:
```ts
const isFontChunk = (name?: string) => Boolean(name?.startsWith('Font'));
plugins: [
	new rspack.CssExtractRspackPlugin({
		filename: ({ chunk }) =>
			isFontChunk(chunk?.name) ? 'fonts/[name].css' : '[name].bundle.css',
		chunkFilename: '[name].bundle.css',
	}),
	...
]
```

3. Add new module rule:
```ts
{
	test: /\.(woff2?|ttf|eot)$/,
	type: 'asset/resource',
	generator: {
		filename: '[name][ext]',
		outputPath: 'fonts/',
	},
}
```

You need to make some changes into DM code, otherwise, new FontAwesome won't work.
Don't forget to import fontawesome in your main styles file.

1. Remove `html/font-awesome` folder.
2. Replace asset `fontawesome.dm` code with:
```dm
#ifdef TGS
/datum/asset/simple/namespaced/fontawesome
	assets = list("FontAwesome.woff2" = 'tgui/public/fonts/FontAwesome.woff2')
	parents = list("FontAwesome.css" = 'tgui/public/fonts/FontAwesome.css')

#else
/datum/asset/simple/namespaced/fontawesome
	assets = list("FontAwesome.woff2" = file("tgui/public/fonts/FontAwesome.woff2"))
	parents = list("FontAwesome.css" = file("tgui/public/fonts/FontAwesome.css"))

#endif
```

3. Replace `'html/font-awesome/css/all.min.css'` to `'tgui/public/fonts/FontAwesome.css'` everywhere.
4. Replace `"font-awesome"` to `"FontAwesome"` everywhere.
   Your build may contain other instances where FontAwesome is used\
   unfortunately, you will have to look into those yourself.

#### Layout

<details><summary>Window</summary>

```tsx
const setKitchenSink = useSetAtom(kitchenSinkAtom);
<Layout className="window" theme={theme}>
	<TitleBar
		title={title || decodeHtmlEntities(config.title)}
		status={config.status}
		devMode={() => setKitchenSink((prev) => !prev)}
		canClose={!!canClose}
		onClose={suspendStart}
		onDragStart={dragStartHandler}
	>
		{buttons}
	</TitleBar>
	<Layout.Content className={classes(showDimmer && 'dimmed', debug.debugLayout && 'debug-layout')}>
		{!suspended && children}
	</Layout.Content>
	<div className="resize-handler x" onMouseDown={resizeStartHandler(1, 0) as any} />
	<div className="resize-handler y" onMouseDown={resizeStartHandler(0, 1) as any} />
	<div className="resize-handler both" onMouseDown={resizeStartHandler(1, 1) as any} />
</Layout>;
```

</details>
<details><summary>Window.Content</summary>

```tsx
type ContentProps = Partial<{
	className: string;
	fitted: boolean;
	vertical: boolean;
}> &
	ComponentProps<typeof Box> &
	PropsWithChildren;

function WindowContent(props: ContentProps) {
	const { className, children, fitted, ...rest } = props;

	function dragStartIfAltHeld(event: React.MouseEvent<HTMLDivElement>): void {
		if (event.altKey && !mouseButtonToByond(event.button)) {
			dragStartHandler(event);
		}
	}

	return (
		<div
			className={classes('window-content', className)}
			onMouseDown={dragStartIfAltHeld}
			{...computeBoxProps(rest)}
		>
			{fitted ? children : <div className="window-padding">{children}</div>}
		</div>
	);
}
```

</details>

## Development

> [!IMPORTANT]
> Don't forget to read CONTRIBUTING.md before making changes.\
> If it present...

This project uses [bun](https://bun.sh/docs/installation) for its package manager.

1. To set up the repository: `bun install`
2. To test your changes using [Storybook](https://storybook.js.org/docs) run: `bun storybook`\
   Or just press F5 if you are using VSCode
3. To run unit tests run: `bun test`
4. To build dist folder: `bun run build:rslib`
5. To build icons: `bun run build:icons`
   If you want to add new icon, just place your SVG file to the `static/font-assets/custon`

## Testing in game

Best way to test components - in game.
It can be done easily:

1. Run `bun dev`
2. Go to `tgui` folder inside your SS13 build.
3. Open `package.json` and replace `"tgui-modern": "^x.x.x"` with `"tgui-modern": "link:tgui-modern"`
4. Run `bun install` inside `tgui` folder.
5. Run tgui dev server.
6. Enjoy.

Don't forget to revert `package.json` after you finish.

## Releasing a new version

To automagically release a new version of the tgui-modern package, simply create a [new release](https://github.com/AyIong/tgui-modern/releases/new) with the tag set to the new version you want to publish.\
Set the tag to be the commit you want to base the version off of (likely the latest, being the default).

The release workflow will take care of setting the `package.json` version, building, and publishing to npm.
