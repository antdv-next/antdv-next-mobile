---
title: Input
subtitle: 输入框
description: 通过键盘输入内容，是最基础的表单域的包装。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

- 需要用户输入表单域内容时。
- 提供多行输入 `TextArea`、搜索栏 `InputSearch`、密码框 `InputPassword` 与验证码 `InputOTP`。

API 与 Antdv Next 的 `Input` 对齐，移动端字号不小于 16px（避免 iOS 聚焦缩放），清除按钮默认只在聚焦时显示，并处理了输入法组合输入。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/variant.vue">形态变体</demo>
<demo src="./demo/size.vue">三种尺寸</demo>
<demo src="./demo/affix.vue">前缀、后缀与字数</demo>
<demo src="./demo/count.vue">定制计数与修饰符</demo>
<demo src="./demo/status.vue">状态</demo>
<demo src="./demo/textarea.vue">多行文本</demo>
<demo src="./demo/search.vue">搜索栏</demo>
<demo src="./demo/password.vue">密码框</demo>
<demo src="./demo/otp.vue">验证码</demo>

## API

### Input 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value | 输入框内容，支持 `v-model:value` 及 `.trim` / `.number` / `.lazy` 修饰符 | `string \| number \| null` | - |
| defaultValue | 输入框默认内容 | `string \| number` | - |
| valueModifiers | `v-model:value` 的修饰符，由 `v-model:value.trim` 等自动传入 | `{ trim?: boolean, number?: boolean, lazy?: boolean }` | - |
| placeholder | 占位文本 | `string` | - |
| disabled | 是否禁用 | `boolean` | `false` |
| readOnly | 是否只读（也可写作 `readonly`） | `boolean` | `false` |
| maxlength | 最大长度（原生硬限制）；通过代码设置的值超出时会标记为超限 | `number` | - |
| minlength | 原生 `minlength` | `number` | - |
| showCount | 是否展示字数，可自定义格式 | `boolean \| { formatter: (info: { value: string, count: number, maxLength?: number }) => VueNode }` | `false` |
| count | 字符计数配置 | [CountConfig](#countconfig) | - |
| changeOnComposing | 输入法组合输入期间是否也触发 `change` / `update:value` | `boolean` | `false` |
| allowClear | 是否显示清除按钮，可自定义图标 | `boolean \| { clearIcon?: VueNode }` | `false` |
| clearTrigger | 清除按钮的显示时机 | `'focus' \| 'always'` | `'focus'` |
| prefix | 前缀，同名插槽优先 | `VueNode` | - |
| suffix | 后缀，同名插槽优先 | `VueNode` | - |
| size | 控件大小 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| status | 校验状态 | `'error' \| 'warning'` | - |
| variant | 形态变体 | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'`（表单内为 `'borderless'`） |
| type | 原生 `input` 的 `type` | `string` | `'text'` |
| inputMode | 虚拟键盘类型：`text` / `numeric` / `decimal` / `tel` / `email` / `url` / `search`（也可写作 `inputmode`） | `string` | - |
| enterkeyhint | 虚拟键盘回车键的文案：`done` / `go` / `next` / `search` / `send` | `string` | - |
| align | 文字对齐方式 | `'start' \| 'center' \| 'end'` | `'start'` |
| autoFocus | 自动聚焦（也可写作 `autofocus`） | `boolean` | `false` |
| autoComplete | 原生 `autocomplete`（也可写作 `autocomplete`） | `string` | - |
| pattern | 原生 `pattern` | `string` | - |
| autocapitalize | 原生 `autocapitalize`：`off` / `none` / `sentences` / `words` / `characters` | `string` | - |
| autocorrect | 原生 `autocorrect`：`on` / `off` | `string` | - |
| spellcheck | 原生 `spellcheck` | `boolean` | - |
| tabindex | 原生输入框的 `tabindex` | `number` | - |
| name | 原生 `name` | `string` | - |
| id | 原生输入框的 `id`，在 `FormItem` 中默认使用字段 id | `string` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'input' \| 'prefix' \| 'suffix' \| 'clear' \| 'count', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'input' \| 'prefix' \| 'suffix' \| 'clear' \| 'count', CSSProperties>` | - |

### Input 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| update:value | 值变化时触发；使用 `.number` 修饰符且内容可解析为数字时为 `number`，否则为 `string` | `(value: string \| number) => void` |
| change | 输入框内容变化时触发（与 PC 一致，每次输入都会触发） | `(event: Event) => void` |
| input | 同 `change`；使用 `.lazy` 修饰符时仍在每次输入时触发 | `(event: Event) => void` |
| pressEnter | 按下回车时触发 | `(event: KeyboardEvent) => void` |
| focus | 获得焦点时触发 | `(event: FocusEvent) => void` |
| blur | 失去焦点时触发 | `(event: FocusEvent) => void` |
| clear | 点击清除按钮时触发 | `() => void` |
| keydown / keyup | 键盘事件 | `(event: KeyboardEvent) => void` |
| compositionstart / compositionend | 输入法组合输入开始 / 结束 | `(event: CompositionEvent) => void` |

### Input 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| prefix | 前缀，优先于 `prefix` 属性 |
| suffix | 后缀，优先于 `suffix` 属性 |
| clearIcon | 自定义清除图标 |

### Input 方法 {#methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| focus | 获取焦点 | `(options?: { preventScroll?: boolean, cursor?: 'start' \| 'end' \| 'all' }) => void` |
| blur | 取消焦点 | `() => void` |
| select | 选中全部内容 | `() => void` |
| setSelectionRange | 设置选区 / 光标位置 | `(start: number, end: number, direction?: 'forward' \| 'backward' \| 'none') => void` |
| input | 原生 `input` 元素 | `HTMLInputElement` |
| nativeElement | 根元素 | `HTMLElement` |

其余属性（`class`、`style`、`data-*` 等）会落在根节点上；需要传给原生输入框的属性请使用上表中的同名属性。

### CountConfig

```ts
interface CountConfig {
  // 最大字符数，不同于原生 `maxlength`，超出后标记为超限（计数变红）但不会截断
  max?: number
  // 自定义字符计数，默认按用户感知的字符计数（一个 emoji 计 1）
  strategy?: (value: string) => number
  // 同 `showCount`，也可传入格式化函数
  show?: boolean | ((args: { value: string, count: number, maxLength?: number }) => VueNode)
  // 当字符数超出 `count.max` 时的自定义裁剪逻辑，不配置时不进行裁剪
  exceedFormatter?: (value: string, config: { max: number }) => string
}
```

### TextArea {#textarea}

标签为 `<am-textarea>`。除 `prefix`、`suffix`、`type`、`pattern` 外支持 Input 的全部属性、事件与方法（原生元素通过 `textArea` 或与 PC 一致的 `resizableTextArea.textArea` 获取），另有：

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| rows | 行数 | `number` | `2` |
| autoSize | 自适应内容高度，可设置最小 / 最大行数 | `boolean \| { minRows?: number, maxRows?: number }` | `false` |

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| resize | `autoSize` 导致高度变化时触发 | `({ width: number, height: number }) => void` |

回车在 TextArea 中是换行：`pressEnter` 照常触发，但使用 `.lazy` 修饰符时只在失焦（原生 `change`）时提交值，而 Input 在回车时也会提交。

### InputSearch {#input-search}

标签为 `<am-input-search>`。除 `type`（固定为 `search`）外支持 Input 的全部属性、事件与方法，以下属性的默认值不同或为新增：

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| placeholder | 占位文本 | `string` | 语言包 `InputSearch.placeholder` |
| allowClear | 是否显示清除按钮 | `boolean \| { clearIcon?: VueNode }` | `true` |
| clearTrigger | 清除按钮的显示时机 | `'focus' \| 'always'` | `'always'` |
| inputMode | 虚拟键盘类型 | `string` | `'search'` |
| enterkeyhint | 虚拟键盘回车键的文案 | `string` | `'search'` |
| variant | 形态变体 | `Variant` | `'filled'` |
| round | 是否为胶囊形 | `boolean` | `true` |
| loading | 搜索 loading，期间不会触发 `search` | `boolean` | `false` |
| searchIcon | 自定义搜索图标：输入框内的前置图标，以及 `enterButton` 为 `true` 时按钮内的图标；同名插槽优先 | `VueNode` | - |
| enterButton | 输入框后的搜索按钮，`true` 为图标按钮，也可传入文字或节点 | `boolean \| VueNode` | - |
| showCancel | 聚焦或有内容时显示取消按钮 | `boolean` | `false` |
| cancelText | 取消按钮文案，同名插槽优先 | `VueNode` | 语言包 `InputSearch.cancelText` |
| classes / styles | 语义化结构。`input` 为原生输入框；`button` 可为搜索按钮自身的类名 / 样式，或与 PC 一致的 `{ root, icon, content }`；`cancel` 为移动端特有 | `Record<'root' \| 'input' \| 'prefix' \| 'suffix' \| 'clear' \| 'count' \| 'button' \| 'cancel', ...>` | - |

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| search | 按下回车、点击搜索按钮或清除按钮时触发 | `(value: string, event?: Event, info?: { source: 'input' \| 'clear' }) => void` |
| cancel | 点击取消按钮时触发（同时会清空内容并失焦） | `() => void` |

| 插槽 | 说明 |
| --- | --- |
| searchIcon | 自定义搜索图标（前置图标与图标按钮） |
| enterButton | 自定义搜索按钮内容 |
| cancelText | 自定义取消按钮内容 |
| prefix / suffix / clearIcon | 同 Input |

### InputPassword {#input-password}

标签为 `<am-input-password>`。除 `type` 外支持 Input 的全部属性、事件、插槽与方法，另有：

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| visibilityToggle | 是否显示切换按钮 | `boolean` | `true` |
| iconVisible | 密码是否可见，支持 `v-model:icon-visible` | `boolean` | `false` |
| iconRender | 自定义切换按钮图标，同名插槽优先 | `({ visible }) => VueNode` | - |

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| update:iconVisible | 密码可见状态变化时触发 | `(visible: boolean) => void` |

### InputOTP {#input-otp}

标签为 `<am-input-otp>`。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value | 输入框内容，支持 `v-model:value` | `string` | - |
| defaultValue | 默认值 | `string` | - |
| length | 输入元素数量 | `number` | `6` |
| formatter | 格式化整个值，例如只保留数字 | `(value: string) => string` | - |
| mask | 自定义展示，`true` 显示为圆点，不会修改原始值 | `boolean \| string` | `false` |
| separator | 分隔符，同名插槽优先 | `VueNode \| ((index: number) => VueNode)` | - |
| disabled | 是否禁用 | `boolean` | `false` |
| status | 校验状态 | `'error' \| 'warning'` | - |
| size | 尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| variant | 形态变体 | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'` |
| inputMode | 虚拟键盘类型 | `string` | `'numeric'` |
| autoFocus | 自动聚焦 | `boolean` | `false` |
| name | 原生 `name` | `string` | - |
| id | 原生输入框的 `id`，在 `FormItem` 中默认使用字段 id | `string` | - |
| rootClass | 根节点类名 | `string` | - |
| classes / styles | 语义化结构，`input` 为每个字符的格子（旧名 `cell` 仍可用，已废弃） | `Record<'root' \| 'input' \| 'separator', ...>` | - |

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| update:value | 每次输入都会触发 | `(value: string) => void` |
| change | 全部填充完成时触发 | `(value: string) => void` |
| input | 输入值变化时触发 | `(cells: string[]) => void` |
| focus / blur | 聚焦 / 失焦 | `(event: FocusEvent) => void` |

方法：`focus()`、`blur()`、`nativeElement`。

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Input` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-input-height` | 输入框高度 | `var(--am-control-height)` |
| `--am-input-input-font-size` | 文字大小 | `var(--am-font-size-lg)` |
| `--am-input-input-font-size-lg` | 大号文字大小 | `var(--am-font-size-xl)` |
| `--am-input-padding-inline` | 水平内边距 | `var(--am-padding-sm)` |
| `--am-input-padding-inline-sm` | 小号水平内边距 | `var(--am-padding-xs)` |
| `--am-input-padding-inline-lg` | 大号水平内边距 | `var(--am-padding)` |
| `--am-input-border-radius` | 圆角 | `var(--am-border-radius)` |
| `--am-input-color` | 文字颜色 | `var(--am-color-text)` |
| `--am-input-placeholder-color` | 占位文本颜色 | `var(--am-color-text-placeholder)` |
| `--am-input-background` | 背景色 | `var(--am-color-bg-container)` |
| `--am-input-border-color` | 边框颜色 | `var(--am-color-border)` |
| `--am-input-active-border-color` | 聚焦时的边框与光标颜色 | `var(--am-color-primary)` |
| `--am-input-active-bg` | `filled` 形态聚焦时的背景色 | `var(--am-input-background)` |
| `--am-input-filled-background` | `filled` 形态背景色 | `var(--am-color-fill-tertiary)` |
| `--am-input-affix-color` | 前后缀颜色 | `var(--am-color-text-tertiary)` |
| `--am-input-affix-gap` | 前后缀与输入区的间距 | `var(--am-margin-xs)` |
| `--am-input-clear-size` | 清除图标大小 | `16px` |
| `--am-input-search-height` | 搜索栏高度 | `36px` |
| `--am-input-search-border-radius` | 搜索栏圆角 | `999px`（`round`） |
| `--am-input-search-gap` | 搜索栏与按钮的间距 | `var(--am-margin-sm)` |
| `--am-input-search-action-color` | 搜索按钮颜色 | `var(--am-color-primary)` |
| `--am-otp-cell-size` | 验证码格子尺寸 | `var(--am-control-height-lg)` |
| `--am-otp-gap` | 验证码格子间距 | `var(--am-margin-xs)` |
| `--am-otp-font-size` | 验证码文字大小 | `var(--am-font-size-heading-3)` |
| `--am-otp-border-radius` | 验证码格子圆角 | `var(--am-border-radius)` |
| `--am-otp-active-border-color` | 验证码激活格子边框与光标颜色 | `var(--am-color-primary)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-input-font-size` | `--am-input-input-font-size` |

## 与 PC 端的差异 {#diff}

- 不支持已废弃的 `addonBefore` / `addonAfter`、`bordered` 与 `Input.Group`（请使用 `Space.Compact` 与 `variant`），也不支持 `htmlSize`、`prefixCls`。
- 未声明的属性（`class`、`style`、`data-*`）落在根节点而不是原生输入框上；原生属性通过具名属性传入：`minlength`、`pattern`、`autocapitalize`、`autocorrect`、`spellcheck`、`tabindex`、`name`、`id` 等。
- `allowClear` 的对象形式只支持 `clearIcon`（没有 `disabled` / `tabIndex`）；没有 ConfigProvider 的 `input` / `textArea` / `inputSearch` 全局配置。
- `classes` / `styles` 仅支持对象形式，并多出 `clear`。
- 新增 `align`、`clearTrigger`、`enterkeyhint`、`name` 与 `input` 事件；清除按钮默认只在聚焦且有内容时显示（`clearTrigger="always"` 与 PC 一致）；字数默认按用户感知的字符计数。
- `TextArea` 不支持拖拽调整大小与 `mousedown` 事件，`resize` 只在 `autoSize` 改变高度时触发；另外暴露 `select()`、`setSelectionRange()` 与 `textArea`。
- `InputSearch` 是移动端搜索栏：默认 `filled` 胶囊形、`allowClear` 开启、输入框内带搜索图标（`searchIcon` 同时作用于它），`enterButton` 为文字样式的按钮而不是主按钮；`type` 固定为 `search`；新增 `showCancel`、`cancelText`、`round`、`cancel` 事件与 `cancel` 语义节点；回车搜索后自动失焦以收起键盘。
- `InputPassword` 的 `visibilityToggle` 只支持 `boolean`（受控显隐使用 `v-model:icon-visible`），不支持 `action="hover"`。
- `InputOTP` 由单个原生输入框驱动（`autocomplete="one-time-code"`，支持短信验证码自动填充与粘贴），因此不支持 `type`，`inputMode` 默认为 `'numeric'`；新增 `name`、`id`、`blur` 事件与 `blur()` 方法。
- 主题变量：不提供 PC 的 `addonBg`、`hoverBorderColor`、`hoverBg`、`activeShadow`、`errorActiveShadow`、`warningActiveShadow`（前后置标签、悬浮与聚焦外发光为 PC 交互）；`paddingBlock` / `paddingBlockSM` / `paddingBlockLG` 由 `--am-input-height` 代替，`inputFontSizeSM` 由 `--am-input-input-font-size` 代替（小号不缩小字号，避免 iOS 聚焦时缩放页面）；`activeBg` 只作用于 `filled` 形态；其余变量为移动端新增。
