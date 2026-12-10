---
title: Drawer
description: A floating panel that slides in from the edge of the screen, with a title, a close button and a footer.
group:
  title: Feedback
  order: 6
---

## When To Use {#when-to-use}

- When an additional panel is needed to hold a form, details, filters and so on, and users should return to the original page once they are done.
- On mobile it slides in from the bottom by default (Bottom Sheet), and can also slide in from the left, right or top.

The API is aligned with `Drawer` of Antdv Next, and it is built on [Popup](/components/popup).

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/placement.vue">Placement</demo>
<demo src="./demo/extra-footer.vue">Extra actions and footer</demo>
<demo src="./demo/size.vue">Size</demo>
<demo src="./demo/swipe.vue">Swipe down to close</demo>
<demo src="./demo/loading.vue">Loading</demo>
<demo src="./demo/closable.vue">Close button</demo>
<demo src="./demo/style-class.vue">Semantic class names and component tokens</demo>

## API

### Props {#props}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| open | Whether the drawer is visible, supports `v-model:open` | `boolean` | `false` |
| title | Title, the same-named slot takes precedence | `VueNode` | - |
| extra | Extra actions on the right side of the header, the same-named slot takes precedence | `VueNode` | - |
| footer | Footer, the same-named slot takes precedence | `VueNode` | - |
| placement | Placement of the drawer | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` |
| closable | Whether to show the close button, its icon, disabled state and placement are configurable (`placement` defaults to `'end'`) | `boolean \| { closeIcon?: VueNode, disabled?: boolean, placement?: 'start' \| 'end' }` | `true` |
| closeIcon | Custom close icon, set to `null` or `false` to hide the close button | `VueNode` | `<CloseOutlined />` |
| mask | Whether to show the mask, or an object configuring its visibility, blur and click-to-close | `boolean \| { enabled?: boolean, blur?: boolean, closable?: boolean }` | `true` |
| maskClosable | Whether to close when the mask is clicked, `mask.closable` takes precedence | `boolean` | `true` |
| keyboard | Whether pressing ESC closes the drawer | `boolean` | `true` |
| aria-label | Accessible name that overrides the default title association | `string` | - |
| aria-labelledby | IDs of elements that label the drawer, taking precedence over aria-label and the default title | `string` | ID of the title element |
| size | Preset size or custom size. `default`: top / bottom drawers are sized by their content (90% at most), left / right drawers are 80%; `large`: 90% for top / bottom, 100% for left / right | `'default' \| 'large' \| number \| string` | `'default'` |
| width | Width of left / right drawers, takes precedence over `size` | `number \| string` | - |
| height | Height of top / bottom drawers, takes precedence over `size` | `number \| string` | - |
| loading | Show a loading indicator instead of the content | `boolean` | `false` |
| destroyOnHidden | Destroy the content after closing | `boolean` | `false` |
| forceRender | Pre-render the content before the first open | `boolean` | `false` |
| getContainer | Mount node, `false` mounts in place | `string \| HTMLElement \| (() => HTMLElement) \| false` | `document.body` |
| zIndex | z-index | `number` | Auto increment |
| round | Use rounded corners on the side facing the page | `boolean` | `true` |
| safeArea | Reserve the bottom safe area when sliding in from the bottom | `boolean` | `true` |
| lockScroll | Lock page scrolling while open | `boolean` | `true` |
| swipeToClose | Show a drag handle and support swiping down to close (only for `placement="bottom"`) | `boolean` | `false` |
| rootClass | Class name of the root node | `string` | - |
| rootStyle | Style of the root node (including the mask) | `CSSProperties` | - |
| classes | Semantic structure class names | `Record<SemanticDOM, string>` | - |
| styles | Semantic structure styles | `Record<SemanticDOM, CSSProperties>` | - |

`SemanticDOM`: `root` (root node), `mask` (mask), `section` (panel), `header`, `title`, `extra`, `body`, `footer`, `close` (close button), `handle` (drag handle).

### Events {#events}

| Event | Description | Type |
| --- | --- | --- |
| update:open | Fired when the visible state changes | `(open: boolean) => void` |
| close | Fired when the close button or the mask is clicked, ESC is pressed, or the drawer is swiped down to close | `(event?: Event) => void` |
| afterOpenChange | Fired after the open / close animation ends | `(open: boolean) => void` |

### Slots {#slots}

| Slot | Description |
| --- | --- |
| default | Drawer content |
| title | Title, takes precedence over the `title` prop |
| extra | Extra actions, takes precedence over the `extra` prop |
| footer | Footer, takes precedence over the `footer` prop |
| closeIcon | Custom close icon, takes precedence over the `closeIcon` prop |

### Methods {#methods}

| Name | Description | Type |
| --- | --- | --- |
| nativeElement | DOM node of the drawer panel | `HTMLElement` |

## Design Token {#design-token}

Customize through `theme.components.Drawer` of `ConfigProvider`, or override the CSS variables directly (on the root node that carries `rootClass`).

| Token | Description | Default |
| --- | --- | --- |
| `--am-drawer-size` | Default width of left / right drawers | `80%` |
| `--am-drawer-size-large` | Width of `large` left / right drawers | `100%` |
| `--am-drawer-max-height` | Maximum height of top / bottom drawers, also the height of `large` | `90%` |
| `--am-drawer-header-padding` | Padding of the header | `var(--am-padding-sm) var(--am-padding)` |
| `--am-drawer-body-padding` | Padding of the body | `var(--am-padding)` |
| `--am-drawer-footer-padding-block` | Vertical padding of the footer | `var(--am-padding-sm)` |
| `--am-drawer-footer-padding-inline` | Horizontal padding of the footer | `var(--am-padding)` |
| `--am-drawer-title-font-size` | Font size of the title | `var(--am-font-size-lg)` |
| `--am-drawer-close-size` | Size of the close icon | `18px` |
| `--am-drawer-handle-width` | Width of the drag handle | `36px` |
| `--am-drawer-handle-height` | Height of the drag handle | `4px` |
| `--am-drawer-handle-color` | Color of the drag handle | `var(--am-color-fill)` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-drawer-footer-padding` | `--am-drawer-footer-padding-block` `--am-drawer-footer-padding-inline` |

The panel background and border radius reuse `--am-popup-bg` and `--am-popup-border-radius` of Popup.

## Differences from PC {#diff}

- `placement` defaults to `'bottom'` (`'right'` on PC).
- The presets of `size` are computed as a ratio of the screen (fixed `378px` / `736px` on PC).
- `width` / `height` are still available and take precedence over `size` (deprecated on PC, where `size` wins).
- The close button sits at the end of the header by default (at the start on PC), adjustable with `closable.placement`; the `closable` object does not pass `aria-*` attributes through.
- `afterOpenChange` is an event (a prop on PC), use `@after-open-change`.
- The `close` event carries a `TouchEvent` when swiping down to close, and fires before `update:open`.
- `maskClosable` is not deprecated (deprecated on PC in favour of `mask.closable`), both work.
- `loading` shows a loading icon instead of a skeleton.
- `zIndex` has no default, stacking auto-increments (`1000` by default on PC).
- Adds `round`, `safeArea`, `lockScroll` and `swipeToClose`, and exposes `nativeElement`.
- `push` (pushing nested drawers), `resizable` (drag to resize), `focusable` (focus management), the `drawer` global config of ConfigProvider, the deprecated `destroyOnClose` and `*Style` props, and PC interaction events such as `keydown` and `mouseenter` are not supported.
- `classes` / `styles` only support the object form, not the function form; `wrapper` and `dragger` are not included, and `handle` is added.
- Design tokens: `footerPaddingBlock` and `footerPaddingInline` share the PC names; PC's `draggerSize` is not provided (there is no drag to resize, the swipe handle uses `--am-drawer-handle-*`); `zIndexPopup` is replaced by the `zIndex` prop and the automatically increasing stack order; the remaining variables are mobile additions.
