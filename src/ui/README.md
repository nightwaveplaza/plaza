# `src/ui`: Windows 95/98 UI kit

Internal UI kit styled after Windows 95/98.

## Installation

```ts
import { plazaUi } from '@ui/index.ts';

app.use(plazaUi, { resolveIcon: getIcon });
```

The plugin registers all components globally, so `.vue` files do not import them. Icons come from the app through `resolveIcon` (`UiIconResolver`, key `UI_ICON_RESOLVER_KEY`).

## Structure

```
src/ui/
├── index.ts        # plazaUi plugin and named exports
├── types.ts        # shared types and injection keys
├── utils/          # helpers (keyboard.ts)
├── components/     # Vue components
└── styles/         # SCSS: tokens, mixins, component styles, themes
```

## Shared types

| Type | Purpose |
| --- | --- |
| `UiSpacing` | Spacing size: `none` / `xs` / `sm` / `md` (`--win-space-*` tokens) |
| `UiResizeDirection` | Window resize direction: `n`, `s`, `e`, `w`, `ne`, `nw`, `se`, `sw` |
| `UiIcon` | Icon `{ src, srcset? }` |
| `UiIconResolver` | Function `name => UiIcon \| undefined` |
| `UiSelectOption<T>` | Option for `WinSelect`: `{ value, label }` |
| `UiListBoxOption<T>` | Option for `WinListBox`: `{ value, label, disabled? }` |
| `WinTabItem`, `WinTabsContext` | Internal contract between `WinTabs` and `WinTab` (`WIN_TABS_KEY`) |

## Components

### Forms (`components/forms`)

| Component | Purpose | Main props |
| --- | --- | --- |
| `WinButton` | Command button | `primary` (default button), `block`, `compact` (omit 75px min-width), `active`, `disabled`, `icon`, `glyph` (play, stop in the button text color), `type` |
| `WinCheckbox` | Checkbox | `v-model` (boolean) |
| `WinRadio` | Radio button | `v-model`, `value`, `name`, `disabled` |
| `WinInput` | Single-line text input | `v-model`, `type`, `block`, `numeric`, `align`, `disabled`, `readonly`; exposes `focus()` |
| `WinSelect` | Drop-down list | `v-model`, `options: UiSelectOption[]`, `id`, `disabled` |
| `WinListBox` | Scrollable Win95 list box | `v-model`, `items: UiListBoxOption[]`, `id`, `ariaLabel`, `disabled`, `emptyText`; emits `select`; exposes `scrollToSelected()`, `focus()` |
| `WinField` | Label + control (label above or to the left) | `label`, `forId`, `layout` (`vertical` / `horizontal`), `labelWidth`, `stackMobile`, `mnemonic` |

### Surfaces (`components/surfaces`)

| Component | Purpose | Main props |
| --- | --- | --- |
| `WinPanel` | Raised container panel | `padding` |
| `WinGroupBox` | Titled frame for a group of related controls | `title`, `padding` |
| `WinMemo` | Sunken area for multi-line text | `padding`, `scroll` (scrolling via simplebar) |
| `WinTabs` | Tab container (renders the tab headers) | `v-model` (active tab name), `equalHeight` |
| `WinTab` | A single tab inside `WinTabs` | `name`, `label`; emits `activate` |

### Data (`components/data`)

| Component | Purpose | Main props |
| --- | --- | --- |
| `WinList` | Win95-style list / table (supports `#empty` slot outside table) | `scroll` (scrolling via simplebar) |
| `WinIcon` | Icon image with `1x`/`@2x` `srcset` and optional `pixelated` rendering | `icon`, `src`, `srcset`, `size`, `pixelated`, `alt` |
| `WinPagination` | Page navigation, emits `change(page)` | `pages`, `disabled` |
| `WinLoadingBar` | Progress indicator (running blocks) | `height` |
| `WinLoadingOverlay` | Loading overlay on top of content | `minHeight` |
| `WinSprite` | Canvas-based pixel-art sprite-sheet animation | `src`, `src2x`, `frameWidth`, `frameHeight`, `frames`, `frameDuration`, `direction` |

### Navigation (`components/navigation`)

| Component | Purpose | Main props |
| --- | --- | --- |
| `WinMenu` | Window menu bar (`File Edit View`) | none |
| `WinMenuAction` | Menu item / action inside `WinMenu` | none |
| `WinToolbar` | Compact flat horizontal toolbar (Win98 Links style) with etched bottom divider | `label` (`aria-label`) |
| `WinToolbarButton` | Inline flat toolbar button with left icon and label | `icon`, `iconSize` (default `16`), `active`, `disabled`, `type` |

### Layout (`components/layout`)

| Component | Purpose | Main props |
| --- | --- | --- |
| `WinWindowFrame` | Window frame: title, icon, minimize / maximize / close buttons. Emits `minimize`, `maximize`, `close`, `headerPointerdown` (dragging), `resizePointerdown` (resizing) | `title`, `icon`, `active`, `fillHeight`, `resizable`, `showMinimize`, `showMaximize`, `showClose` |
| `WinWindowBody` | Window body with padding and a vertical gap | `padding`, `gap`, `fillHeight` |
| `WinStack` | Vertical layout (flex column) | `gap`, `align`, `grow` |
| `WinRow` | Horizontal layout (flex row) | `gap`, `align`, `justify`, `wrap`, `equal`, `stackMobile` |
| `WinActions` | Row of dialog action buttons (OK / Cancel) | `align`, `gap`, `direction`, `rowMobile` |
| `WinStatusBar` | Status bar at the bottom of a window | none |
| `WinStatusBarCell` | Status bar cell | `grow`, `truncate` |

## Utilities

- `utils/keyboard.ts`: `allowNumbersOnly(e)` blocks non-numeric input. `WinInput` uses it with `numeric`.

## Styles (`styles/`)

- `ui.scss`: entry point.
- `_tokens.scss`, `_variables.scss`, `_mixins.scss`, `_misc.scss`: spacing tokens (`--win-space-xs/sm/md`), variables and mixins.
- `components/`: per-component styles (button, input, window, taskbar, startmenu, etc.). `taskbar` and `startmenu` have no dedicated Vue component in the kit.
- `plugins/`: styles for third-party libraries (simplebar, slider).
- `themes/`: color themes: default, contrast, contrast_2, contrast_w, desert, lilac, rainy, rose, slate, spruce.

## Usage rules

- Set spacing through `UiSpacing`, not arbitrary values. Distances follow the Windows Interface Guidelines: 10px between unrelated groups and before buttons, 6px between related controls, 4px between a label and its control.
- Keep buttons at the standard size (`min-width: 75px`) and keep their text on one line.
- Size inputs to their expected content; do not stretch them across the full width of wide dialogs.
- Do not add application dependencies to `src/ui`; pass anything needed from outside (such as icons) through plugin options or props.
