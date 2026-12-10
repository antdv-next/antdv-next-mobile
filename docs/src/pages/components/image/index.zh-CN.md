---
title: Image
subtitle: 图片
description: 可设置填充模式、懒加载、占位与预览的图片。
group:
  title: 数据展示
  order: 5
---

## 何时使用 {#when-to-use}

- 需要展示图片，并希望统一处理加载中占位、加载失败容错时。
- 需要控制图片的填充模式（`cover` / `contain` ...）、圆角或懒加载时。
- 点击图片需要全屏预览、手势缩放时（预览能力由 [ImagePreview](/components/image-preview) 提供）。

API 与 Antdv Next 的 `Image` 对齐：`src`、`alt`、`width`、`height`、`fallback`、`placeholder`、`preview`、`Image.PreviewGroup`。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/fit.vue">填充模式</demo>
<demo src="./demo/shape.vue">圆角与圆形</demo>
<demo src="./demo/placeholder.vue">加载占位与容错</demo>
<demo src="./demo/lazy.vue">懒加载</demo>
<demo src="./demo/preview.vue">点击预览</demo>
<demo src="./demo/preview-group.vue">多张图片预览</demo>

## API

### Image

#### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| src | 图片地址 | `string` | - |
| alt | 图像描述 | `string` | - |
| width | 图像宽度，数字是设计稿上的长度，随 `--am-unit` / `theme.token.designWidth` 缩放 | `string \| number` | - |
| height | 图像高度，数字是设计稿上的长度，同 `width` | `string \| number` | - |
| fit | 图片填充模式，同 `object-fit` | `'contain' \| 'cover' \| 'fill' \| 'none' \| 'scale-down'` | `'fill'` |
| position | 图片位置，同 `object-position` | `string` | - |
| fallback | 加载失败时使用的容错地址，同时作用于自身的预览层 | `string` | - |
| placeholder | 加载占位。`true` 使用默认占位，`false` 不显示，也可传入节点，同名插槽优先 | `boolean \| VueNode` | `true` |
| preview | 点击后全屏预览，传入对象可配置预览。在 `ImagePreviewGroup` 内默认开启 | `boolean \| ImagePreviewConfig` | `false` |
| lazy | 是否懒加载，进入视口后才开始加载 | `boolean` | `false` |
| radius | 圆角，数字是设计稿上的长度，同 `width` | `string \| number` | - |
| round | 是否显示为圆形 | `boolean` | `false` |
| crossorigin | 同原生 `crossorigin` | `'anonymous' \| 'use-credentials' \| ''` | - |
| referrerpolicy | 同原生 `referrerpolicy` | `ImgHTMLAttributes['referrerpolicy']` | - |
| srcset | 同原生 `srcset`，用于按屏幕像素密度提供 2x / 3x 图 | `string` | - |
| sizes | 同原生 `sizes` | `string` | - |
| decoding | 同原生 `decoding` | `'async' \| 'auto' \| 'sync'` | - |
| loading | 同原生 `loading`（浏览器原生懒加载，`lazy` 属性为基于 IntersectionObserver 的实现） | `'eager' \| 'lazy'` | - |
| fetchpriority | 同原生 `fetchpriority` | `'high' \| 'low' \| 'auto'` | - |
| usemap | 同原生 `usemap` | `string` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名，`popup` 作用于预览层 | `{ root?, image?, placeholder?: string, popup?: Record<'root' \| 'image' \| 'index' \| 'footer', string> }` | - |
| styles | 语义化结构样式，`popup` 作用于预览层 | `{ root?, image?, placeholder?: CSSProperties, popup?: Record<'root' \| 'image' \| 'index' \| 'footer', CSSProperties> }` | - |

#### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| load | 图片加载完成时触发 | `(event: Event) => void` |
| error | 图片加载失败时触发 | `(event: Event) => void` |
| click | 点击图片时触发 | `(event: MouseEvent) => void` |
| openChange | 预览打开 / 关闭时触发 | `(open: boolean) => void` |
| afterOpenChange | 预览打开 / 关闭的动画结束后触发 | `(open: boolean) => void` |

#### 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| placeholder | 自定义加载占位，优先于 `placeholder` 属性 |
| fallback | 自定义加载失败时的内容 |

### ImagePreviewConfig

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| open | 是否显示预览（受控） | `boolean` | - |
| src | 预览时使用的地址，如缩略图对应的原图。设置后缩略图的 `srcset` / `sizes` 不会带到预览图上 | `string` | `src` |
| closable | 是否显示关闭图标 | `boolean` | `false` |
| closeIcon | 自定义关闭图标 | `VueNode` | - |
| closeOnClick | 单击是否关闭预览 | `boolean` | `true` |
| swipeToClose | 是否可以下拉关闭 | `boolean` | `true` |
| maxScale | 最大缩放倍数 | `number` | `3` |
| minScale | 最小缩放倍数 | `number` | `1/3` |
| doubleTapZoom | 双击缩放，传入数字为放大倍数 | `boolean \| number` | `true` |
| getContainer | 预览挂载的节点 | `string \| HTMLElement \| (() => HTMLElement) \| false` | `document.body` |
| zIndex | 预览层的 `z-index` | `number` | - |
| rootClass | 预览层根节点类名 | `string` | - |

### ImagePreviewGroup

也可以通过 `Image.PreviewGroup` 访问。

#### 属性 {#group-props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| items | 预览的图片数组，未设置时收集分组内的 `Image`。对象的字段见 [ImagePreviewImage](/components/image-preview#image-preview-image) | `(string \| ImagePreviewImage)[]` | - |
| preview | 预览参数，为 `false` 时禁用 | `boolean \| ImagePreviewGroupConfig` | `true` |
| fallback | 预览层图片加载失败时的容错地址，同时是分组内 `Image` 的默认 `fallback` | `string` | - |
| classes | 语义化结构类名。分组自身不渲染节点，只有预览层 `popup` | `{ popup?: Record<'root' \| 'image' \| 'index' \| 'footer', string> }` | - |
| styles | 语义化结构样式 | `{ popup?: Record<'root' \| 'image' \| 'index' \| 'footer', CSSProperties> }` | - |

`ImagePreviewGroupConfig` 在 `ImagePreviewConfig` 的基础上增加：

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| current | 当前预览图的索引（受控） | `number` | - |
| loop | 是否循环切换 | `boolean` | `true` |
| showIndex | 是否显示页码 | `boolean` | `true` |
| countRender | 自定义页码内容，`current` 从 1 开始，同名插槽优先 | `(current: number, total: number) => VueNode` | - |

#### 事件 {#group-events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| openChange | 预览打开 / 关闭时触发 | `(open: boolean, info: { current: number }) => void` |
| change | 切换预览图时触发 | `(current: number, prevCurrent: number) => void` |
| afterOpenChange | 预览打开 / 关闭的动画结束后触发 | `(open: boolean) => void` |

#### 插槽 {#group-slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 分组内的内容，其中开启预览的 `Image` 会被收集 | - |
| countRender | 自定义页码内容，优先于 `preview.countRender`。`current` 从 1 开始 | `{ current: number, total: number }` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Image` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-image-placeholder-bg` | 占位背景色 | `var(--am-color-fill-tertiary)` |
| `--am-image-placeholder-color` | 占位图标与文字颜色 | `var(--am-color-text-quaternary)` |
| `--am-image-placeholder-icon-size` | 占位图标大小 | `28px` |
| `--am-image-placeholder-font-size` | 占位文字大小 | `var(--am-font-size-sm)` |
| `--am-image-border-radius` | 圆角 | `0` |

## 与 PC 端的差异 {#diff}

- `preview` 默认为 `false`（PC 为 `true`）：移动端图片多位于可点击的卡片 / 列表中，需要预览时显式开启，或放入 `ImagePreviewGroup`。
- 预览层为移动端的 [ImagePreview](/components/image-preview)：手势缩放、双击放大、下拉关闭，代替 PC 的工具栏。因此不支持 `actionsRender`、`imageRender`、`icons`、`cover`、`mask`、`scaleStep`、`movable`、`wheel`、`focusTrap`、`onTransform`、`motionName`；需要底部操作栏或自定义图片节点时直接使用 `ImagePreview` 的 `footer` / `image` 插槽。
- 预览配置新增移动端选项 `closeOnClick`、`swipeToClose`、`doubleTapZoom`，分组新增 `loop`、`showIndex`。关闭图标默认不显示（单击 / 下拉即可关闭），由 `closable` 开启，而不是 PC 的 `closeIcon: false` 关闭。`maxScale` / `minScale` 默认为 `3` / `1/3`（PC 为 `50` / `1`）。
- `preview.onOpenChange` / `onChange` / `afterOpenChange` 改为组件事件 `openChange` / `change` / `afterOpenChange`，参数与 PC 一致。
- `countRender` 插槽的参数为对象 `{ current, total }`；`preview.countRender` 与 PC 相同，为 `(current, total)`，`current` 均从 1 开始。
- 语义化结构为 `root` / `image` / `placeholder`（没有悬浮的 `cover`）；`popup` 的子结构为 `root` / `image` / `index` / `footer`（PC 为 `root` / `mask` / `body` / `footer` / `actions` / `close`）。`classes` / `styles` 只支持对象，不支持函数形式。预览层根类名使用 `preview.rootClass`（PC 为 `rootClassName`）。
- `placeholder` 默认显示内置占位（PC 默认不显示）；加载失败且没有 `fallback` 地址时展示带图标的失败提示，`fallback` 插槽用于自定义失败内容（PC 的 `fallback` 插槽返回容错地址）。
- `ImagePreviewGroup` 的 `fallback` 与 PC 一样作用于预览层的图片，并且还是分组内 `Image` 的默认容错地址；分组的预览层只使用分组的 `fallback`，不使用单个 `Image` 的 `fallback`。
- 预览层的图片与缩略图使用相同的 `alt`、`crossorigin`、`referrerpolicy`、`srcset`、`sizes`（PC 会传递所有 `<img>` 属性，`decoding` / `loading` / `fetchpriority` / `usemap` 不会传递）；设置了 `preview.src` 时不传递 `srcset` / `sizes`，否则浏览器会优先使用缩略图的 `srcset`。`items` 的对象支持 `src`、`alt` 与上述原生属性。
- 原生 `<img>` 属性需通过同名属性传入（`srcset`、`sizes`、`decoding`、`loading`、`fetchpriority`、`usemap`、`crossorigin`、`referrerpolicy`）；其余未声明的 attribute 会落在根节点上，而不是 `<img>`。
- 不支持 `ConfigProvider` 的 `image` 全局配置，也没有 PC 已废弃的 `wrapperStyle`、`preview.visible` 等属性。
- 新增 `fit`、`position`、`lazy`、`radius`、`round` 属性与 `load` 事件。
- 主题变量：预览由 [ImagePreview](/components/image-preview#design-token) 负责，PC 的 `zIndexPopup` 由 `--am-image-preview-z-index` 代替，`previewOperationColor` 由 `--am-image-preview-color` 代替，`previewOperationSize` 由 `--am-image-preview-close-size` 代替；不提供 `previewOperationHoverColor`（悬浮态）、`previewOperationColorDisabled`（没有操作栏按钮）；其余变量为移动端新增。
