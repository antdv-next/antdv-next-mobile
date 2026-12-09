---
title: Steps
subtitle: 步骤条
description: 引导用户按照流程完成任务的导航条。
group:
  title: 导航
  order: 3
---

## 何时使用 {#when-to-use}

- 任务较复杂或存在先后关系时，将其分解成一系列步骤，降低用户的认知负担。
- 展示订单、物流、审批等流程的当前进度。

API 与 Antdv Next 的 `Steps` 对齐（`items`、`current`、`status`、`orientation`、`titlePlacement`、`type` 等）。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/status.vue">步骤状态</demo>
<demo src="./demo/vertical.vue">竖向步骤条</demo>
<demo src="./demo/dot.vue">点状步骤条</demo>
<demo src="./demo/icon.vue">自定义图标</demo>
<demo src="./demo/title-placement.vue">标题位置与尺寸</demo>
<demo src="./demo/clickable.vue">可点击切换</demo>
<demo src="./demo/max-count.vue">折叠步骤与文字省略</demo>
<demo src="./demo/percent.vue">进度与描边风格</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| items | 步骤配置 | [StepsItem](#stepsitem)[] | `[]` |
| current(v-model) | 当前步骤，从 `initial` 开始计数 | `number` | `0` |
| initial | 起始序号 | `number` | `0` |
| status | 当前步骤的状态 | `'wait' \| 'process' \| 'finish' \| 'error'` | `'process'` |
| orientation | 步骤条方向 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| titlePlacement | 标题相对图标的位置，仅水平方向生效 | `'horizontal' \| 'vertical'` | `'vertical'` |
| type | 步骤条类型 | `'default' \| 'dot'` | `'default'` |
| variant | 形态变体 | `'filled' \| 'outlined'` | `'filled'` |
| size | 尺寸，`medium` 等同于 `middle`；`large` 与 `middle` 外观一致。未设置时跟随 `ConfigProvider` 的 `componentSize` | `'small' \| 'middle' \| 'medium' \| 'large'` | `'middle'` |
| maxCount | 最多展示的步骤数，超出的步骤折叠为省略号（首尾与当前步骤始终保留），不小于 `3` 时生效 | `number` | - |
| ellipsis | 标题、子标题与描述超出时单行省略 | `boolean` | `false` |
| percent | 进行中步骤的进度（0 - 100），在图标外绘制进度环，`type="dot"` 时无效 | `number` | - |
| iconRender | 自定义图标渲染，同名插槽优先 | `(ctx: StepsIconRenderContext) => VNodeChild` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'item' \| 'itemIcon' \| 'itemSection' \| 'itemHeader' \| 'itemTitle' \| 'itemSubtitle' \| 'itemContent' \| 'itemRail', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'item' \| 'itemIcon' \| 'itemSection' \| 'itemHeader' \| 'itemTitle' \| 'itemSubtitle' \| 'itemContent' \| 'itemRail', CSSProperties>` | - |
| ~~direction~~ | 请使用 `orientation` | `'horizontal' \| 'vertical'` | - |
| ~~labelPlacement~~ | 请使用 `titlePlacement` | `'horizontal' \| 'vertical'` | - |
| ~~progressDot~~ | 请使用 `type="dot"` | `boolean` | `false` |
| ~~size="default"~~ | 请使用 `size="middle"` | - | - |

### StepsItem

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| key | 唯一标识，默认使用索引 | `PropertyKey` | - |
| title | 标题 | `VueNode` | - |
| subTitle | 子标题 | `VueNode` | - |
| content | 步骤的详情描述 | `VueNode` | - |
| icon | 自定义图标 | `VueNode` | - |
| status | 指定状态，未设置时根据 `current` 自动推导 | `'wait' \| 'process' \| 'finish' \| 'error'` | - |
| disabled | 禁用点击 | `boolean` | `false` |
| class | 步骤类名 | `string` | - |
| style | 步骤样式 | `CSSProperties` | - |
| classes | 该步骤的语义化结构类名，合并在组件的 `classes` 之后 | `Record<'root' \| 'icon' \| 'section' \| 'header' \| 'title' \| 'subtitle' \| 'content' \| 'rail', string>` | - |
| styles | 该步骤的语义化结构样式，合并在组件的 `styles` 之后 | `Record<'root' \| 'icon' \| 'section' \| 'header' \| 'title' \| 'subtitle' \| 'content' \| 'rail', CSSProperties>` | - |
| onClick | 点击步骤时触发（当前步骤同样触发），设置后无需监听 `change` 该步骤也可点击 | `(event: MouseEvent) => void` | - |
| ~~description~~ | 请使用 `content` | `VueNode` | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 点击切换步骤时触发。监听该事件（或使用 `v-model:current`）后步骤才可点击 | `(current: number) => void` |
| update:current | 点击切换步骤时触发，用于 `v-model:current` | `(current: number) => void` |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| iconRender | 自定义图标渲染，优先于 `iconRender` 属性与 `item.icon` | [StepsIconRenderContext](#stepsiconrendercontext) |

### StepsIconRenderContext

`iconRender` 属性与插槽的参数。`oriNode` 与 `info` 与 Antdv Next 一致，其余为移动端保留的快捷字段。折叠出的省略号步骤不会调用 `iconRender`。

| 属性 | 说明 | 类型 |
| --- | --- | --- |
| oriNode | 默认图标（序号、对勾、叉号、圆点或 `item.icon`），可用来包裹而不是替换默认图标 | `VNodeChild` |
| info | 步骤信息，`index` 为步骤序号（`initial + 下标`） | `{ index: number, active: boolean, item: StepsItem, status: StepsStatus }` |
| item | 同 `info.item` | `StepsItem` |
| index | 在 `items` 中的下标，从 0 开始（不含 `initial`） | `number` |
| status | 同 `info.status` | `StepsStatus` |
| active | 同 `info.active` | `boolean` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Steps` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-steps-icon-size` | 图标容器尺寸 | `28px` |
| `--am-steps-icon-size-sm` | 小号步骤条的图标容器尺寸 | `22px` |
| `--am-steps-icon-font-size` | 序号字号 | `var(--am-font-size)` |
| `--am-steps-custom-icon-font-size` | 自定义图标字号 | `22px` |
| `--am-steps-dot-size` | 点状步骤条的圆点尺寸 | `8px` |
| `--am-steps-progress-size` | `percent` 进度环的直径 | `calc(var(--am-steps-icon-size) + 8px)` |
| `--am-steps-title-font-size` | 标题字号 | `var(--am-font-size)` |
| `--am-steps-title-line-height` | 标题行高 | `22px` |
| `--am-steps-content-font-size` | 描述字号 | `var(--am-font-size-sm)` |
| `--am-steps-rail-size` | 连接线粗细 | `var(--am-line-width)` |
| `--am-steps-rail-color` | 连接线颜色 | `var(--am-color-border)` |
| `--am-steps-rail-gap` | 连接线与图标的间距 | `6px` |
| `--am-steps-process-color` | 进行中的颜色 | `var(--am-color-primary)` |
| `--am-steps-finish-color` | 已完成的颜色 | `var(--am-color-primary)` |
| `--am-steps-error-color` | 错误的颜色 | `var(--am-color-error)` |
| `--am-steps-wait-color` | 等待中的颜色 | `var(--am-color-text-tertiary)` |
| `--am-steps-item-gap` | 竖向步骤之间的间距 | `var(--am-padding)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-steps-icon-size`（small） | `--am-steps-icon-size-sm` |

## 与 PC 端的差异 {#diff}

- 水平方向的 `titlePlacement` 默认为 `vertical`（标题在图标下方），更适合窄屏；PC 端默认为 `horizontal`。
- `type` 只支持 `default` 和 `dot`，不支持 `navigation`、`inline`、`panel`（依赖悬停提示或桌面宽度），因此也没有仅用于 `inline` 的 `offset`。
- 不支持 `responsive`（手机始终低于断点）与 `prefixCls`；`progressDot` 只支持布尔值，自定义渲染请使用 `iconRender`。
- `iconRender` 的参数在 PC 端的 `{ oriNode, info }` 之外保留了 `item`、`index`、`status`、`active` 快捷字段，`info` 多了 `status`、没有 `components`；`oriNode` 是图标容器内的内容，省略号步骤不调用 `iconRender`。
- `classes` / `styles` 只支持对象，不支持函数形式；没有 `itemWrapper`，步骤节点本身（`item`）即图标与内容的容器。
- `size` 额外接受 `large`（外观同 `middle`）。
- `variant` 不读取 `ConfigProvider` 的全局配置，未设置时固定为 `filled`。
- 不传 `current` 时组件内部维护当前步骤（非受控），PC 端只支持受控；可点击时当前步骤不带 `role="button"`（除非设置了 `onClick`）。
- `change` 与 `update:current` 的触发顺序为先 `update:current` 后 `change`（PC 端相反）。
- 主题变量：不提供 PC 的 `iconTop`、`customIconTop`（图标由 flex 居中）、`navArrowColor`、`navContentMaxWidth`（没有 `navigation` 类型）与已废弃的 `descriptionMaxWidth`；`customIconSize` 由 `--am-steps-icon-size` 代替（自定义图标共用图标容器），`dotCurrentSize` 由当前圆点固定放大 1.25 倍代替；`titleLineHeight` 在 PC 已废弃，移动端仍用于标题行高（长度值）；其余变量为移动端新增。
