---
title: Slider
description: A Slider component for displaying current value and intervals in range.
group:
  title: Data Entry
  order: 4
---

## When To Use {#when-to-use}

To input a value in a range / custom range, either continuous or discrete.

The API is aligned with the `Slider` of Antdv Next and optimized for touch: a larger handle and hit area, a value tooltip while dragging, and a horizontal slider that does not block the vertical scrolling of the page.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/range.vue">Range</demo>
<demo src="./demo/draggable-track.vue">Draggable track</demo>
<demo src="./demo/start-point.vue">Start point</demo>
<demo src="./demo/step.vue">Step and dots</demo>
<demo src="./demo/marks.vue">Marks</demo>
<demo src="./demo/tooltip.vue">Value tooltip</demo>
<demo src="./demo/event.vue">Events</demo>
<demo src="./demo/reverse.vue">Reverse</demo>
<demo src="./demo/vertical.vue">Vertical</demo>
<demo src="./demo/style-class.vue">Custom handle and component tokens</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| value | The current value, `[number, number]` when `range` (at most two handles), supports `v-model:value` | `number \| [number, number]` | - |
| defaultValue | The initial value | `number \| [number, number]` | `0 \| [0, 0]` |
| min | The minimum value | `number` | `0` |
| max | The maximum value | `number` | `100` |
| step | The step, must be greater than 0. It can be set to `null` when `marks` is not empty, then the only selectable values are `marks`, `min` and `max` | `number \| null` | `1` |
| range | Dual handle mode; an object enables it as well and configures the draggable track | `boolean` \| [RangeConfig](#rangeconfig) | `false` |
| startPoint | The start value of the selected track in single handle mode | `number` | `min` |
| disabled | Disabled state | `boolean` | `false` |
| marks | Tick marks, the key must be a `number` within the closed interval [min, max], each label can be styled individually | `Record<number, VueNode \| { style?: CSSProperties, label?: VueNode }>` | - |
| dots | Whether to show a dot for each step | `boolean` | `false` |
| included | `true` means the values are inclusive (the selected track is shown), `false` means they are independent | `boolean` | `true` |
| reverse | Reverse the axis | `boolean` | `false` |
| vertical | Vertical direction | `boolean` | `false` |
| orientation | The orientation, takes precedence over `vertical` | `'horizontal' \| 'vertical'` | `'horizontal'` |
| keyboard | Support operating the handle with the keyboard (arrow keys, Home, End) | `boolean` | `true` |
| tooltip | Value tooltip config | [TooltipConfig](#tooltipconfig) | - |
| id | The id of the first handle, set automatically inside `Form.Item` | `string` | - |
| ariaLabelForHandle | The `aria-label` of the handle, an array maps to the handles in order | `string \| string[]` | - |
| ariaLabelledByForHandle | The `aria-labelledby` of the handle | `string \| string[]` | - |
| ariaDescribedByForHandle | The `aria-describedby` of the handle | `string \| string[]` | - |
| ariaRequired | The `aria-required` of the handle | `boolean` | - |
| ariaValueTextFormatterForHandle | Returns the `aria-valuetext` of the handle, so screen readers announce the formatted value | `((value: number) => string) \| ((value: number) => string)[]` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'rail' \| 'track' \| 'handle', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'rail' \| 'track' \| 'handle', CSSProperties>` | - |

### RangeConfig

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| draggableTrack | Press the track between the two handles to drag both of them together, keeping their distance; has no effect when `included` is `false` | `boolean` | `false` |

### TooltipConfig

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| open | The tooltip is always shown when `true`; never shown when `false`; only shown while dragging when not set | `boolean` | - |
| formatter | Format the tooltip content, `null` hides the tooltip | `((value: number) => VueNode) \| null` | The raw value |

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| change | Triggered when the value changes (fires continuously while dragging) | `(value: number \| [number, number]) => void` |
| changeComplete | Triggered when the finger leaves (or the mouse / key is released), with the current value as the argument | `(value: number \| [number, number]) => void` |
| update:value | `v-model:value` update | `(value: number \| [number, number]) => void` |
| focus | Triggered when a handle gets focus | `(event: FocusEvent) => void` |
| blur | Triggered when a handle loses focus | `(event: FocusEvent) => void` |

### Slots {#slots}

| Slot | Description | Params |
| --- | --- | --- |
| mark | Custom mark content | `{ point: number, label?: any }` |
| handle | Custom handle content | `{ value: number, index: number, dragging: boolean }` |

### Methods {#methods}

| Name | Description |
| --- | --- |
| focus() | Get focus |
| blur() | Remove focus |

## Design Token {#design-token}

Customize through `theme.components.Slider` of `ConfigProvider` or by overriding the CSS variables directly.

| Token | Description | Default |
| --- | --- | --- |
| `--am-slider-rail-size` | Rail thickness | `4px` |
| `--am-slider-handle-size` | Handle size | `24px` |
| `--am-slider-dot-size` | Dot size | `8px` |
| `--am-slider-rail-bg` | Rail background color | `var(--am-color-fill-secondary)` |
| `--am-slider-track-bg` | Selected track color | `var(--am-color-primary)` |
| `--am-slider-handle-bg` | Handle background color | `var(--am-color-white)` |
| `--am-slider-handle-shadow` | Handle shadow | `0 1px 4px 0 rgb(0 0 0 / 24%), 0 0 1px 0 rgb(0 0 0 / 16%)` |
| `--am-slider-dot-border-color` | Dot border color | `var(--am-color-border)` |
| `--am-slider-dot-active-border-color` | Border color of the dots inside the selected range | `var(--am-slider-track-bg)` |
| `--am-slider-vertical-height` | Height in vertical mode | `200px` |

## Differences from PC {#diff}

- `tooltip` is simplified to a value tooltip: only `open` and `formatter` are supported, it is only shown while dragging by default (shown on hover / focus on PC), and popup positioning props such as `placement`, `getPopupContainer`, `autoAdjustOverflow` are not supported.
- At most two handles: the RangeConfig of `range` only supports `draggableTrack`, not `editable`, `minCount`, `maxCount`; only the first two items of a longer `value` are used. The two handles can cross each other.
- `disabled` only supports `boolean`, the `boolean[]` form that disables handles individually is not supported.
- `classes` / `styles` only support the object form, the semantic parts are `root`, `rail`, `track`, `handle` (there is a single track, so no `tracks`).
- `autoFocus`, `tabIndex`, `prefixCls` and the deprecated `handleStyle` / `trackStyle` / `railStyle` (use `styles`) are not supported.
- Adds the `handle` slot for customizing the handle content; `focus` / `blur` are declared events (passed through attrs on PC).
- Tapping anywhere on the rail makes the nearest handle jump to that position and it can then keep being dragged; pressing directly on a handle does not make it jump. With `draggableTrack`, pressing between the two handles drags the whole track instead.
- Design tokens: PC's `handleSizeHover`, `handleLineWidthHover`, `railHoverBg`, `trackHoverBg` (hover), `handleActiveOutlineColor` (focus glow), `handleActiveColor` and `handleColorDisabled` (the handle has no border ring) are not provided; `handleColor` / `handleLineWidth` are replaced by `--am-slider-handle-bg` / `--am-slider-handle-shadow`, `controlSize` by the global `--am-control-height` (height of the touch area) and `trackBgDisabled` by the disabled opacity `--am-opacity-disabled`; the remaining variables are mobile additions.
