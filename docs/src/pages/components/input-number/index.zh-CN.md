---
title: InputNumber
subtitle: 数字输入框
description: 通过点击按钮或键盘输入范围内的数值，移动端默认呈现为步进器。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

当需要获取标准数值时，例如商品数量、人数、金额。

API 与 Antdv Next 的 `InputNumber` 对齐，移动端默认使用 `mode="spinner"`（− / + 按钮位于两侧的步进器），支持长按连续增减，并唤起数字键盘。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/range.vue">范围与步长</demo>
<demo src="./demo/formatter.vue">精度与格式化</demo>
<demo src="./demo/size.vue">尺寸与形态</demo>
<demo src="./demo/mode.vue">输入框模式与自定义按钮</demo>
<demo src="./demo/allow-clear.vue">清除按钮与小数分隔符</demo>
<demo src="./demo/disabled.vue">状态</demo>
<demo src="./demo/form.vue" full>在表单中使用</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值，支持 `v-model:value`，`null` 表示空 | `number \| string \| null` | - |
| defaultValue | 初始值 | `number \| string \| null` | - |
| min | 最小值 | `number \| string` | `-Infinity` |
| max | 最大值 | `number \| string` | `Infinity` |
| step | 每次改变步数，可以为小数 | `number \| string` | `1` |
| precision | 数值精度（小数位数） | `number` | - |
| mode | 展示模式：`spinner` 为两侧带按钮的步进器，`input` 为撑满宽度的输入框 | `'spinner' \| 'input'` | `'spinner'` |
| controls | 是否显示增减按钮，也可设置自定义图标 | `boolean \| { upIcon?: VueNode, downIcon?: VueNode }` | `true` |
| formatter | 指定输入框展示值的格式；仅在提交时（失焦 / 步进 / 外部赋值）调用，`info.userTyping` 恒为 `false` | `(value: number \| string, info: { userTyping: boolean, input: string }) => string` | - |
| parser | 指定从 `formatter` 里转换回数字的方式 | `(displayValue: string) => number \| string` | - |
| decimalSeparator | 小数点分隔符（如 `','`），展示时替换小数点，输入时还原；设置 `formatter` / `parser` 后不生效 | `string` | - |
| stringMode | 字符值模式，`change` 返回字符串（保留精度与末尾 0） | `boolean` | `false` |
| changeOnBlur | 失焦时是否提交（修正范围、格式化）输入的内容 | `boolean` | `true` |
| keyboard | 是否启用键盘上下键步进 | `boolean` | `true` |
| longPress | 长按按钮是否连续步进 | `boolean` | `true` |
| disabled | 禁用 | `boolean` | `false` |
| readOnly | 只读（也可写作 `readonly`） | `boolean` | `false` |
| allowClear | 是否显示清除按钮，清空后的值为 `null` | `boolean` \| [AllowClearConfig](#allowclearconfig) | `false` |
| prefix | 前缀，同名插槽优先 | `VueNode` | - |
| suffix | 后缀，同名插槽优先 | `VueNode` | - |
| placeholder | 占位文本 | `string` | - |
| status | 校验状态 | `'error' \| 'warning' \| 'success' \| 'validating'` | - |
| size | 尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| variant | 形态变体 | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'`（表单内为 `'borderless'`） |
| inputmode | 虚拟键盘类型，需要输入负数时可设为 `'text'` | `string` | `'decimal'` |
| autofocus | 自动聚焦 | `boolean` | `false` |
| name | 原生 `name` | `string` | - |
| id | 原生输入框的 `id`，在 `FormItem` 中默认使用字段 id | `string` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'input' \| 'prefix' \| 'suffix' \| 'clear' \| 'action', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'input' \| 'prefix' \| 'suffix' \| 'clear' \| 'action', CSSProperties>` | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| update:value | 值变化时触发 | `(value: number \| string \| null) => void` |
| change | 变化回调 | `(value: number \| string \| null) => void` |
| input | 输入时触发，参数为原始文本 | `(text: string) => void` |
| step | 点击按钮或键盘上下键步进时触发 | `(value: number \| string, info: { offset: number \| string, type: 'up' \| 'down', emitter: 'handler' \| 'keyboard' }) => void` |
| pressEnter | 按下回车的回调 | `(event: KeyboardEvent) => void` |
| focus | 获得焦点 | `(event: FocusEvent) => void` |
| blur | 失去焦点 | `(event: FocusEvent) => void` |
| clear | 点击清除按钮时触发 | `() => void` |

### 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| prefix | 前缀，优先于 `prefix` 属性 |
| suffix | 后缀，优先于 `suffix` 属性 |
| upIcon | 自定义「加」按钮图标，优先于 `controls.upIcon` |
| downIcon | 自定义「减」按钮图标，优先于 `controls.downIcon` |
| clearIcon | 自定义清除图标，优先于 `allowClear.clearIcon` |

### AllowClearConfig {#allowclearconfig}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| clearIcon | 自定义清除图标，同名插槽优先 | `VueNode` | - |
| disabled | 是否禁用（隐藏）清除按钮 | `boolean` | `false` |
| label | 清除按钮的无障碍名称 | `string` | 语言包中的「清除」 |

### 方法 {#methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| focus | 获取焦点，`cursor` 指定聚焦后的光标位置（`'all'` 为全选） | `(options?: { preventScroll?: boolean, cursor?: 'start' \| 'end' \| 'all' }) => void` |
| blur | 取消焦点 | `() => void` |
| input | 原生 `input` 元素 | `HTMLInputElement` |
| nativeElement | 根元素 | `HTMLElement` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.InputNumber` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-input-number-height` | 高度（同时也是按钮宽度） | `var(--am-control-height-sm)` |
| `--am-input-number-input-font-size` | 文字大小 | `var(--am-font-size-lg)` |
| `--am-input-number-padding-inline` | 输入区水平内边距 | `var(--am-padding-xxs)`（`mode="input"` 为 `var(--am-padding-sm)`） |
| `--am-input-number-input-width` | 步进器中输入区的宽度 | `48px` |
| `--am-input-number-gap` | 按钮与输入区的间距 | `2px` |
| `--am-input-number-border-radius` | 圆角 | `var(--am-border-radius-sm)` |
| `--am-input-number-color` | 文字颜色 | `var(--am-color-text)` |
| `--am-input-number-background` | 输入区背景色 | `var(--am-color-bg-container)` |
| `--am-input-number-filled-background` | `filled` / `borderless` 形态输入区背景色 | `var(--am-color-fill-tertiary)` |
| `--am-input-number-border-color` | 边框颜色 | `var(--am-color-border)` |
| `--am-input-number-active-border-color` | 聚焦时的边框与光标颜色 | `var(--am-color-primary)` |
| `--am-input-number-active-bg` | `filled` 形态聚焦时输入区的背景色 | `var(--am-input-number-background)` |
| `--am-input-number-action-color` | 按钮图标颜色 | `var(--am-color-primary)` |
| `--am-input-number-handle-bg` | 按钮背景色 | `var(--am-color-fill-tertiary)` |
| `--am-input-number-handle-active-bg` | 按钮按压背景色 | `var(--am-color-fill)` |
| `--am-input-number-handle-width` | 按钮宽度 | `var(--am-input-number-height)` |
| `--am-input-number-handle-font-size` | 按钮图标大小 | `0.85em` |
| `--am-input-number-clear-size` | 清除图标大小 | `16px` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-input-number-font-size` | `--am-input-number-input-font-size` |
| `--am-input-number-action-background` | `--am-input-number-handle-bg` |
| `--am-input-number-action-active-background` | `--am-input-number-handle-active-bg` |

## 与 PC 端的差异 {#diff}

- 默认 `mode="spinner"`（PC 默认为 `input`）：− / + 按钮位于两侧，触控区域更大，支持长按连续步进（`longPress`）。
- `controls` 仅作用于 `mode="spinner"`，`mode="input"` 不渲染步进按钮（PC 的悬浮小箭头无法触控）；禁用 / 只读时按钮保留并置为禁用（PC 会隐藏），避免步进器宽度跳动。
- `inputmode` 默认为 `'decimal'` 以唤起数字键盘；不支持 `type`（`type="number"` 在移动端浏览器上会破坏格式化与光标），请用 `inputmode` 选择键盘。
- `allowClear` 的清除按钮在有内容时始终显示（无悬浮态）；步进器模式下会预留按钮位置；`allowClear` 配置不支持 `tabIndex`。
- `formatter` 只在提交时（失焦 / 步进 / 外部赋值）调用，输入过程中不格式化，因此 `info.userTyping` 恒为 `false`、`info.input` 恒为 `''`。
- 新增 `longPress`、`inputmode` 属性与 `upIcon` / `downIcon` 插槽；`autofocus` / `name` / `id` / `readonly` 为显式属性并作用于原生 input，其余 attrs（含 `tabindex`）落在根节点。
- 不支持 `changeOnWheel`（`step` 事件的 `emitter` 没有 `'wheel'`）以及 PC 已废弃的 `addonBefore` / `addonAfter`、`bordered`（请使用 `Space.Compact`、`variant`）。
- 鼠标类事件与 `keydown` / `keyup` / `compositionstart` / `compositionend` / `beforeinput` 不是组件事件，监听器会作为原生事件落在根节点上。
- `classes` / `styles` 仅支持对象形式，且没有 `actions`（两个按钮分列两侧，没有共同的容器，请使用 `action`）。
- `stringMode` 基于原生数值运算，不提供超出 `Number` 精度的高精度小数支持。
- `min` / `max` 缺省时不限制范围。
- 主题变量：不提供 PC 的 `handleVisible`、`handleHoverColor`、`handleBorderColor`、`filledHandleBg`、`handleOpacity`、`handleVisibleWidth`、`addonBg`、`hoverBorderColor`、`hoverBg`、`activeShadow`、`errorActiveShadow`、`warningActiveShadow`（悬浮显示的小箭头、前后置标签与聚焦外发光为 PC 交互）；`controlWidth` 由 `--am-input-number-input-width` 代替，`paddingBlock` / `paddingBlockSM` / `paddingBlockLG` 由 `--am-input-number-height` 代替，`paddingInlineSM` / `paddingInlineLG`、`inputFontSizeSM` / `inputFontSizeLG` 由不区分尺寸的 `--am-input-number-padding-inline`、`--am-input-number-input-font-size` 代替；其余变量为移动端新增。
