---
title: Result
description: Used to feed back the results of a series of operational tasks.
group:
  title: Data Display
  order: 5
---

## When To Use {#when-to-use}

- Use when important operations need to inform the user of the result and the feedback is relatively complex, such as a payment success page or a submission failure page.
- Full-page prompts when a page does not exist, access is denied or the server fails.

## Examples {#examples}

<demo src="./demo/success.vue">Success</demo>
<demo src="./demo/info.vue">Info</demo>
<demo src="./demo/warning.vue">Warning</demo>
<demo src="./demo/error.vue">Error with details</demo>
<demo src="./demo/exception.vue">403 / 404 / 500</demo>
<demo src="./demo/custom-icon.vue">Custom icon</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| status | The status of the result, decides the icon and color | `'success' \| 'error' \| 'info' \| 'warning' \| '403' \| '404' \| '500'` (exception statuses also accept numbers) | `'info'` |
| icon | Custom icon. The same-named slot takes precedence; set to `false` or `null` to hide the icon | `VueNode` | - |
| title | Title text. The same-named slot takes precedence | `VueNode` | - |
| subTitle | Subtitle text. The same-named slot takes precedence | `VueNode` | - |
| extra | Operating area. The same-named slot takes precedence | `VueNode` | - |
| rootClass | Class name of the root element | `string` | - |
| classes | Semantic structure class names | `Record<'root' \| 'icon' \| 'title' \| 'subTitle' \| 'extra' \| 'body', string>` | - |
| styles | Semantic structure styles | `Record<'root' \| 'icon' \| 'title' \| 'subTitle' \| 'extra' \| 'body', CSSProperties>` | - |

### Slots {#slots}

| Slot | Description |
| --- | --- |
| default | Supplementary content, such as a detailed explanation of the failure, shown in a content area with a background |
| icon | Custom icon |
| title | Title |
| subTitle | Subtitle |
| extra | Operating area |

### Methods {#methods}

| Name | Description | Type |
| --- | --- | --- |
| nativeElement | The root DOM element | `HTMLDivElement \| undefined` |

### Static properties {#statics}

| Name | Description |
| --- | --- |
| `Result.PRESENTED_IMAGE_403` | The built-in 403 illustration |
| `Result.PRESENTED_IMAGE_404` | The built-in 404 illustration |
| `Result.PRESENTED_IMAGE_500` | The built-in 500 illustration |

They can be rendered as components on their own or passed to any render prop, e.g. `<am-empty :image="Result.PRESENTED_IMAGE_404" />`.

## Design Token {#design-token}

| Token | Description | Default |
| --- | --- | --- |
| `--am-result-padding` | Padding | `var(--am-padding-xl) var(--am-padding)` |
| `--am-result-icon-font-size` | Icon size | `64px` |
| `--am-result-icon-color` | Icon color, changes with `status` | `var(--am-color-info)` |
| `--am-result-image-height` | Height of the 403 / 404 / 500 illustrations | `140px` |
| `--am-result-title-font-size` | Title font size | `20px` |
| `--am-result-subtitle-font-size` | Subtitle font size | `var(--am-font-size)` |
| `--am-result-body-bg` | Background color of the supplementary content area | `var(--am-color-fill-alter)` |
| `--am-result-extra-margin` | Margin of the extra area | `var(--am-margin-lg) 0 0 0` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-result-icon-size` | `--am-result-icon-font-size` |

## Differences from PC {#diff}

- The operating area `extra` is placed after the supplementary content (before it on PC), following the mobile convention of putting primary actions at the bottom of the page.
- 403 / 404 / 500 use lightweight illustrations redrawn for mobile; their colors come from design tokens and adapt to dark mode automatically. `Result.PRESENTED_IMAGE_403 / 404 / 500` are these illustrations as render functions, used the same way as on PC.
- A custom `icon` (including `false` / `null`) also applies to 403 / 404 / 500 and replaces or hides the built-in illustration; on PC exception statuses always render the built-in image.
- An unknown `status` falls back to the `info` icon.
- `classes` / `styles` accept the object form only, not the function form; `prefixCls` and the ConfigProvider `result` class / style config are not supported, use the design tokens instead.
- More compact sizes: icon 64px, title 20px.
- Design tokens: every PC token is covered (`titleFontSize`, `subtitleFontSize`, `iconFontSize`, `extraMargin`); the remaining variables are mobile additions.
