---
title: Notification
description: Prompt notification message globally.
group:
  title: Feedback
  order: 6
---

## When To Use {#when-to-use}

To display a notification as a card banner at the top (or bottom) of the screen. Typically it can be used in the following cases:

- A notification with complex content, made of a title and a description.
- A notification providing feedback based on the user interaction, or offering the next steps.
- A notification pushed by the application.

The API is aligned with `notification` of Antdv Next. On mobile it is styled as a full-width card banner that avoids the safe area and can be swiped away. For a short one-line feedback, use [Message](/components/message) or [Toast](/components/toast).

## Examples {#examples}

<demo src="./demo/basic.vue">Basic usage</demo>
<demo src="./demo/type.vue">Notification with icon</demo>
<demo src="./demo/duration.vue">Duration after which it closes</demo>
<demo src="./demo/actions.vue">Custom action buttons</demo>
<demo src="./demo/update.vue">Update notification content</demo>
<demo src="./demo/placement.vue">Placement</demo>
<demo src="./demo/stack.vue">Stack</demo>
<demo src="./demo/hooks.vue">Get context with hooks</demo>

## API

### Static methods {#static-methods}

- `notification.success(config)`
- `notification.error(config)`
- `notification.info(config)`
- `notification.warning(config)`
- `notification.open(config)`
- `notification.destroy(key?: Key)`: removes the notification of that `key` (all of them without a key) immediately, without firing `onClose`
- `notification.config(options)`
- `notification.useNotification(config)`

### NotificationArgsProps {#args-props}

The properties of `config` are as follows:

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| title | The title of the notification | `VueNode` | - |
| description | The content of the notification | `VueNode` | - |
| actions | Custom buttons, displayed below the content | `VueNode` | - |
| key | The unique identifier of the notification; one with the same `key` is updated in place and its timer restarts | `string \| number` | - |
| duration | Time in seconds before the notification is closed. `0` or `false` never closes it automatically | `number \| false` | `4.5` |
| showProgress | Show a progress bar of the auto-close timer | `boolean` | `false` |
| pauseOnHover | Whether the timer pauses while the notification is touched (or hovered with a mouse) | `boolean` | `true` |
| icon | Custom icon | `VueNode` | - |
| type | Type of the notification | `'success' \| 'info' \| 'warning' \| 'error'` | - |
| placement | Where it pops up. `topLeft` / `topRight` equal `top`, `bottomLeft` / `bottomRight` equal `bottom` | `NotificationPlacement` | `'top'` |
| closable | Whether to show the close button, or its config object | `boolean \| NotificationClosableType` | `true` |
| closeIcon | Custom close icon, `null` or `false` hides the close button | `VueNode` | - |
| class | Custom CSS class | `string` | - |
| style | Custom inline style | `CSSProperties` | - |
| classes | Class names of the semantic parts | `NotificationSemanticClassNames` | - |
| styles | Inline styles of the semantic parts | `NotificationSemanticStyles` | - |
| props | Attributes passed to the notification element, such as `data-*` and `aria-*` | `Record<string, any>` | - |
| role | The semantics of the notification content recognized by screen readers | `'alert' \| 'status'` | `'alert'` |
| onClick | Callback fired when the notification is tapped | `(event: MouseEvent) => void` | - |
| onClose | Fired when the notification is closed (timer, close button or swipe) | `() => void` | - |

Keys of the semantic `classes` / `styles`: `list` (the list of one edge), `wrapper` (the element around each notification), `root`, `icon`, `section`, `title`, `description`, `actions`, `close`, `progress`. `list` belongs to the container, so it only works in the config of `notification.config` / `useNotification(config)`.

### NotificationClosableType {#closabletype}

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| closeIcon | Custom close icon | `VueNode` | - |
| disabled | Whether the close button is disabled | `boolean` | `false` |
| onClose | Fired when the notification is closed | `() => void` | - |
| aria-* | Accessibility attributes passed to the close button, e.g. `aria-label` (defaults to "Close" of the locale) | `AriaAttributes` | - |

### Global configuration {#global-config}

`notification.config(options)`

```ts
notification.config({
  placement: 'bottom',
  bottom: 50,
  duration: 3,
  maxCount: 5,
})
```

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| top | Distance from the top of the viewport when popping up from the top (the top safe area is added automatically) | `number \| string` | `8` |
| bottom | Distance from the bottom of the viewport when popping up from the bottom (the bottom safe area is added automatically) | `number \| string` | `8` |
| placement | Default placement | `NotificationPlacement` | `'top'` |
| duration | Default time in seconds before a notification is closed | `number \| false` | `4.5` |
| maxCount | Max notifications shown at once; the earliest one is closed when exceeded (its `onClose` fires) | `number` | - |
| stack | Stack mode: notifications of one edge collapse into a stack above the threshold, tap to expand | `boolean \| { threshold?: number }` | `{ threshold: 3 }` |
| showProgress | Show a progress bar of the auto-close timer | `boolean` | `false` |
| pauseOnHover | Whether the timer pauses while the notification is touched | `boolean` | `true` |
| closable | Whether to show the close button | `boolean \| NotificationClosableType` | `true` |
| closeIcon | Custom close icon, `null` or `false` hides the close button | `VueNode` | - |
| classes | Class names of the semantic parts | `NotificationSemanticClassNames` | - |
| styles | Inline styles of the semantic parts | `NotificationSemanticStyles` | - |
| props | Default attributes of every notification, e.g. `data-*`, `aria-*`; the `props` of a call replace them as a whole (`notification.config` only) | `Record<string, any>` | - |
| getContainer | The mount node of the notifications | `() => HTMLElement` | `() => document.body` |
| appContext | App context, so globally registered components can be used inside the content | `AppContext` | - |

### notification.useNotification() {#use-notification}

Static methods render in a separate app whose theme and locale follow the global config of `ConfigProvider.config()`; they cannot read the `ConfigProvider` context of the calling site. Use `notification.useNotification()` when the context is needed:

```vue
<script setup lang="ts">
import { notification } from '@antdv-next/mobile'

const [api, ContextHolder] = notification.useNotification()
</script>

<template>
  <ContextHolder />
  <am-button @click="api.info({ title: 'Hello' })">
    Show
  </am-button>
</template>
```

`useNotification(config)` accepts the same config as `notification.config` (except `appContext` and `props`). `config` may also be a `ref` / `computed`: it is read on every open and render. `api` has the `open`, `success`, `error`, `info`, `warning` and `destroy` methods.

> The [App](/components/app) wrapper saves placing the `ContextHolder` by hand.

## Design Token {#design-token}

Customize through `theme.components.Notification` of `ConfigProvider`, or by overriding the CSS variables on `.am-notification` directly.

| Variable | Description | Default |
| --- | --- | --- |
| `--am-notification-z-index-popup` | z-index (when not assigned automatically) | `2010` |
| `--am-notification-top` | Distance from the top | `8px` |
| `--am-notification-bottom` | Distance from the bottom | `8px` |
| `--am-notification-margin` | Distance between the card and the left / right screen edges | `var(--am-margin-sm)` |
| `--am-notification-gap` | Gap between notifications | `var(--am-margin-xs)` |
| `--am-notification-width` | Max width of the card (centered on tablets / in landscape) | `480px` |
| `--am-notification-bg` | Background color | `var(--am-color-bg-elevated)` |
| `--am-notification-color` | Text color | `var(--am-color-text)` |
| `--am-notification-title-color` | Title color | `var(--am-color-text-heading)` |
| `--am-notification-description-color` | Description color | `var(--am-color-text-secondary)` |
| `--am-notification-font-size` | Font size | `var(--am-font-size)` |
| `--am-notification-title-font-size` | Title font size | `var(--am-font-size-lg)` |
| `--am-notification-padding` | Padding | `var(--am-padding-sm) var(--am-padding)` |
| `--am-notification-border-radius` | Border radius | `var(--am-border-radius-lg)` |
| `--am-notification-shadow` | Shadow | `var(--am-box-shadow)` |
| `--am-notification-icon-size` | Icon size | `22px` |
| `--am-notification-close-size` | Width of the close button | `24px` |
| `--am-notification-close-color` | Color of the close button | `var(--am-color-icon)` |
| `--am-notification-progress-height` | Height of the progress bar | `2px` |
| `--am-notification-progress-bg` | Color of the progress bar | `var(--am-color-primary)` |
| `--am-notification-stack-offset` | How far the cards behind peek out of a stack | `8px` |
| `--am-notification-stack-scale` | How much each layer of a stack shrinks | `0.05` |

The following old names still work (the old one wins when both are set); prefer the names aligned with antdv-next:

| Old | New |
| --- | --- |
| `--am-notification-z-index` | `--am-notification-z-index-popup` |
| `--am-notification-max-width` | `--am-notification-width` |
| `--am-notification-progress-color` | `--am-notification-progress-bg` |

## Differences from PC {#diff}

- Styled as a full-width card banner (screen width minus the side margins); the default `placement` is `top` (`topRight` on PC). `topLeft` / `topRight` map to `top`, `bottomLeft` / `bottomRight` map to `bottom`.
- `top` / `bottom` default to `8` (`24` on PC), accept a string with a unit, and the safe area is added automatically.
- Gestures: swipe towards its edge (up for a top notification, down for a bottom one) or sideways to close it, which fires `onClose`.
- A notification evicted by `maxCount` is closed like any other and fires its `onClose` (PC drops it silently).
- `pauseOnHover` means "pause the timer while touched" on mobile; hovering with a mouse works as well.
- A collapsed `stack` expands on tap (on hover on PC) and folds again on an outside tap; a tap on a collapsed stack does not fire `onClick`.
- `onClick` receives the `MouseEvent`.
- `closable`, `stack`, `classes` and `styles` work in both `notification.config` and `useNotification(config)` (PC supports each in only one of them).
- Type names carry the component prefix: `NotificationArgsProps` (`ArgsProps` on PC), `NotificationGlobalConfig` (`GlobalConfigProps`), `NotificationIconType` (`IconType`), `NotificationClosableType`.
- `classes` / `styles` only accept objects (no function form); there is no `listContent` semantic part (the list itself is the content container).
- `ConfigProvider` has no `notification` component config; use `notification.config()`, `useNotification(config)` or `<am-app :notification>`.
- Not supported: `prefixCls`, `rtl` (the direction follows `direction` of `ConfigProvider`), a `ShadowRoot` returned by `getContainer`.
- Design tokens: PC's `colorSuccessBg`, `colorErrorBg`, `colorInfoBg` and `colorWarningBg` are not provided (cards are not tinted by type); `width` is the max width of the card (it always spans a narrow screen); the remaining variables are mobile additions.
