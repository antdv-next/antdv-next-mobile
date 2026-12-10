---
title: Segmented
subtitle: 分段控制器
description: 用于展示多个选项并允许用户选择其中单个选项。
group:
  title: 导航
  order: 3
---

## 何时使用 {#when-to-use}

- 在 2 ~ 5 个互斥的选项或视图之间切换，例如「日 / 周 / 月」。
- 选项数量少、标签短，希望所有选项始终可见。

API 与 Antdv Next 的 `Segmented` 对齐，选中滑块带有平滑的滑动动画。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/block.vue">撑满宽度</demo>
<demo src="./demo/size.vue">尺寸与形状</demo>
<demo src="./demo/icon.vue">图标</demo>
<demo src="./demo/disabled.vue">禁用</demo>
<demo src="./demo/vertical.vue">垂直方向</demo>
<demo src="./demo/custom.vue">自定义渲染与主题变量</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| options | 选项配置 | `(string \| number \| SegmentedLabeledOption)[]` | `[]` |
| value(v-model) | 当前选中的值 | `string \| number` | - |
| defaultValue | 默认选中的值 | `string \| number` | 第一个选项的值 |
| block | 宽度撑满父元素，选项等分宽度 | `boolean` | `false` |
| size | 尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| shape | 形状 | `'default' \| 'round'` | `'default'` |
| disabled | 是否禁用 | `boolean` | `false` |
| vertical | 垂直排列 | `boolean` | `false` |
| orientation | 排列方向，优先于 `vertical` | `'horizontal' \| 'vertical'` | `'horizontal'` |
| iconRender | 自定义图标，优先于 `option.icon`，无返回内容时回退到 `option.icon`；同名插槽优先 | `(option: SegmentedLabeledOption) => VNodeChild` | - |
| labelRender | 自定义文本，优先于 `option.label`，无返回内容时回退到 `option.label`；同名插槽优先 | `(option: SegmentedLabeledOption) => VNodeChild` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'item' \| 'icon' \| 'label', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'item' \| 'icon' \| 'label', CSSProperties>` | - |

### SegmentedLabeledOption

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| label | 选项文本 | `VueNode` | - |
| value | 选项的值 | `string \| number` | - |
| icon | 选项图标 | `VueNode` | - |
| disabled | 是否禁用该选项 | `boolean` | `false` |
| class | 选项类名 | `string` | - |
| ~~className~~ | 已废弃，请使用 `class` | `string` | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 选中项变化时触发 | `(value: string \| number) => void` |
| update:value | 选中项变化时触发，用于 `v-model:value` | `(value: string \| number) => void` |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| iconRender | 自定义图标，优先于 `iconRender` 属性与 `option.icon` | `SegmentedLabeledOption` |
| labelRender | 自定义文本，优先于 `labelRender` 属性与 `option.label` | `SegmentedLabeledOption` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Segmented` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-segmented-height` | 整体高度 | `var(--am-control-height-sm)` |
| `--am-segmented-track-padding` | 轨道内边距 | `2px` |
| `--am-segmented-font-size` | 字号 | `var(--am-font-size)` |
| `--am-segmented-item-padding-inline` | 选项水平内边距 | `var(--am-padding-sm)` |
| `--am-segmented-track-bg` | 轨道背景色 | `var(--am-color-fill-secondary)` |
| `--am-segmented-item-color` | 选项文字颜色 | `var(--am-color-text-secondary)` |
| `--am-segmented-item-selected-color` | 选中项文字颜色 | `var(--am-color-text)` |
| `--am-segmented-item-selected-bg` | 选中滑块背景色 | `var(--am-color-bg-elevated)` |
| `--am-segmented-item-active-bg` | 选项按压时的背景色 | `var(--am-color-fill-secondary)` |
| `--am-segmented-border-radius` | 轨道圆角 | `var(--am-border-radius)` |
| `--am-segmented-item-border-radius` | 选项与滑块圆角 | 轨道圆角减去内边距 |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-segmented-padding` | `--am-segmented-track-padding` |
| `--am-segmented-background` | `--am-segmented-track-bg` |
| `--am-segmented-color` | `--am-segmented-item-color` |
| `--am-segmented-selected-color` | `--am-segmented-item-selected-color` |
| `--am-segmented-selected-background` | `--am-segmented-item-selected-bg` |

## 与 PC 端的差异 {#diff}

- 选项不支持 `tooltip` 与 `title`（移动端没有 hover），也没有 hover 态，按压反馈使用 `:active`。
- 不支持 `name`：选项使用 `role="radio"` 的元素实现，不渲染原生 `<input type="radio">`。
- 键盘操作只支持 `Enter` 选中聚焦的选项，不支持方向键切换。
- `options` 的值类型固定为 `string | number`，不提供泛型参数。
- `classes` / `styles` 只支持对象形式，不支持函数形式，也不能通过 `ConfigProvider` 全局配置；主题通过 `theme.components.Segmented` 定制。
- `size` 取值为 `'small' | 'middle' | 'large'`，不接受 PC 端的 `'medium'` 别名。
- `iconRender` / `labelRender` 收到的原始值选项会补全为 `{ label, value }`（PC 端只有 `value`）。
- `iconRender` 优先于 `option.icon`（PC 端 `option.icon` 优先）。
- 选项的 `className` 为早期版本的命名，已废弃，请使用与 PC 端一致的 `class`。
- 主题变量：不提供 PC 的 `itemHoverColor`、`itemHoverBg`（悬浮态为 PC 交互）；`itemActiveBg` 对应按压态；其余变量为移动端新增。
