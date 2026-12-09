---
title: Switch
description: Used to toggle between two states.
group:
  title: Data Entry
  order: 4
---

## When To Use {#when-to-use}

- If you need to represent the switching between two states or on-off state.
- The difference between `Switch` and `Checkbox` is that `Switch` triggers a state change directly when you toggle it, while `Checkbox` is generally used for state marking, which should work in conjunction with a submit operation.

The API is aligned with `Switch` of Antdv Next: `v-model:checked`, `checkedChildren` / `unCheckedChildren`, `checkedValue` / `unCheckedValue`, `loading`. Mobile additionally provides the asynchronous `beforeChange` interceptor.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/disabled.vue">Disabled</demo>
<demo src="./demo/children.vue">Text and icon</demo>
<demo src="./demo/size.vue">Two sizes</demo>
<demo src="./demo/loading.vue">Loading</demo>
<demo src="./demo/before-change.vue">Async control</demo>
<demo src="./demo/checked-value.vue">Custom checked values</demo>
<demo src="./demo/token.vue">Custom colors</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| checked (v-model) | Whether currently checked | `boolean \| string \| number \| object` | `false` |
| defaultChecked | Whether initially checked | `boolean \| string \| number \| object` | `false` |
| value (v-model) | Alias of `checked` | `boolean \| string \| number \| object` | - |
| defaultValue | Alias of `defaultChecked` | `boolean \| string \| number \| object` | - |
| checkedValue | The value when checked | `boolean \| string \| number \| object` | `true` |
| unCheckedValue | The value when unchecked | `boolean \| string \| number \| object` | `false` |
| checkedChildren | The content shown when checked; the same-named slot takes precedence | `VueNode` | - |
| unCheckedChildren | The content shown when unchecked; the same-named slot takes precedence | `VueNode` | - |
| disabled | Whether disabled | `boolean` | `false` |
| loading | Loading state of the switch; it cannot be operated meanwhile | `boolean` | `false` |
| size | The size of the switch, follows `componentSize` of `ConfigProvider` when not set; the PC `'medium'` and the deprecated `'default'` are accepted as aliases of `'middle'` | `'middle' \| 'small'` | `'middle'` |
| beforeChange | Interceptor called before toggling, the argument is the value it is about to become (`checkedValue` / `unCheckedValue`); returning `false`, resolving `false` or rejecting cancels the toggle, and the switch enters the loading state automatically while the Promise is pending | `(checked) => boolean \| void \| Promise<boolean \| void>` | - |
| autoFocus | Get focus automatically | `boolean` | `false` |
| id | The `id` of the root node, defaults to the field id inside `Form.Item` | `string` | - |
| title | Native `title` | `string` | - |
| tabIndex | Native `tabindex` | `number` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'content' \| 'indicator', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'content' \| 'indicator', CSSProperties>` | - |

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| change | Triggered when the state changes, `checked` is always a boolean | `(checked: boolean, event: MouseEvent) => void` |
| click | Triggered when clicked (not when disabled or loading), before `beforeChange`; `checked` is the boolean state it is about to switch to | `(checked: boolean, event: MouseEvent) => void` |
| update:checked | Triggered when the state changes, used by `v-model:checked`; carries `checkedValue` / `unCheckedValue` | `(checked) => void` |
| update:value | Triggered when the state changes, used by `v-model:value`; carries `checkedValue` / `unCheckedValue` | `(checked) => void` |
| focus | Triggered when getting focus | `(event: FocusEvent) => void` |
| blur | Triggered when losing focus | `(event: FocusEvent) => void` |

### Slots {#slots}

| Slot | Description |
| --- | --- |
| checkedChildren | The content shown when checked, takes precedence over the same-named prop |
| unCheckedChildren | The content shown when unchecked, takes precedence over the same-named prop |

### Methods {#methods}

| Name | Description | Type |
| --- | --- | --- |
| focus | Get focus | `() => void` |
| blur | Remove focus | `() => void` |
| nativeElement | The root element | `HTMLButtonElement` |

## Design Token {#design-token}

Customize through `theme.components.Switch` of `ConfigProvider`, or by overriding the CSS variables directly.

| Token | Description | Default |
| --- | --- | --- |
| `--am-switch-track-height` | Switch height | `30px` (small: `22px`) |
| `--am-switch-track-height-sm` | Height of the small switch | `22px` |
| `--am-switch-track-min-width` | Minimum width of the switch | `50px` (small: `36px`) |
| `--am-switch-track-min-width-sm` | Minimum width of the small switch | `36px` |
| `--am-switch-handle-size` | Handle size | `26px` (small: `18px`) |
| `--am-switch-handle-size-sm` | Handle size of the small switch | `18px` |
| `--am-switch-track-padding` | Gap between the handle and the track | `2px` |
| `--am-switch-font-size` | Font size of the content | `var(--am-font-size-sm)` |
| `--am-switch-color` | Background color when checked | `var(--am-color-primary)` |
| `--am-switch-color-active` | Background color when checked and pressed | `var(--am-color-primary-active)` |
| `--am-switch-bg` | Background color when unchecked | `var(--am-color-text-quaternary)` |
| `--am-switch-bg-active` | Background color when unchecked and pressed | `var(--am-color-text-tertiary)` |
| `--am-switch-handle-bg` | Handle background color | `var(--am-color-white)` |
| `--am-switch-handle-shadow` | Shadow of the handle | `var(--am-box-shadow-secondary)` |
| `--am-switch-inner-min-margin` | Minimum margin of the content area (the side away from the handle) | `calc(var(--am-switch-padding) * 2 + 6px)` |
| `--am-switch-inner-max-margin` | Maximum margin of the content area (the side of the handle) | `calc(var(--am-switch-handle-size) + var(--am-switch-padding) * 2 + 2px)` |
| `--am-switch-inner-min-margin-sm` | Minimum margin of the content area of the small switch | `var(--am-switch-inner-min-margin)` |
| `--am-switch-inner-max-margin-sm` | Maximum margin of the content area of the small switch | `var(--am-switch-inner-max-margin)` |
| `--am-switch-duration` | Animation duration | `var(--am-motion-duration-mid)` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-switch-height` | `--am-switch-track-height` |
| `--am-switch-height` (small) | `--am-switch-track-height-sm` |
| `--am-switch-min-width` | `--am-switch-track-min-width` |
| `--am-switch-min-width` (small) | `--am-switch-track-min-width-sm` |
| `--am-switch-padding` | `--am-switch-track-padding` |
| `--am-switch-handle-size` (small) | `--am-switch-handle-size-sm` |

## Differences from PC {#diff}

- Adds `beforeChange` for synchronous / asynchronous confirmation before toggling; the loading state is shown automatically while waiting. `click` fires before `beforeChange` and carries the state it is about to switch to (PC reports the state after the toggle).
- Declares the `focus` and `blur` events (PC passes native listeners through, usage is the same).
- The default size is larger (30px high), and the handle stretches when pressed like the native iOS switch; there is no hover state or wave effect.
- Arrow keys do not toggle the switch, so the second argument of `change` / `click` is always a `MouseEvent` (Space / Enter are dispatched as `click` too).
- The standard `size` value is `'middle'` (library-wide); `'medium'` / `'default'` are only accepted as aliases.
- When the controlled value goes back to `undefined` the last state is kept, while PC resets to `unCheckedValue`.
- `classes` / `styles` only support the object form, not the function form; there is no `prefixCls` and no `switch` component config on `ConfigProvider`, use `theme.components.Switch` or CSS variables instead.
- Design tokens: every PC component token is covered (`trackHeight`, `handleSize`, `innerMinMargin` ..., including the `SM` ones); the remaining variables are mobile additions.
