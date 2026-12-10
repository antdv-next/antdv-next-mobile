---
title: Radio
subtitle: 单选框
description: 在一组备选项中进行单选。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

- 用于在多个备选项中选中单个状态。
- 和 `Select` / `Picker` 的区别是，`Radio` 的所有选项默认可见，方便用户在比较中选择，因此选项不宜过多。

API 与 Antdv Next 的 `Radio` 对齐：`Radio.Group` 的 `v-model:value`、`options`、`optionType`、`buttonStyle`，`change` 事件参数结构保持一致。移动端额外提供了列表形态（`block`）与自定义图标。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/disabled.vue">不可用</demo>
<demo src="./demo/options.vue">通过 options 配置</demo>
<demo src="./demo/vertical.vue">垂直排列</demo>
<demo src="./demo/block.vue" full>列表形态</demo>
<demo src="./demo/button.vue">按钮样式</demo>
<demo src="./demo/button-size.vue">按钮尺寸与通栏</demo>
<demo src="./demo/icon.vue">自定义图标</demo>

## API

### Radio / Radio.Button 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| checked (v-model) | 是否选中 | `boolean` | - |
| defaultChecked | 初始是否选中 | `boolean` | `false` |
| disabled | 禁用状态 | `boolean` | `false` |
| value | 在 `Radio.Group` 中使用时的选项值 | `any` | - |
| optionType | 展示类型，`Radio.Button` 等价于 `optionType="button"`（仅 `Radio`） | `'default' \| 'button'` | 跟随 `Radio.Group` |
| block | 通栏展示：文字在左、单选框在右（仅 `Radio`） | `boolean` | `false` |
| icon | 自定义图标，同名插槽优先（仅 `Radio`） | `VueNode \| (ctx: { checked, disabled }) => VueNode` | - |
| name | 原生 `input` 的 `name` | `string` | - |
| id | 原生 `input` 的 `id`，在 `Form.Item` 内默认取字段 id | `string` | - |
| title | 原生 `title` | `string` | - |
| tabIndex | 原生 `tabindex` | `number` | - |
| autoFocus | 自动获取焦点 | `boolean` | `false` |
| required | 原生 `required` | `boolean` | `false` |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'icon' \| 'label', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'icon' \| 'label', CSSProperties>` | - |

### Radio / Radio.Button 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 选中时触发 | `(e: RadioChangeEvent) => void` |
| update:checked | 选中时触发，用于 `v-model:checked` | `(checked: boolean) => void` |
| click | 点击时触发 | `(event: MouseEvent) => void` |
| focus | 获得焦点时触发 | `(event: FocusEvent) => void` |
| blur | 失去焦点时触发 | `(event: FocusEvent) => void` |

```ts
interface RadioChangeEvent {
  target: RadioProps & { checked: boolean }
  stopPropagation: () => void
  preventDefault: () => void
  nativeEvent: Event
}
```

### Radio 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 文字内容 | - |
| icon | 自定义图标，优先于 `icon` 属性（仅 `Radio`） | `{ checked: boolean, disabled: boolean }` |

### Radio 方法 {#methods}

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| focus | 获取焦点 | `() => void` |
| blur | 移除焦点 | `() => void` |
| input | 原生 `input` 元素 | `HTMLInputElement` |
| nativeElement | 根元素 | `HTMLElement` |

### Radio.Group 属性 {#group-props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value (v-model) | 当前选中的值 | `any` | - |
| defaultValue | 默认选中的值 | `any` | - |
| options | 选项配置，设置后忽略默认插槽 | `(string \| number \| RadioOptionType)[]` | - |
| optionType | 选项的展示类型 | `'default' \| 'button'` | `'default'` |
| buttonStyle | 按钮样式的风格 | `'outline' \| 'solid'` | `'outline'` |
| size | 按钮样式的尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| disabled | 整组禁用 | `boolean` | `false` |
| name | 组内所有 `input` 的 `name`，默认自动生成 | `string` | - |
| id | 根节点 `id`，在 `Form.Item` 内默认取字段 id | `string` | - |
| block | 宽度撑满父元素；按钮样式下等分宽度，默认样式下为列表形态 | `boolean` | `false` |
| vertical | 垂直排列，与 `orientation` 同时存在时以 `orientation` 为准 | `boolean` | `false` |
| orientation | 排列方向，优先于 `vertical` | `'horizontal' \| 'vertical'` | `'horizontal'` |
| labelRender | 自定义选项文字，同名插槽优先 | `(params: { item: RadioOptionType, index: number }) => VueNode` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'item' \| 'itemIcon' \| 'itemLabel', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'item' \| 'itemIcon' \| 'itemLabel', CSSProperties>` | - |

```ts
interface RadioOptionType {
  label: VueNode
  value: any
  disabled?: boolean
  title?: string
  id?: string
  required?: boolean
  class?: string
  style?: CSSProperties
  /** 该选项被选中时触发，早于 Radio.Group 的 change 事件 */
  onChange?: (e: RadioChangeEvent) => void
}
```

### Radio.Group 事件 {#group-events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 选项变化时触发 | `(e: RadioChangeEvent) => void` |
| update:value | 选项变化时触发，用于 `v-model:value` | `(value: any) => void` |

### Radio.Group 插槽 {#group-slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 自由组合 `Radio` / `Radio.Button`，未设置 `options` 时生效 | - |
| labelRender | 自定义选项文字 | `{ item: RadioOptionType, index: number }` |
| icon | 统一自定义组内图标 | `{ checked: boolean, disabled: boolean }` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Radio` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-radio-radio-size` | 单选框尺寸 | `20px` |
| `--am-radio-dot-size` | 选中圆点尺寸 | `8px` |
| `--am-radio-gap` | 单选框与文字间距 | `var(--am-padding-xs)` |
| `--am-radio-font-size` | 文字大小 | `var(--am-font-size-lg)` |
| `--am-radio-color` | 选中颜色 | `var(--am-color-primary)` |
| `--am-radio-border-color` | 未选中边框颜色 | `var(--am-color-border)` |
| `--am-radio-min-height` | 最小高度（触控热区） | `32px` |
| `--am-radio-block-height` | `block` 形态的最小行高 | `48px` |
| `--am-radio-group-gap` | 组内选项水平间距 | `var(--am-padding)` |
| `--am-radio-button-height` | 按钮样式高度 | `var(--am-control-height)` |
| `--am-radio-button-font-size` | 按钮样式文字大小 | `var(--am-font-size-lg)` |
| `--am-radio-button-padding-inline` | 按钮样式水平内边距 | `var(--am-padding)` |
| `--am-radio-button-border-radius` | 按钮样式圆角 | `var(--am-border-radius)` |
| `--am-radio-button-color` | 按钮样式选中颜色 | `var(--am-color-primary)` |
| `--am-radio-button-checked-bg` | `outline` 风格选中背景 | `var(--am-color-primary-bg)` |
| `--am-radio-button-bg` | 按钮样式背景色 | `var(--am-color-bg-container)` |
| `--am-radio-button-checked-bg-disabled` | 按钮样式选中并禁用时的背景色 | `var(--am-color-bg-container-disabled)` |
| `--am-radio-button-checked-color-disabled` | 按钮样式选中并禁用时的文字颜色 | `var(--am-color-text-disabled)` |
| `--am-radio-button-solid-checked-color` | `solid` 风格选中时的文字颜色 | `var(--am-color-text-light-solid)` |
| `--am-radio-button-solid-checked-bg` | `solid` 风格选中时的背景色 | `var(--am-radio-button-color)` |
| `--am-radio-button-solid-checked-active-bg` | `solid` 风格选中项按压时的背景色 | `var(--am-radio-button-solid-checked-bg)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-radio-size` | `--am-radio-radio-size` |

## 与 PC 端的差异 {#diff}

- 新增 `block`（`Radio` 与默认样式的 `Radio.Group` 为列表形态）、`icon` 属性 / 插槽，`Radio.Group` 新增 `icon` 插槽。
- `Radio` 的 `optionType` 是公开属性（PC 端为内部属性，仅 `Radio.Group` 可用）。
- 单选框尺寸更大（20px），整行 `label` 都是点击热区，最小高度 32px。
- `outline` 风格的按钮选中时带有浅色背景，按压反馈使用 `:active`，没有 hover 态与波纹动效。
- `Radio` / `Radio.Button` 不提供 `mouseenter`、`mouseleave`、`keypress`、`keydown` 事件，`Radio.Group` 不提供 `mouseenter`、`mouseleave`、`focus`、`blur` 事件；方向键切换由原生同名 `radio` 提供。
- `Radio` 额外暴露 `nativeElement`，`Radio.Button` 同样暴露 `focus` / `blur` / `input` / `nativeElement`（PC 端的 `Radio.Button` 不暴露方法）。
- `RadioChangeEvent.nativeEvent` 是原生 `change` 事件（`Event`），PC 端标注为 `MouseEvent`。
- `size` 为 `'small' | 'middle' | 'large'`，暂不支持 PC 端的 `medium` 写法。
- 禁用的 `Radio.Group` 内，`options` 中显式设置 `disabled: false` 的选项仍可选中（PC 端 `options` 写法下整组禁用优先）；组内 `Radio` 自身的 `name` 优先于组的 `name`。
- `classes` / `styles` 只支持对象形式，不支持函数形式，也不支持通过 `ConfigProvider` 全局配置（请使用主题变量）。
- 不支持 `prefixCls` 以及 PC 端从 Checkbox 继承但未使用的 `type`、`skipGroup`、`checkedValue`、`unCheckedValue`。
- 主题变量：不提供 PC 的 `buttonSolidCheckedHoverBg`（悬浮态）与内部变量 `radioColor` / `radioBgColor`；`dotColorDisabled` 由禁用态的整体透明度（`--am-opacity-disabled`）代替，`wrapperMarginInlineEnd` 由 `Radio.Group` 上的 `--am-radio-group-gap` 代替；`--am-radio-button-color` 是按钮样式的选中颜色，与 PC 的 `buttonColor`（未选中文字颜色）含义不同；其余变量为移动端新增。
