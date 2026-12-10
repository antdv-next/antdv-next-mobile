---
title: Segmented
description: Display multiple options and allow users to select a single one.
group:
  title: Navigation
  order: 3
---

## When To Use {#when-to-use}

- Switch between 2 ~ 5 mutually exclusive options or views, such as "Day / Week / Month".
- When there are few options with short labels and all of them should always be visible.

The API is aligned with `Segmented` of Antdv Next, and the selected thumb moves with a smooth sliding animation.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/block.vue">Full width</demo>
<demo src="./demo/size.vue">Size and shape</demo>
<demo src="./demo/icon.vue">Icon</demo>
<demo src="./demo/disabled.vue">Disabled</demo>
<demo src="./demo/vertical.vue">Vertical direction</demo>
<demo src="./demo/custom.vue">Custom rendering and design tokens</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| options | Options configuration | `(string \| number \| SegmentedLabeledOption)[]` | `[]` |
| value(v-model) | The currently selected value | `string \| number` | - |
| defaultValue | The default selected value | `string \| number` | The value of the first option |
| block | Fit the width of the parent element, options share the width equally | `boolean` | `false` |
| size | Size | `'small' \| 'middle' \| 'large'` | `'middle'` |
| shape | Shape | `'default' \| 'round'` | `'default'` |
| disabled | Whether disabled | `boolean` | `false` |
| vertical | Arrange vertically | `boolean` | `false` |
| orientation | Orientation, takes precedence over `vertical` | `'horizontal' \| 'vertical'` | `'horizontal'` |
| iconRender | Custom icon, takes precedence over `option.icon` and falls back to it when nothing is returned; the same-named slot wins | `(option: SegmentedLabeledOption) => VNodeChild` | - |
| labelRender | Custom label, takes precedence over `option.label` and falls back to it when nothing is returned; the same-named slot wins | `(option: SegmentedLabeledOption) => VNodeChild` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'item' \| 'icon' \| 'label', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'item' \| 'icon' \| 'label', CSSProperties>` | - |

### SegmentedLabeledOption

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| label | Option text | `VueNode` | - |
| value | Option value | `string \| number` | - |
| icon | Option icon | `VueNode` | - |
| disabled | Whether the option is disabled | `boolean` | `false` |
| class | Option class name | `string` | - |
| ~~className~~ | Deprecated, use `class` instead | `string` | - |

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| change | Triggered when the selected option changes | `(value: string \| number) => void` |
| update:value | Triggered when the selected option changes, used by `v-model:value` | `(value: string \| number) => void` |

### Slots {#slots}

| Slot | Description | Params |
| --- | --- | --- |
| iconRender | Custom icon, takes precedence over the `iconRender` prop and `option.icon` | `SegmentedLabeledOption` |
| labelRender | Custom label, takes precedence over the `labelRender` prop and `option.label` | `SegmentedLabeledOption` |

## Design Token {#design-token}

Customize through `theme.components.Segmented` of `ConfigProvider`, or by overriding the CSS variables directly.

| Token | Description | Default |
| --- | --- | --- |
| `--am-segmented-height` | Overall height | `var(--am-control-height-sm)` |
| `--am-segmented-track-padding` | Track padding | `2px` |
| `--am-segmented-font-size` | Font size | `var(--am-font-size)` |
| `--am-segmented-item-padding-inline` | Horizontal padding of an option | `var(--am-padding-sm)` |
| `--am-segmented-track-bg` | Track background color | `var(--am-color-fill-secondary)` |
| `--am-segmented-item-color` | Option text color | `var(--am-color-text-secondary)` |
| `--am-segmented-item-selected-color` | Text color of the selected option | `var(--am-color-text)` |
| `--am-segmented-item-selected-bg` | Background color of the selected thumb | `var(--am-color-bg-elevated)` |
| `--am-segmented-item-active-bg` | Background color of an option while pressed | `var(--am-color-fill-secondary)` |
| `--am-segmented-border-radius` | Track border radius | `var(--am-border-radius)` |
| `--am-segmented-item-border-radius` | Border radius of the options and the thumb | Track border radius minus the padding |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-segmented-padding` | `--am-segmented-track-padding` |
| `--am-segmented-background` | `--am-segmented-track-bg` |
| `--am-segmented-color` | `--am-segmented-item-color` |
| `--am-segmented-selected-color` | `--am-segmented-item-selected-color` |
| `--am-segmented-selected-background` | `--am-segmented-item-selected-bg` |

## Differences from PC {#diff}

- Options do not support `tooltip` and `title` (there is no hover on mobile) and have no hover state; press feedback uses `:active`.
- `name` is not supported: options are implemented with `role="radio"` elements and no native `<input type="radio">` is rendered.
- Keyboard support is limited to `Enter` selecting the focused option; arrow key navigation is not supported.
- The value type of `options` is fixed to `string | number`; no generic parameter is provided.
- `classes` / `styles` only accept the object form, not the function form, and cannot be configured globally through `ConfigProvider`; theme through `theme.components.Segmented` instead.
- `size` is `'small' | 'middle' | 'large'`; the `'medium'` alias of PC is not accepted.
- For a raw option, `iconRender` / `labelRender` receive it completed as `{ label, value }` (PC passes `value` only).
- `iconRender` takes precedence over `option.icon` (on PC `option.icon` wins).
- `className` of an option is the name used by early versions and is deprecated; use `class`, the same as PC.
- Design tokens: PC's `itemHoverColor` and `itemHoverBg` are not provided (hover is a PC interaction); `itemActiveBg` drives the pressed state; the remaining variables are mobile additions.
