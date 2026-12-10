---
title: Customize Theme
order: 3
group:
  title: Guide
  order: 1
---

Theming is implemented entirely with CSS variables; no styles are generated at runtime. Variable names map one-to-one to the Design Tokens of Antdv Next: `colorPrimary` maps to `--am-color-primary`, `fontSizeLG` maps to `--am-font-size-lg`.

Click the palette in the top-right corner of the page to switch the primary color, border radius and algorithm in real time; the simulator on the right updates in sync.

## Use ConfigProvider {#config-provider}

The usage is the same as on PC:

```vue
<script setup lang="ts">
import { theme } from '@antdv-next/mobile'
</script>

<template>
  <am-config-provider
    :theme="{
      algorithm: theme.darkAlgorithm,
      token: { colorPrimary: '#00b96b', borderRadius: 12 },
      components: { Button: { height: 44 } },
    }"
  >
    <App />
  </am-config-provider>
</template>
```

| Field | Description | Type |
| --- | --- | --- |
| algorithm | Theme algorithm; pass an array to combine several | `theme.defaultAlgorithm \| theme.darkAlgorithm \| theme.compactAlgorithm` or `'default' \| 'dark' \| 'compact'` |
| token | Global tokens, with the same keys as Antdv Next | `AliasToken` |
| components | Component tokens; `{ Button: { height: 44 } }` is written as `--am-button-height: 44px` | `Record<string, ComponentToken>` |
| inherit | Whether to inherit the theme of the parent ConfigProvider | `boolean`, default `true` |

`ConfigProvider` can be nested; the inner one only needs to declare the differences. Popups mounted to `body` (Popup, Modal, Picker, etc.) automatically carry the theme of their `ConfigProvider`.

## Global switching {#global}

If you want the page background, `body` and all content to switch together, use `applyTheme` to write the theme onto `<html>`:

```ts
import { applyTheme, theme } from '@antdv-next/mobile'

// Switch to dark + a green primary color; the return value reverts it
const revert = applyTheme({
  algorithm: theme.darkAlgorithm,
  token: { colorPrimary: '#00b96b' },
})
```

You can also switch the algorithm with an attribute, without writing any JS:

```html
<html data-am-theme="dark compact"></html>
```

## Override CSS variables directly {#css-variables}

```css
:root {
  --am-color-primary: #7c3aed;
  --am-border-radius: 12px;
  --am-control-height: 44px;
}

/* Only affects the buttons inside a certain area */
.checkout .am-button {
  --am-button-height: 52px;
  --am-button-border-radius: 26px;
}
```

Variables come in two layers:

- **Seed variables**: `--am-color-primary`, `--am-color-text-base`, `--am-font-size` and so on, which hold direct values.
- **Derived variables**: `--am-color-primary-bg`, `--am-color-text-secondary`, `--am-color-border` and so on, which are computed from the seed variables with `color-mix()`.

So changing just `--am-color-primary` also changes the pressed state, the light background and the border color.

> Derived variables are computed on `:root` and on every `ConfigProvider`. If you override a seed variable on an ordinary element and want the derived colors to follow, add the `am-theme` class to it, or simply use `ConfigProvider`.

## Common variables {#tokens}

| Variable | Token | Default |
| --- | --- | --- |
| `--am-color-primary` | colorPrimary | `#1677ff` |
| `--am-color-success` | colorSuccess | `#52c41a` |
| `--am-color-warning` | colorWarning | `#faad14` |
| `--am-color-error` | colorError | `#ff4d4f` |
| `--am-color-text-base` | colorTextBase | `#000` |
| `--am-color-bg-base` | colorBgBase | `#fff` |
| `--am-color-text` | colorText | Text color 88% |
| `--am-color-text-secondary` | colorTextSecondary | Text color 65% |
| `--am-color-bg-container` | colorBgContainer | Container background |
| `--am-color-bg-layout` | colorBgLayout | Page background |
| `--am-color-border` | colorBorder | Border color |
| `--am-font-size` | fontSize | `14px` |
| `--am-control-height` | controlHeight | `40px` |
| `--am-border-radius` | borderRadius | `8px` |
| `--am-padding` | padding | `16px` |
| `--am-unit` | unit | `1px`, see [Design Adaptation](/docs/adaptation) |

See `style/tokens.css` in the source for the full list. The variables of each component are listed in the "Design Token" section of its documentation.

## Global tokens compared with antdv-next {#pc-tokens}

Global tokens share their names and meaning with antdv-next (`colorPrimary` ↔ `--am-color-primary`). Of the 237 global tokens of antdv-next (preset palettes excluded) 165 are available; the other 72 belong to PC interactions or to the CSS-in-JS internals and are not provided:

| Category | Token | Reason |
| --- | --- | --- |
| Hover (21) | `color*Hover` (except `colorPrimaryHover`, `colorSuccessHover`, `colorWarningHover`, `colorErrorHover`, `colorErrorBgHover`, `colorPrimaryBgHover`, `colorPrimaryBorderHover`, `colorIconHover`), `controlItemBgHover`, `controlItemBgActiveHover`, `linkHoverDecoration` | A touch screen has no hover; press feedback uses `*Active` |
| Focus outline (8) | `focusOutline`, `controlOutline`, `controlOutlineWidth`, `colorWarningOutline`, `colorErrorOutline`, `lineWidthFocus`, `linkFocusDecoration`, `controlTmpOutline` | A focused field only changes its border color |
| Breakpoints (20) | `screenXS` ~ `screenXXXLMin` | The library scales as a whole from a 375 design, see [Adaptation](/docs/adaptation) |
| Derivation seeds (4) | `sizeUnit`, `sizeStep`, `motionUnit`, `motionBase` | Replaced by `unit` / `designWidth` and `motionDuration*` |
| Internals (19) | `wireframe`, `motion`, `sizePopupArrow`, `colorShadow`, `colorBgBlur`, `fontHeight*`, `boxShadowPopoverArrow`, `dropShadowPopover`, `boxShadowCard`, `boxShadowDrawer*`, `boxShadowTabsOverflow*` | Marked internal in antdv-next or only used by the CSS-in-JS calculation |

Besides the [common variables](#tokens), these tokens aligned with antdv-next are available:

| Group | Token |
| --- | --- |
| Pressed / active colors | `colorPrimaryTextActive`, `colorSuccessTextActive`, `colorWarningTextActive`, `colorErrorTextActive`, `colorErrorBgActive`, `colorInfoActive`, `colorInfoTextActive`, `colorLinkActive`, `colorBgSolid`, `colorBgSolidActive`, `controlItemBgActive`, `controlItemBgActiveDisabled` |
| Other colors | `colorHighlight`, `colorBorderDisabled`, `colorBorderBg`, `colorWarningAffix`, `colorErrorAffix` |
| Size scale | `sizeXXS` ~ `sizeXXL` (same as `padding*` by default, they follow the compact algorithm), `marginXXL`, `paddingContentHorizontal(SM\|LG)`, `paddingContentVertical(SM\|LG)`, `controlPaddingHorizontal(SM)`, `controlInteractiveSize`, `fontSizeIcon` |
| Lines and radius | `lineWidthBold`, `borderRadiusOuter` |
| Typography | `lineHeightHeading1` ~ `lineHeightHeading5`, `linkDecoration` |
| Easings | `motionEaseInOutCirc`, `motionEaseOutBack`, `motionEaseInBack`, `motionEaseInQuint`, `motionEaseOutQuint` |
| Others | `boxShadowTertiary`, `opacityLoading`, `opacityImage` |

`--am-unit`, `--am-design-unit`, `--am-opacity-disabled`, `--am-opacity-active`, `--am-border-radius-xl`, `--am-color-black` and `--am-alpha-*` / `--am-mix-*` (the mixing ratios the dark algorithm changes) only exist on mobile.

Component tokens work the same way: `theme.components.Button.paddingInline` is written as `--am-button-padding-inline`. Numeric tokens whose name contains `zIndex`, `fontWeight` or `opacity` (`zIndexPopup`, `textFontWeight` ...) are written as plain numbers, every other number is a length on your design. The token differences of each component are listed under "Differences from PC" in its documentation.

## Read in JS {#use-token}

```ts
import { theme } from '@antdv-next/mobile'

const { token, isDark, cssVar } = theme.useToken()

cssVar('colorPrimary') // 'var(--am-color-primary)'
```
