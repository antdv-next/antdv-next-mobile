---
title: Pagination
description: A pagination control that splits a long list into pages and loads only one page at a time.
group:
  title: Navigation
  order: 3
---

## When To Use {#when-to-use}

- When it will take a long time to load / render all items.
- When users should clearly know where they are and be able to jump to a given page, instead of infinite scrolling.

The API is aligned with `Pagination` of Antdv Next (`current`, `total`, `pageSize`, `simple`, `showTotal`, `itemRender`, etc.), and the UI is simplified for narrow screens.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/more.vue">More pages</demo>
<demo src="./demo/simple.vue">Simple mode</demo>
<demo src="./demo/total.vue">Show total</demo>
<demo src="./demo/size.vue">Size and disabled</demo>
<demo src="./demo/item-render.vue">Custom rendering</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| current(v-model) | Current page number | `number` | - |
| defaultCurrent | Default current page number | `number` | `1` |
| total | Total number of data items | `number` | `0` |
| pageSize | Number of data items per page | `number` | `10` |
| simple | Simple mode: previous / next buttons with `current page / total pages` in the middle. `{ readOnly }` is accepted for PC compatibility, the mobile pager is always read-only | `boolean \| { readOnly?: boolean }` | `false` |
| disabled | Disable pagination; inherits `disabled` of `ConfigProvider` when unset | `boolean` | - |
| size | Size | `'small' \| 'middle' \| 'large'` | `'middle'` |
| align | Alignment, centered when unset; in `simple` mode the buttons always sit at both ends, so it only affects the total text | `'start' \| 'center' \| 'end'` | - |
| showLessItems | Show fewer page items (the pages adjacent to the current page are not shown) | `boolean` | `false` |
| hideOnSinglePage | Whether to hide the pager when there is only one page | `boolean` | `false` |
| showTotal | To display the total number and the current range | `(total: number, range: [number, number]) => VueNode` | - |
| itemRender | Customize the content of the page items, previous and next | `(page: number, type: 'page' \| 'prev' \| 'next' \| 'jump-prev' \| 'jump-next', element: VueNode) => VueNode` | - |
| prevIcon | Custom previous icon | `VueNode` | - |
| nextIcon | Custom next icon | `VueNode` | - |
| jumpPrevIcon | Custom jump-backward (ellipsis) icon | `VueNode` | - |
| jumpNextIcon | Custom jump-forward (ellipsis) icon | `VueNode` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `PaginationSemanticClassNames` (`{ root?: string, item?: string }`) | - |
| styles | Semantic structure styles | `PaginationSemanticStyles` (`{ root?: CSSProperties, item?: CSSProperties }`) | - |

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| change | Triggered when the page number changes | `(page: number, pageSize: number) => void` |
| update:current | Triggered when the page number changes, used by `v-model:current` | `(page: number) => void` |

### Slots {#slots}

| Slot | Description | Params |
| --- | --- | --- |
| itemRender | Customize the page item content, takes precedence over the `itemRender` prop | `{ page: number, type: 'page' \| 'prev' \| 'next' \| 'jump-prev' \| 'jump-next', element: VueNode }` |
| showTotal | Customize the total display, takes precedence over the `showTotal` prop | `{ total: number, range: [number, number] }` |
| prevIcon | Custom previous icon, takes precedence over the `prevIcon` prop | - |
| nextIcon | Custom next icon, takes precedence over the `nextIcon` prop | - |
| jumpPrevIcon | Custom jump-backward icon, takes precedence over the `jumpPrevIcon` prop | - |
| jumpNextIcon | Custom jump-forward icon, takes precedence over the `jumpNextIcon` prop | - |

## Design Token {#design-token}

Customize through `theme.components.Pagination` of `ConfigProvider`, or by overriding the CSS variables directly.

| Token | Description | Default |
| --- | --- | --- |
| `--am-pagination-item-size` | Page item size | `34px` |
| `--am-pagination-item-size-sm` | Size of a small page item | `28px` |
| `--am-pagination-item-size-lg` | Size of a large page item | `40px` |
| `--am-pagination-item-gap` | Gap between page items | `4px` |
| `--am-pagination-font-size` | Font size | `var(--am-font-size)` |
| `--am-pagination-color` | Text color | `var(--am-color-text)` |
| `--am-pagination-item-bg` | Page item background color | `transparent` |
| `--am-pagination-item-active-color` | Text color of the current page | `var(--am-color-text-light-solid)` |
| `--am-pagination-item-active-bg` | Background color of the current page | `var(--am-color-primary)` |
| `--am-pagination-item-active-color-disabled` | Text color of the current page when disabled | `var(--am-color-text-disabled)` |
| `--am-pagination-item-active-bg-disabled` | Background color of the current page when disabled | `var(--am-color-fill-secondary)` |
| `--am-pagination-item-border-radius` | Page item border radius | `var(--am-border-radius)` |
| `--am-pagination-simple-button-background` | Button background color in simple mode | `var(--am-color-fill-tertiary)` |
| `--am-pagination-simple-button-padding-inline` | Horizontal padding of the buttons in simple mode | `var(--am-padding)` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-pagination-item-background` | `--am-pagination-item-bg` |
| `--am-pagination-item-active-background` | `--am-pagination-item-active-bg` |

## Differences from PC {#diff}

- At most 7 page items are shown at once (including ellipses); tapping an ellipsis jumps 5 pages backward / forward (3 pages with `showLessItems`). The ellipsis does not turn into a double arrow on hover, and the current page uses a solid style.
- The pager is centered when `align` is unset (PC: start).
- The `simple` mode is a button layout of "previous / current page / total pages / next" and is always read-only: `{ readOnly }` is accepted but has no effect, and there is no input for jumping to a page.
- There is no page size changer (no room on a narrow screen; mobile lists use a fixed page size or load more): `showSizeChanger`, `pageSizeOptions`, `totalBoundaryShowSizeChanger`, `components`, `selectComponentClass`, `defaultPageSize` (use `pageSize`) and the `showSizeChange` / `update:pageSize` events are not supported; `change` has no third `info` argument.
- `showQuickJumper`, `showTitle` (native title tooltips need hover) and `responsive` (the layout is always the narrow one) are not supported.
- There is no `locale` prop: the texts come from `Pagination.prev` / `Pagination.next` of the `ConfigProvider` locale, and can be replaced per instance with `prevIcon` / `nextIcon`.
- `classes` / `styles` only accept the object form, not the function form; `size` is `'small' | 'middle' | 'large'` (PC: `medium`).
- Design tokens: PC's `itemActiveColorHover` (hover state), `itemInputBg` and `miniOptionsSizeChangerTop` (no jump input or size changer) are not provided; `itemLinkBg` is replaced by `--am-pagination-item-bg` (prev / next look like page items) and, in simple mode, `--am-pagination-simple-button-background`; the remaining variables are mobile additions.
