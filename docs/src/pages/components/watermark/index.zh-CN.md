---
title: Watermark
subtitle: 水印
description: 给页面的某个区域加上水印。
group:
  title: 数据展示
  order: 5
---

## 何时使用 {#when-to-use}

- 页面需要添加水印标识版权时使用。
- 适用于防止信息盗用，例如内部资料、个人敏感信息、截图溯源。

API 与 Antdv Next 的 `Watermark` 对齐：基于 Canvas 绘制，支持文字 / 多行文字 / 图片水印，水印节点被删除或篡改后会自动恢复。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基本用法</demo>
<demo src="./demo/multi-line.vue">多行水印</demo>
<demo src="./demo/image.vue">图片水印</demo>
<demo src="./demo/custom.vue">自定义配置</demo>
<demo src="./demo/full-page.vue">全屏水印</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| content | 水印文字内容，数组表示多行；传入 [WatermarkText](#watermarktext) 对象可为每行单独设置字体样式 | `string \| WatermarkText \| (string \| WatermarkText)[]` | - |
| image | 图片源，建议使用 2 倍或 3 倍图，优先级高于 `content`（加载失败时回退到文字） | `string` | - |
| width | 水印的宽度，默认为 `content` 自身的宽度 | `number` | `120`（图片） |
| height | 水印的高度，默认为 `content` 自身的高度 | `number` | `64`（图片） |
| rotate | 水印绘制时旋转的角度，单位 `°` | `number` | `-22` |
| zIndex | 水印层的 `z-index` | `number` | `9` |
| gap | 水印之间的间距 `[水平, 垂直]` | `[number, number]` | `[100, 100]` |
| offset | 水印距离容器左上角的偏移量，默认为 `gap / 2` | `[number, number]` | `[gap[0] / 2, gap[1] / 2]` |
| font | 文字样式 | [WatermarkFont](#watermarkfont) | - |
| fullPage | 是否覆盖整个视口（`position: fixed`） | `boolean` | `false` |
| rootClass | 根节点类名 | `string` | - |

### WatermarkFont {#watermarkfont}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| color | 字体颜色，默认跟随主题（`--am-watermark-color`） | `string \| CanvasGradient \| CanvasPattern` | `var(--am-color-fill)` |
| fontSize | 字体大小 | `number \| string` | `16` |
| fontWeight | 字体粗细 | `'normal' \| 'lighter' \| 'bold' \| 'bolder' \| number` | `'normal'`（即 `400`） |
| fontFamily | 字体类型 | `string` | `'sans-serif'` |
| fontStyle | 字体样式 | `'none' \| 'normal' \| 'italic' \| 'oblique'` | `'normal'` |
| textAlign | 文本对齐方向 | `'left' \| 'right' \| 'center' \| 'start' \| 'end'` | `'center'` |

### WatermarkText {#watermarktext}

用于为多行水印的每一行单独配置字体样式。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| text | 该行文字内容 | `string` | - |
| font | 该行字体样式，会与组件级 `font` 合并 | [WatermarkFont](#watermarkfont) | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| remove | 水印节点被外部删除或篡改时触发（水印会立即恢复） | `() => void` |

### 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| default | 需要添加水印的内容 |

### 方法 {#methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| nativeElement | 根节点 | `HTMLDivElement` |
| render | 手动重绘水印，例如通过 `<html>` 上的类名切换暗色模式之后 | `() => void` |

## 主题变量 {#design-token}

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-watermark-color` | 默认的水印文字颜色（绘制时解析为实际色值） | `var(--am-color-fill)` |

## 与 PC 端的差异 {#diff}

- 新增 `fullPage`，一个属性即可覆盖整个移动端页面。
- 不支持 `inherit`（PC 端用于把水印透传给 Modal / Drawer）：移动端弹层请使用 `fullPage` 水印覆盖，并把 `zIndex` 调到弹层之上（默认 `9` 位于弹层之下）。
- 默认文字颜色来自 CSS 变量 `--am-watermark-color`（PC 端为主题 token），经由 `ConfigProvider` 切换主题时自动重绘；使用其他方式切换主题时可调用新增的 `render()` 方法。
- `remove` 在水印节点被删除**或其 `style` / `class` / `hidden` 被篡改**时都会触发（PC 端仅在节点被移除时触发，篡改时静默重绘）。
- 文字的水平位置跟随 `textAlign`（`left` 贴左、`right` 贴右），PC 端始终以水印中线为锚点。
- 没有文字内容也没有图片时不渲染水印层（PC 端保留一个空白层）。
