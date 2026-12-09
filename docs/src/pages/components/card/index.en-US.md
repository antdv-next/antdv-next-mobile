---
title: Card
description: A general purpose card container.
group:
  title: Data Display
  order: 5
---

## When To Use {#when-to-use}

- Hold a group of related information: title, content and actions, such as order cards, product cards and feeds.
- When the whole card can be tapped to enter a detail page, turn on `clickable` to get press feedback.

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/borderless.vue">Borderless</demo>
<demo src="./demo/cover.vue">Cover and meta</demo>
<demo src="./demo/actions.vue">Actions and footer</demo>
<demo src="./demo/clickable.vue">Clickable card</demo>
<demo src="./demo/loading.vue">Loading</demo>
<demo src="./demo/inner.vue">Inner card</demo>
<demo src="./demo/style-class.vue">Semantic class names and component tokens</demo>

## API

### Card Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| title | Card title, the same-named slot takes precedence | `VueNode` | - |
| extra | Content on the right side of the header, the same-named slot takes precedence | `VueNode` | - |
| cover | Card cover, the same-named slot takes precedence | `VueNode` | - |
| actions | Action group at the bottom of the card, the same-named slot takes precedence | `VueNode[]` | - |
| footer | Free-form footer below the content (mobile only), the same-named slot takes precedence | `VueNode` | - |
| loading | Show a skeleton placeholder while loading | `boolean` | `false` |
| variant | Variant of the card | `'outlined' \| 'borderless'` | `'outlined'` |
| bordered | Deprecated, use `variant`. `false` is equivalent to `variant="borderless"` | `boolean` | - |
| size | Size of the card, follows `componentSize` of `ConfigProvider` when not set. `'default'` is a deprecated alias of `'middle'` | `'middle' \| 'small'` | `'middle'` |
| type | Card type, `inner` is used for cards nested in a card | `'inner'` | - |
| clickable | Whether the whole card has press feedback (mobile only) | `boolean` | `false` |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'cover' \| 'body' \| 'footer' \| 'actions', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'cover' \| 'body' \| 'footer' \| 'actions', CSSProperties>` | - |

Native events such as `click` are passed through to the root node, so `@click` can be used directly.

### Card Slots {#slots}

| Slot | Description |
| --- | --- |
| default | Card content |
| title | Card title |
| extra | Content on the right side of the header |
| cover | Card cover |
| actions | Action group, each root node in the slot is one action |
| footer | Footer |

### Card Methods {#methods}

Available through `ref`, typed as `CardRef`.

| Name | Description | Type |
| --- | --- | --- |
| nativeElement | Root node of the card | `HTMLDivElement \| null` |

### Card.Meta Props {#meta-props}

Use `<am-card-meta>` in templates.

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| avatar | Avatar / icon, the same-named slot takes precedence | `VueNode` | - |
| title | Title, the same-named slot takes precedence | `VueNode` | - |
| description | Description, the same-named slot takes precedence | `VueNode` | - |
| rootClass | Class name of the root node | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'avatar' \| 'section' \| 'title' \| 'description', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'avatar' \| 'section' \| 'title' \| 'description', CSSProperties>` | - |

### Card.Meta Slots {#meta-slots}

| Slot | Description |
| --- | --- |
| avatar | Avatar / icon |
| title | Title |
| description | Description |

### Card.Meta Methods {#meta-methods}

Available through `ref`, typed as `CardMetaRef`.

| Name | Description | Type |
| --- | --- | --- |
| nativeElement | Root node | `HTMLDivElement \| null` |

## Design Token {#design-token}

| Token | Description | Default |
| --- | --- | --- |
| `--am-card-bg` | Background color of the card | `var(--am-color-bg-container)` |
| `--am-card-border-color` | Color of the border and dividers | `var(--am-color-border-secondary)` |
| `--am-card-border-radius` | Border radius | `var(--am-border-radius-lg)` |
| `--am-card-padding` | Default of the body padding and of the horizontal padding of the header and footer | `var(--am-padding)` (`var(--am-padding-sm)` for `small`) |
| `--am-card-body-padding` | Padding of the body (`small` uses `--am-card-body-padding-sm`) | `var(--am-card-padding)` |
| `--am-card-header-padding` | Horizontal padding of the header (`small` uses `--am-card-header-padding-sm`) | `var(--am-card-padding)` |
| `--am-card-header-height` | Minimum height of the header (`small` uses `--am-card-header-height-sm`) | `48px` (`small` 40px) |
| `--am-card-header-font-size` | Font size of the title (`small` uses `--am-card-header-font-size-sm`) | `var(--am-font-size-lg)` (`var(--am-font-size)` for `small`) |
| `--am-card-header-bg` | Background color of the header | `transparent` |
| `--am-card-actions-bg` | Background color of the action bar | `var(--am-color-bg-container)` |
| `--am-card-actions-height` | Minimum height of the action bar | `44px` |
| `--am-card-extra-color` | Text color of the extra area | `var(--am-color-text-secondary)` |

## Differences from PC {#diff}

- Adds `clickable` (press scale + opacity feedback); `hoverable` (hover effect) on PC is not supported.
- Adds the `footer` prop / slot and the matching `footer` semantic structure.
- `Card.Meta` additionally supports `rootClass`.
- `size` uses `middle` (`medium` on PC); `default` is a deprecated alias.
- `classes` / `styles` only accept objects, the function form is not supported.
- Tab related features are not supported: the `tabList`, `activeTabKey`, `defaultActiveTabKey`, `tabBarExtraContent`, `tabProps` props, the `tabChange` event and the `tabContentRender` / `tabLabelRender` / `tabBarExtraContent` slots. Compose `Tabs` inside the card content instead.
- `Card.Grid` is not provided, use `Grid` for grid layouts.
- The deprecated `headStyle` / `bodyStyle` are not supported, use `styles.header` / `styles.body` instead; `prefixCls` is not supported.
- The `card` / `cardMeta` component config and the global `variant` of `ConfigProvider` are not read, `variant` only comes from the prop.
- The loading state uses the default title + paragraph placeholder of `Skeleton` (4 paragraph rows without a title on PC).
- Design tokens: PC's `tabsMarginBottom` is not provided (no tabs); `actionsLiMargin` is replaced by `--am-card-actions-height`; every other PC token is supported, and variables such as `--am-card-padding` are mobile additions.
