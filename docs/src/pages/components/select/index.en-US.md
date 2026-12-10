---
title: Select
description: Select one or more items from an option list in a bottom popup.
group:
  title: Data Entry
  order: 4
---

## When To Use {#when-to-use}

- To select from a flat set of options, when there are many options, the text is long, or search and descriptions are needed.
- When there are only a few options (2 ~ 6) and you want to show them directly, use [Selector](/components/selector) or [Radio](/components/radio); when a wheel experience is needed, use [Picker](/components/picker).

The API is aligned with `Select` of Antdv Next: `options`, `fieldNames`, `value`, `mode="multiple"`, `labelInValue`, `showSearch`, `filterOption`, `optionFilterProp`, `filterSort`, `searchValue`, `optionRender`, `labelRender`, `popupRender`, `prefix`, `suffix`, `maxCount`, `maxTagCount`. On mobile, a list in a bottom popup replaces the dropdown menu: in single mode a tap commits and closes, in multiple mode it is a checklist committed by tapping "OK".

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/multiple.vue">Multiple selection</demo>
<demo src="./demo/search.vue">Search</demo>
<demo src="./demo/option.vue">Option description and custom rendering</demo>
<demo src="./demo/group.vue">Groups and field names</demo>
<demo src="./demo/virtual.vue">Large data / virtual scrolling</demo>
<demo src="./demo/variant.vue">Variants and status</demo>
<demo src="./demo/custom-trigger.vue" full>Custom trigger and form</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| options | Option data. Items with an `options` field are rendered as groups | `SelectOption[]` | - |
| fieldNames | Customize field names, `groupLabel` is the field of a group title | `{ label?: string, value?: string, options?: string, groupLabel?: string }` | `{ label: 'label', value: 'value', options: 'options', groupLabel: 'label' }` |
| value (v-model) | The committed value, an array in multiple mode | `string \| number \| (string \| number)[] \| LabeledValue \| LabeledValue[] \| null` | - |
| defaultValue | Default value (uncontrolled) | Same as `value` | - |
| mode | Set to `multiple` to enable multiple selection: checklist + confirm button | `'multiple'` | - |
| labelInValue | Use `{ label, value }` as the value instead of the plain `value` | `boolean` | `false` |
| showSearch | Show a search box at the top of the popup, see [showSearch](#showsearch) for the object form | `boolean \| SelectSearchConfig` | `false` |
| filterOption | Whether to filter options by the input. `false` disables local filtering (for remote search); a function customizes the filter logic | `boolean \| ((input: string, option: SelectOption) => boolean)` | `true` (matches label and description) |
| filterSort | Sort function of the options: orders the top-level options / groups and the options inside every group, `info.searchValue` is the text of the search box | `(optionA: SelectOption, optionB: SelectOption, info: { searchValue: string }) => number` | - |
| optionFilterProp | Option field matched by the built-in filter, an array matches any of the fields; an empty string or array is the same as not set | `string \| string[]` | `label` and `description` |
| searchValue (v-model) | Text of the search box, applied whenever it changes; typing emits `update:searchValue` and `search` | `string` | - |
| optionRender | Customize the option content, the same-named slot takes precedence | `(info: { option: SelectOption, info: { index: number }, index: number, selected: boolean }) => VueNode` | - |
| labelRender | Customize how selected items are displayed in the trigger, the same-named slot takes precedence | `(item: { label, value }) => VueNode` | - |
| notFoundContent | Content shown when there are no options, the same-named slot takes precedence; falls back to `renderEmpty('Select')` of `ConfigProvider` when unset | `VueNode` | `'No data'` |
| maxCount | Maximum number of selectable items in multiple mode, the remaining options are disabled once it is reached | `number` | - |
| maxTagCount | Maximum number of selected items shown in the trigger in multiple mode | `number` | - |
| maxTagPlaceholder | Placeholder for the selected items hidden by `maxTagCount` | `VueNode \| ((omitted: LabeledValue[]) => VueNode)` | `+N...` |
| menuItemSelectedIcon | Icon of a selected option, the same-named slot takes precedence, `null` hides it in single mode | `VueNode` | Check icon |
| popupRender | Customize the popup content: receives the option list node so content can be added around it, the same-named slot takes precedence | `(menu: VNode) => VueNode` | - |
| loading | Loading state, the list shows a loading icon and the trigger suffix becomes a spinner | `boolean` | `false` |
| virtual | Virtual scrolling: the option list is rendered through [VirtualList](/components/virtual-list) and only mounts options near the visible area; renders all options when `false`. Follows `virtual` of `ConfigProvider` when unset | `boolean` | `true` |
| listHeight | Maximum height of the option list in the popup | `number \| string` | `360` (`--am-select-list-max-height`) |
| listItemHeight | Option height (px): used as the minimum height of options and the estimated height before measuring. Options are rendered with a fixed height when there are no descriptions, groups or custom rendering | `number` | `48` |
| open (v-model) | Whether the popup is open | `boolean` | - |
| defaultOpen | Whether the popup is open by default | `boolean` | `false` |
| placeholder | Placeholder text | `string` | `'Please select'` |
| title | Popup title, the same-named slot takes precedence | `VueNode` | - |
| okText | Text of the confirm button (shown in multiple mode) | `string` | `'OK'` |
| cancelText | Text of the cancel button | `string` | `'Cancel'` |
| disabled | Whether the component is disabled | `boolean` | `false` |
| allowClear | Show a clear icon when there is a value. The object form customises the icon | `boolean \| { clearIcon?: VueNode, disabled?: boolean, label?: string }` | `false` |
| status | Validation status | `'error' \| 'warning' \| 'success' \| 'validating'` | - |
| variant | Variant, defaults to `borderless` inside a form | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'` |
| size | Size of the trigger | `'small' \| 'middle' \| 'large'` | `'middle'` |
| trigger | Whether to render the built-in trigger | `boolean` | `true` |
| prefix | Prefix of the trigger, the same-named slot takes precedence | `VueNode` | - |
| suffix | Suffix of the trigger, the same-named slot takes precedence, `null` / `false` hides it | `VueNode \| ((info: { open: boolean, loading: boolean }) => VueNode)` | Arrow icon |
| ~~suffixIcon~~ | Deprecated, use `suffix` | `VueNode` | - |
| getContainer | Mount node of the popup, `false` renders in place | `string \| HTMLElement \| (() => HTMLElement) \| false` | `document.body` |
| zIndex | z-index of the popup | `number` | - |
| maskClosable | Whether clicking the mask closes the popup (treated as cancel) | `boolean` | `true` |
| destroyOnHidden | Destroy the popup content when closed | `boolean` | `false` |
| id | The id of the trigger, defaults to the field id inside a form | `string` | - |
| rootClass | Class name of the root elements of the trigger and the popup | `string` | - |
| classes | Semantic class names. `popup` is a class for the popup body, or `{ root, header, title, list, listItem }` for the parts of the popup | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear', string> & { popup?: string \| Record<'root' \| 'header' \| 'title' \| 'list' \| 'listItem', string> }` | - |
| styles | Semantic styles, same structure as `classes` | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear', CSSProperties> & { popup?: CSSProperties \| Record<'root' \| 'header' \| 'title' \| 'list' \| 'listItem', CSSProperties> }` | - |

### showSearch

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| placeholder | Placeholder of the search box (mobile only) | `string` | `'Search'` |
| autoFocus | Focus the search box when the popup opens, which raises the keyboard (mobile only) | `boolean` | `false` |
| filterOption | Same as the top-level `filterOption`, takes precedence over it | `boolean \| ((input: string, option: SelectOption) => boolean)` | `true` |
| filterSort | Same as the top-level `filterSort`, takes precedence over it | `(optionA, optionB, info: { searchValue: string }) => number` | - |
| optionFilterProp | Same as the top-level `optionFilterProp`, takes precedence over it | `string \| string[]` | - |
| searchValue | Same as the top-level `searchValue`, takes precedence over it | `string` | - |

### SelectOption

| Property | Description | Type |
| --- | --- | --- |
| label | Option text | `string \| number` |
| value | Option value | `string \| number` |
| disabled | Whether the option is disabled | `boolean` |
| description | Description shown below the text (mobile only) | `string` |
| options | When set, the item is rendered as a group, and the value is the options in the group | `SelectOption[]` |

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| change | Triggered when the committed value changes | `(value, option: SelectOption \| SelectOption[]) => void` |
| select | Triggered when an option is selected (checked but not yet committed in multiple mode) | `(value: string \| number, option: SelectOption) => void` |
| deselect | Triggered when an option is unchecked in multiple mode (not yet committed) | `(value: string \| number, option: SelectOption) => void` |
| search | Triggered when the search box content changes, also triggered once with an empty string when the popup closes | `(value: string) => void` |
| popupScroll | Triggered when the option list of the popup scrolls, handy for loading more | `(event: Event) => void` |
| confirm | Triggered when the selection is completed (tapping an option in single mode, tapping OK in multiple mode) | `(value) => void` |
| cancel | Triggered when the cancel button or the mask is clicked | `() => void` |
| openChange | Triggered when the popup opens / closes | `(open: boolean) => void` |
| clear | Triggered when the clear icon is clicked | `() => void` |

### Slots {#slots}

| Slot | Description | Params |
| --- | --- | --- |
| default | Custom trigger, replaces the built-in input box | `{ open, value, label, disabled, toggle }` |
| optionRender | Customize the option content | `{ option, info: { index }, index, selected }` |
| ~~option~~ | Deprecated, use `optionRender` | `{ option, info: { index }, index, selected }` |
| labelRender | Customize how selected items are displayed in the trigger | `{ label, value }` |
| maxTagPlaceholder | Placeholder for the selected items hidden by `maxTagCount` | `omittedValues: LabeledValue[]` |
| menuItemSelectedIcon | Icon of a selected option | - |
| popupRender | Customize the popup content, receives the option list node: `<template #popupRender="menu"><component :is="menu" /></template>` | `menu: VNode` |
| notFoundContent | Content shown when there are no options | - |
| title | Popup title | - |
| prefix | Prefix of the trigger | - |
| suffix | Suffix of the trigger | `{ open, loading }` |
| ~~suffixIcon~~ | Deprecated, use `suffix` | - |

### Methods {#methods}

| Method | Description | Type |
| --- | --- | --- |
| toggle | Toggle the popup, the target state can be passed in | `(open?: boolean) => void` |
| focus | Focus the trigger | `(options?: FocusOptions) => void` |
| blur | Remove focus from the trigger | `() => void` |
| scrollTo | Scroll the option list of the popup (while it is open): a `scrollTop` number, or locate by row `index` / option value `key` | `(target: number \| { index?: number, key?: string \| number, align?: 'start' \| 'center' \| 'end' \| 'auto', offset?: number }) => void` |
| nativeElement | Root element of the trigger, `null` with a custom trigger or `trigger=false` (`focus` / `blur` do nothing then) | `HTMLElement \| null` |

## Design Token {#design-token}

For the trigger and popup variables, see [Picker](/components/picker#design-token). The variables below are declared on the popup content `.am-select-panel`.

| Token | Description | Default |
| --- | --- | --- |
| `--am-select-list-max-height` | Maximum height of the list | `360px` |
| `--am-select-list-min-height` | Minimum height of the list | `160px` |
| `--am-select-option-font-size` | Option font size | `var(--am-font-size-lg)` |
| `--am-select-option-height` | Minimum height of options | `48px` |
| `--am-select-option-padding-inline` | Horizontal padding of options | `var(--am-padding)` |
| `--am-select-option-padding` | Padding of options | `var(--am-padding-xs) var(--am-select-option-padding-inline)` |
| `--am-select-active-color` | Color of the selected option | `var(--am-color-primary)` |
| `--am-select-option-selected-color` | Text color of the selected option in single mode | `var(--am-select-active-color)` |
| `--am-select-option-selected-font-weight` | Font weight of the selected option in single mode | `var(--am-font-weight-strong)` |
| `--am-select-option-active-bg` | Background color of an option while pressed | `var(--am-color-fill-tertiary)` |
| `--am-select-description-color` | Description text color | `var(--am-color-text-tertiary)` |
| `--am-select-disabled-color` | Text color of disabled options | `var(--am-color-text-disabled)` |
| `--am-select-search-bg` | Background color of the search box | `var(--am-color-fill-tertiary)` |
| `--am-select-search-height` | Height of the search box | `36px` |
| `--am-select-check-size` | Size of the checkbox in multiple mode | `20px` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-select-font-size` | `--am-select-option-font-size` |

## Differences from PC {#diff}

- A list in a bottom popup replaces the dropdown menu, and the search box is at the top of the popup instead of inside the trigger. Positioning and input related APIs such as `placement`, `popupMatchSelectWidth`, `getPopupContainer` (use `getContainer`, consistent with Popup) and `showSearch.searchIcon` are therefore not supported, and `showSearch` also defaults to `false` in multiple mode.
- In multiple mode, options are checked inside the popup and committed only after tapping "OK": `select` / `deselect` are triggered on check and `change` on commit. Checking an option does not clear the search text (`autoClearSearchValue` is not supported).
- The trigger joins the selected items as text (`A, B +2...`) and has no Tag form: `mode="tags"`, `tokenSeparators`, `tagRender`, `maxTagTextLength`, `removeIcon` and `maxTagCount="responsive"` are not supported. The option `label` and `placeholder` are text only, use `optionRender` / `labelRender` for rich content.
- The built-in filter matches `label` and `description` by default (on PC `optionFilterProp` defaults to `value`).
- The `option` of `optionRender` is the raw option object (a flattened object with `data` on PC), and `index` / `selected` are added; `suffix` only receives `{ open, loading }`; `popupRender` wraps the option list, without the search box and the popup header; the selected option shows a check icon in single mode too (`menuItemSelectedIcon: null` hides it).
- `virtual`, `listHeight` and `listItemHeight` have the same names as on PC: `listHeight` defaults to `360` (`256` on PC) and accepts css lengths, `listItemHeight` defaults to `48` (`24` on PC) and also serves as the minimum height of options; the option height is measured from the actual content by default. The selected option is scrolled to the middle of the list when the popup opens.
- The value after clearing is `null` in single mode (`undefined` on PC) and `[]` in multiple mode; the object form of `allowClear` does not support `tabIndex`.
- `classes` / `styles` do not accept a function; the semantic parts are `root`, `prefix`, `content`, `placeholder`, `suffix`, `clear` and `popup` (`root`, `header`, `title`, `list`, `listItem`), there is no `input`, `item`, `itemContent` or `itemRemove`. `popup` also accepts a plain class / style.
- Keyboard and mouse APIs are not supported: the `focus` / `blur` / `keydown` / `inputKeydown` / `active` events, the `defaultActiveFirstOption`, `autoFocus`, `tabIndex`, `showAction`, `backfill` and `optionLabelProp` props; neither is the `select` component config of ConfigProvider.
- The `Select.Option` / `Select.OptGroup` child component syntax is not supported (use `options`); the default slot is the custom trigger.
- Mobile only: the option `description` field, the `title`, `okText`, `cancelText`, `trigger`, `zIndex`, `maskClosable` and `destroyOnHidden` props, `showSearch.placeholder` / `showSearch.autoFocus`, the `update:searchValue`, `confirm` and `cancel` events, the `default` and `title` slots and the `toggle()` method.
- Design tokens: PC's `hoverBorderColor` and `activeOutlineColor` (hover / focus glow), `optionSelectedBg` (the selected option is marked by its color and a check), `optionLineHeight`, `clearBg`, `singleItemHeightLG`, `showArrowPaddingInlineEnd` and all `multiple*` tag tokens (there is no tag form) are not provided; `selectorBg` and `activeBorderColor` are replaced by `--am-picker-trigger-bg` and `--am-picker-trigger-active-border-color` of the Picker trigger, `zIndexPopup` by the `zIndex` prop; `optionActiveBg` drives the pressed state; the remaining variables are mobile additions.
