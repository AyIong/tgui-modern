# Migrations

## tgui-core → tgui-modern

```sh
npx tgui-modern migrate [paths...] [options]
```

Runs a [jscodeshift](https://github.com/facebook/jscodeshift) codemod over your project.
`paths` default to the current directory. If `jscodeshift` is not installed in the project it is
fetched through `npx` (network required).

| Option                        | Description                                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `-d`, `--dry`                 | Do not write files, only report what would change.                                                                                                                                   |
| `--print`                     | Print the resulting source (combine with `--dry`).                                                                                                                                   |
| `--ext <list>`                | Extensions to process. Default `ts,tsx,js,jsx`.                                                                                                                                      |
| `--ignore <glob>`             | Extra ignore glob, repeatable. Always ignored: `node_modules`, `dist`, `build`, `.git`.                                                                                              |
| `--component-sources <re,re>` | Regexes of local modules that re-export tgui-core components, e.g. `"^\.\.?/(.+/)?components$"`. Without this only imports straight from `tgui-core/components` are migrated in JSX. |
| `--no-todo`                   | Do not insert `TODO(tgui-modern)` comments.                                                                                                                                          |
| `--force`                     | Run even if the git working tree has uncommitted changes.                                                                                                                            |

Recommended flow:

```sh
git commit -am "before migration"
npx tgui-modern migrate src --dry        # look at the stats
npx tgui-modern migrate src
grep -rn "TODO(tgui-modern)" src         # what needs manual work
```

then replace `tgui-core` with `tgui-modern` in `package.json`, run your formatter (the codemod does
not format its output) and `tsc`. Running the command twice is safe.

### What is migrated automatically

- Every `tgui-core/*` specifier (`import`, `export … from`, `require`, `import()`,
  `jest.mock`/`vi.mock`) → `tgui-modern/*`. `tgui-core/fuzzysearch` → `tgui-modern/hooks`.
- `Flex` → `Stack` (`Flex.Item` → `Stack.Item`; `direction` is kept, `Stack` supports it).
  Note: `Stack` adds spacing between items, `Flex` did not.
- `Modal` → `Modal.Inline`, `Dialog` → `Modal.Inline` (`onEscape`, `onEnter` and `onClose` stay with a TODO: the inline modal has no close handling), `Dialog.Button` → `Button`, `Popper` → `Popup` (`children` → `trigger`, `content` → children, `placement="bottom-start"` → `position="bottom" align="start"`, `onClickOutside={fn}` → `onOpenChange={(open) => !open && fn()}`, `baseZIndex` is removed). `Floating` (tgui-modern) → `Popup` as well: `contentClasses` → `className`, `contentStyles` → `style`, `contentAutoWidth` → `autoWidth`, `handleOpen` → `isOpen`, `hoverOpen` → `openOnHover`, `placement` as for `Popper`; props `Popup` has no equivalent for are removed.
- `MenuBar.Item` `displayText` → children, `Dialog` `onClose` is removed with a TODO (check the UI), `NumberInput` `width="100%"` → `fluid`, `Tooltip` `position="bottom-start"` → `position="bottom" align="start"` (Button `tooltipPosition="top-end"` → `tooltipPosition="top" tooltipAlign="end"`), `color="default"` → `color="primary"`.
- Dropped silently: `Button` `compact`/`ellipsis`/`verticalAlignContent`, `Dropdown` `autoScroll`/`noChevron`/`over`, `Section` `scrollableHorizontal`, `MenuBar.Dropdown` `entry`, `animated` and `stepPixelSize` of `Knob`/`Slider`/`NumberInput`.
- `Dropdown fluid` → `width="100%"`, `Collapsible` `icon`/`sideIcon` → `endIcon`, `MenuBar.Dropdown.MenuItem`/`MenuItemToggle` → `MenuBar.Item`.
- `color={cond ? 'good' : 'transparent'}` → `color={cond && 'good'} variant="transparent"`.
- `LabeledList.Divider` → `<Divider />` (the import is added; `size` is dropped with a TODO because it
  meant spacing, not thickness).
- `<Button color="transparent">` → `variant="transparent"` (`Button`, `.Confirm`, `.Input`, `.File`;
  `Button.Checkbox` is transparent by default: its `color="transparent"` is just removed, and `'transparent'` branches of conditions are dropped).
- `ImageButton`: `dmIcon` + `dmIconState` (+ `dmDirection`, `dmFallback`) → `dmIcon={{ icon, icon_state, … }}`,
  `asset` + `assetSize` → `asset={{ src, size }}`, `title` + children → children + `description`
  (fluid mode). Ambiguous shapes (mixed children, dynamic `fluid`, complex expressions) get a TODO.
- `Button` family: `icon` / `iconPosition` / `iconColor` / `iconRotation` / `iconSize` / `iconSpin`
  → `startIcon` / `endIcon` (an `IconProps` object when needed); `content` → children.
- `Icon spin` → `animation="spin"`; `Image fixBlur` → `allowBlur`; `Section container_id` →
  `containerId`; `Dropdown` and `Tabs.Tab` string `icon` → `IconProps` object;
  `Button.Confirm` `confirmContent`/`confirmIcon` → `confirmedContent`/`confirmedIcon`.
- `Knob` / `Slider` inline `onChange={(event, value) => …}` → `(value, event?)`.
- `CssColor` → `CssColors`.

### What is left as `TODO(tgui-modern)`

Removed props without replacement (`Dropdown` `styledInput`/`searchInput`/…, `Section` `flexGrow`, `Knob` `unclamped`, …), changed APIs (`InfinitePlane`, `Chart.Line`,
`DraggableControl`), non-inline `onChange` handlers. See `from-tgui-core/rules.cjs` for the full list; the rules are plain
data.

### Not covered

`package.json`, lock files and stylesheets (`@use "~tgui-core/styles/…"`).

### Development

```sh
bun install
bun run test:migrations
```

Fixtures are `*.input.*` → `*.output.*` pairs; a fixture without an output must be left untouched
by the codemod. After changing rules, review the regenerated outputs by eye before committing them.

## Stylesheets (`.scss` / `.css`)

`tgui-modern migrate` also rewrites stylesheets (disable with `--no-styles`, only styles with `--styles-only`, extensions via `--style-ext`).

| What                                 | Example                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Component classes                    | `.Button` -> `.button`, `.Button__content` -> `.button-content`, `.Section__title` -> `.section-title`                                                                                                                                                                                                                                                                                         |
| Nested BEM                           | `.Button { &__content {} }` -> `.button { &-content {} }`                                                                                                                                                                                                                                                                                                                                      |
| Modifiers become state classes       | `.Button--fluid` -> `.button.fluid`, `&--fluid` -> `&.fluid`                                                                                                                                                                                                                                                                                                                                   |
| Colors                               | `.Button--color--good` -> `.button.pal-good` (also in `@each` loops with `#{...}`)                                                                                                                                                                                                                                                                                                             |
| Renamed blocks                       | `.Flex` -> `.stack`, `.RestrictedInput` -> `.input-restricted`, `.TextArea` -> `.input-textarea`, `.Layout__content` -> `.layout-content`                                                                                                                                                                                                                                                      |
| CSS variables                        | `--color-text` -> `--text-color`, `--color-primary` -> `--primary-color`, `--color-base` -> `--background-color`, `--border-radius-small` -> `--border-radius-2`, `--border-thickness-small` -> `--border-width-2`, ...                                                                                                                                                                        |
| Style entry                          | `@use '~tgui-core/styles'` -> `@use '~tgui-modern/styles'` + `@use '~tgui-modern/styles/components'` right below                                                                                                                                                                                                                                                                               |
| base / colors / reset                | `base` and `reset` are built into `tgui-modern/styles`: `@use '../base'` -> `@use '~tgui-modern/styles/functions' as fn`, `base.rem(...)` -> `fn.rem(...)`; `reset` is removed; `tgui-core/styles/colors` -> `tgui-modern/styles/colors` (`colors.fg(...)` -> `fn.fg(...)`). `base`/`reset` work for `tgui-core/styles/*` and local copies (`../base.scss`); a local `./colors` is not touched |
| Style imports                        | `@use "~tgui-core/styles/functions"` -> `tgui-modern/styles/functions`, `vars-components` -> `components`, `all-themes` -> `themes/_all-themes.scss`, `all-atomic` -> `atomic/_all-atomic.scss`, `url("tgui-core/assets/...")`                                                                                                                                                                 |
| `@extend`, `:not(.Button--disabled)` | `@extend .button`, `:not(.disabled)`                                                                                                                                                                                                                                                                                                                                                           |

SCSS functions (`fn.em`, `fn.rem`, `fn.bg`, `fn.fg`, `fn.lighten`, `fn.darken`, `fn.num`) have the same names in both packages, so only the `@use` path changes. Their results differ (OKLCH instead of HSL), check colors visually.

Anything without an equivalent is left as is, and the file gets **one** `TODO(tgui-modern)` line at the top listing it (classes, variables, tgui-core component variables like `--dropdown-menu-background`). `.NumberInput__input` rules are deleted. Local `base`/`colors`/`reset` files are not deleted; remove them yourself once nothing uses them. Limits: selectors inside `@mixin` bodies using `&__x`, class names written in JS/TSX strings (`className="Button--fluid"`) and `.sass` files are not migrated. Mapping tables: `from-tgui-core/style-rules.cjs`.
