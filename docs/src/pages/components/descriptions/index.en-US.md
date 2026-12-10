---
title: Descriptions
description: Display multiple read-only fields in a group.
group:
  title: Data Display
  order: 5
---

## When To Use {#when-to-use}

Commonly used to display information on detail pages, such as order details, personal profiles and bill details.

The API is aligned with `Descriptions` of Antdv Next: fields are configured through `items` (or `Descriptions.Item` in the template), and `title`, `extra`, `column`, `layout`, `bordered`, `size` and `colon` are supported. On mobile, each row has one column by default.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/align.vue">Content aligned to the end</demo>
<demo src="./demo/column.vue">Multiple columns and span</demo>
<demo src="./demo/bordered.vue">Bordered</demo>
<demo src="./demo/vertical.vue">Vertical layout</demo>
<demo src="./demo/size.vue">Size</demo>
<demo src="./demo/render.vue">Custom render</demo>
<demo src="./demo/sfc.vue">Template authoring</demo>
<demo src="./demo/style-class.vue">Semantic class names and component tokens</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| title | The title of the description list, placed at the top, the same-named slot takes precedence | `VueNode` | - |
| extra | The action area of the description list, placed at the top-right, the same-named slot takes precedence | `VueNode` | - |
| items | Description list items, takes precedence over the `Descriptions.Item` children of the default slot | `DescriptionsItemType[]` | - |
| column | The number of items in a row | `number` | `1` |
| layout | Layout of the descriptions | `'horizontal' \| 'vertical'` | `'horizontal'` |
| bordered | Whether to display the border | `boolean` | `false` |
| size | Size of the list | `'small' \| 'middle' \| 'large'` | `'middle'` |
| colon | Whether to show the colon after the label (not shown when `bordered`) | `boolean` | `true` |
| contentAlign | Alignment of the content in horizontal layout, `end` aligns the content to the right, like a list cell | `'start' \| 'end'` | `'start'` |
| labelRender | Customize the rendering of all labels, the same-named slot takes precedence; `undefined` / `null` keeps the original label | `(params: { item, index, value }) => VNodeChild` | - |
| contentRender | Customize the rendering of all contents, the same-named slot takes precedence; `undefined` / `null` keeps the original content | `(params: { item, index, value }) => VNodeChild` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'label' \| 'content', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'label' \| 'content', CSSProperties>` | - |

### DescriptionsItemType

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| key | Unique identifier | `string \| number` | index |
| label | The description of the content | `VueNode` | - |
| content | The content | `VueNode` | - |
| span | The number of columns occupied, `'filled'` takes up the remaining columns of the current row | `number \| 'filled'` | `1` |
| class | Class name of the item | `string` | - |
| style | Style of the item | `CSSProperties` | - |
| classes | Semantic class names of the item | `Record<'label' \| 'content', string>` | - |
| styles | Semantic styles of the item | `Record<'label' \| 'content', CSSProperties>` | - |
| ~~children~~ | Deprecated (mobile only compatibility alias), please use `content` | `VueNode` | - |

Every row is filled automatically: an item which does not fit in a row wraps to the next one and the last item of the previous row is stretched; the last item always takes up the remaining columns.

An item without `label` (and without `labelRender`) renders no label and no colon when not `bordered`, only its content.

### Descriptions.Item

When `items` is not set, the `Descriptions.Item` (`<am-descriptions-item>`) children of the default slot are used as items; `v-for` / `v-if` are supported.

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| label | The description of the content, the same-named slot takes precedence | `VueNode` | - |
| content | The content, the `content` / default slot takes precedence | `VueNode` | - |
| span | The number of columns occupied, `'filled'` takes up the remaining columns of the current row | `number \| 'filled'` | `1` |
| classes | Semantic class names of the item | `Record<'label' \| 'content', string>` | - |
| styles | Semantic styles of the item | `Record<'label' \| 'content', CSSProperties>` | - |

`key`, `class` and `style` are applied to the item as well.

| Slot | Description |
| --- | --- |
| default | The content |
| label | The description of the content |
| content | The content, takes precedence over the default slot |

### Slots {#slots}

| Slot | Description | Params |
| --- | --- | --- |
| default | `Descriptions.Item` children, used when `items` is not set | - |
| title | Title | - |
| extra | Action area | - |
| labelRender | Customize all labels | `{ item: DescriptionsItemType, index: number, value: any }` |
| contentRender | Customize all contents | `{ item: DescriptionsItemType, index: number, value: any }` |

### Methods {#methods}

| Name | Description | Type |
| --- | --- | --- |
| nativeElement | The root DOM element | `HTMLDivElement` |

## Design Token {#design-token}

Customize through `theme.components.Descriptions` of `ConfigProvider`, or override the CSS variables directly.

| Token | Description | Default |
| --- | --- | --- |
| `--am-descriptions-title-color` | Title color | `var(--am-color-text-heading)` |
| `--am-descriptions-title-font-size` | Title font size | `var(--am-font-size-lg)` |
| `--am-descriptions-title-margin-bottom` | Bottom margin of the title | `var(--am-margin-sm)` |
| `--am-descriptions-label-color` | Label color | `var(--am-color-text-tertiary)` |
| `--am-descriptions-content-color` | Content color | `var(--am-color-text)` |
| `--am-descriptions-extra-color` | Text color of the extra area | `var(--am-descriptions-content-color)` |
| `--am-descriptions-font-size` | Font size | `var(--am-font-size)` |
| `--am-descriptions-item-padding-bottom` | Bottom padding of items | `var(--am-padding-sm)` |
| `--am-descriptions-item-padding-end` | Gap between columns | `var(--am-margin)` |
| `--am-descriptions-colon-margin-right` | Gap between the colon and the content | `8px` |
| `--am-descriptions-colon-margin-left` | Gap between the label and the colon | `2px` |
| `--am-descriptions-label-width` | Label width in bordered horizontal layout | `30%` |
| `--am-descriptions-label-bg` | Label background color when bordered | `var(--am-color-fill-alter)` |
| `--am-descriptions-border-color` | Border color | `var(--am-color-border-secondary)` |
| `--am-descriptions-border-radius` | Border radius when bordered | `var(--am-border-radius)` |
| `--am-descriptions-cell-padding` | Cell padding when bordered | `var(--am-padding-sm) var(--am-padding)` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-descriptions-column-gap` | `--am-descriptions-item-padding-end` |
| `--am-descriptions-colon-margin-end` | `--am-descriptions-colon-margin-right` |

## Differences from PC {#diff}

- `column` defaults to `1` (a responsive breakpoint map on PC) and only accepts a number, responsive breakpoint objects are not supported; the same applies to `span`.
- `size` follows the mobile-wide convention: `'middle'` is the default, `small` / `large` are more compact / more spacious (PC defaults to `large` and `middle` compacts the list); `medium` / `default` are not supported.
- An item which does not fit in a row wraps and the last item of the previous row is stretched, instead of having its `span` cut with a warning like on PC.
- Added `contentAlign` for the "label on the left, content on the right" layout common on mobile detail pages.
- Rendered with CSS Grid instead of `<table>`; in bordered horizontal layout the label width is controlled by `--am-descriptions-label-width`.
- The `item` param of `labelRender` / `contentRender` is the original item, without the `span` / `filled` computed internally on PC.
- `classes` / `styles` only accept objects, not the function form; there is no `prefixCls` and no ConfigProvider `descriptions` component config, use `theme.components.Descriptions` or CSS variables instead.
- `DescriptionsItemType.children` is a deprecated mobile only alias (it does not exist on PC), use `content`.
- Design tokens: every PC component token is covered; `itemPaddingEnd` drives the gap between columns (grid `column-gap`, no trailing space after the last column), and `colonMarginRight` / `colonMarginLeft` are logical (flipped in RTL); the remaining variables are mobile additions.
