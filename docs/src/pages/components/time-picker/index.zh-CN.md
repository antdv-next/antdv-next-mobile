---
title: TimePicker
subtitle: 时间选择器
description: 通过滚轮选择一个时间点。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

需要用户输入一个时间（闹钟、营业时间、预约时段）时使用。需要选择一段时间范围时使用 `TimePicker.RangePicker`；需要同时选择日期请使用 [DatePicker](/components/date-picker) 的 `showTime`。

API 与 Antdv Next 的 `TimePicker` 对齐：`value` 默认收发 dayjs 对象，设置 `valueFormat` 后收发字符串；`format` 同时决定展示格式与滚轮的列。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/format.vue">格式与步长</demo>
<demo src="./demo/12hours.vue">12 小时制</demo>
<demo src="./demo/value-format.vue">值格式化</demo>
<demo src="./demo/disabled-time.vue">禁用时间</demo>
<demo src="./demo/range.vue">时间范围 RangePicker</demo>
<demo src="./demo/custom-trigger.vue" full>自定义触发器</demo>

## API

### TimePicker {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value (v-model) | 已提交的时间 | `Dayjs \| string \| null` | - |
| defaultValue | 默认时间（非受控） | `Dayjs \| string \| null` | - |
| valueFormat | 绑定值的格式，设置后收发该格式的字符串，如 `HH:mm` | `string` | - |
| format | 展示格式，同时决定滚轮的列：`HH:mm:ss`、`HH:mm`、`h:mm a` 等 | `string` | `'HH:mm:ss'` |
| use12Hours | 使用 12 小时制，默认格式变为 `h:mm:ss a` | `boolean` | `false` |
| hourStep | 小时选项间隔 | `number` | `1` |
| minuteStep | 分钟选项间隔 | `number` | `1` |
| secondStep | 秒选项间隔 | `number` | `1` |
| showHour | 是否显示小时列 | `boolean` | `true` |
| showMinute | 是否显示分钟列 | `boolean` | `true` |
| showSecond | 是否显示秒列 | `boolean` | `true` |
| disabledTime | 不可选择的时间，对应选项置灰并被跳过 | `(date: Dayjs) => { disabledHours?: () => number[], disabledMinutes?: (hour) => number[], disabledSeconds?: (hour, minute) => number[] }` | - |
| hideDisabledOptions | 隐藏禁用的时、分、秒选项，而不是置灰 | `boolean` | `false` |
| defaultOpenValue | 没有值时滚轮默认停靠的时间 | `Dayjs \| string` | 当前时间 |
| filter | 过滤或重排某一列的选项 | `(type: 'hour' \| 'minute' \| 'second' \| 'meridiem', options: PickerOption[]) => PickerOption[]` | - |
| renderLabel | 自定义选项文字 | `(type, value: number) => string \| number` | - |
| open (v-model) | 弹层是否展开 | `boolean` | - |
| defaultOpen | 默认是否展开 | `boolean` | `false` |
| placeholder | 占位文字 | `string` | `'请选择时间'` |
| title | 弹层标题，同名插槽优先 | `VueNode` | - |
| okText | 确认按钮文字 | `string` | `'确定'` |
| cancelText | 取消按钮文字 | `string` | `'取消'` |
| disabled | 是否禁用 | `boolean` | `false` |
| allowClear | 有值时显示清除图标，对象形式可自定义图标 | `boolean \| { clearIcon?: VueNode, disabled?: boolean, label?: string }` | `false` |
| status | 校验状态，仅 `error` / `warning` 会改变触发器样式 | `'error' \| 'warning' \| 'success' \| 'validating'` | - |
| variant | 形态变体，表单内默认为 `borderless` | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'` |
| size | 触发器尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| trigger | 是否渲染内置触发器 | `boolean` | `true` |
| prefix | 触发器前缀，同名插槽优先 | `VueNode` | - |
| suffix | 触发器后缀，同名插槽优先，`null` / `false` 表示隐藏 | `VueNode \| ((info: { open: boolean, loading: boolean }) => VueNode)` | 箭头图标 |
| ~~suffixIcon~~ | 已废弃，请使用 `suffix` | `VueNode` | - |
| renderExtraFooter | 弹层底部的额外内容，同名插槽优先 | `VueNode \| ((mode: 'time') => VueNode)` | - |
| itemHeight | 选项高度（px） | `number` | `40` |
| visibleItemCount | 可见选项个数 | `number` | `5` |
| virtual | 虚拟滚动：每列只渲染可视区域附近的选项，上万个选项也只挂载几十个节点；`false` 时渲染全部选项。未设置时跟随 `ConfigProvider` 的 `virtual` | `boolean` | `true` |
| getContainer | 弹层挂载节点，`false` 表示原地渲染 | `string \| HTMLElement \| (() => HTMLElement) \| false` | `document.body` |
| glass | 只为这个组件开启（`true`）或关闭（`false`）玻璃效果，不设置时跟随 [`theme.token.glass`](/docs/customize-theme#glass) | `boolean` | - |
| zIndex | 弹层层级 | `number` | - |
| maskClosable | 点击遮罩是否关闭（视为取消） | `boolean` | `true` |
| destroyOnHidden | 关闭时销毁弹层内容 | `boolean` | `false` |
| id | 触发器的 id，表单内默认取字段 id | `string` | - |
| rootClass | 触发器与弹层根节点的类名 | `string` | - |
| classes | 语义化结构类名，`popup` 也可以传入 `{ root, header, title, content, item, footer }` 分别设置弹层各部分 | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear' \| 'popup', string>` | - |
| styles | 语义化结构样式，`popup` 也可以传入 `{ root, header, title, content, item, footer }` 分别设置弹层各部分 | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear' \| 'popup', CSSProperties>` | - |

### TimePicker.RangePicker {#range}

`TimePicker.RangePicker`（`<am-time-range-picker>`，具名导出 `TimeRangePicker`）在同一个底部弹层中通过「开始 / 结束」两个页签选择时间范围，交互与 [DatePicker.RangePicker](/components/date-picker#range) 相同：点击触发器的开始或结束部分会打开对应的页签，结束时间不会早于开始时间，点击「确定」后两端一起提交。

除下表外，其余属性（`format`、`valueFormat`、`use12Hours`、步长、`showHour` 等列开关、`hideDisabledOptions`、`filter`、`renderLabel`、`prefix`、`suffix`、`renderExtraFooter`、弹层与语义化属性等）与 TimePicker 相同。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value (v-model) | 已提交的 `[开始, 结束]`，某一端为空时是 `null` | `[Dayjs \| string \| null, Dayjs \| string \| null] \| null` | - |
| defaultValue | 默认范围（非受控） | 同 `value` | - |
| disabledTime | 不可选择的时间，`range` 为当前滚轮所在的一端，`info.from` 为选择结束时间时已选的开始时间 | `(date: Dayjs, range: 'start' \| 'end', info: { from?: Dayjs }) => DisabledTimes` | - |
| defaultOpenValue | 没有值时滚轮默认停靠的时间，可分别指定两端 | `Dayjs \| string \| [Dayjs \| string, Dayjs \| string]` | 当前时间 |
| placeholder | 开始与结束的占位文字 | `[string, string]` | `['开始', '结束']` |
| separator | 触发器两端之间的分隔符，同名插槽优先 | `VueNode` | 箭头图标 |
| allowEmpty | 允许某一端为空：没有值且页签未打开过的一端提交为 `null` | `boolean \| [boolean, boolean]` | `false` |
| disabled | 禁用整个字段，或通过 `[开始, 结束]` 禁用一端（被禁用的一端保留原值） | `boolean \| [boolean, boolean]` | `false` |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 已提交的值变化时触发（确认或清除） | `(time: Dayjs \| string \| null, timeString: string) => void` |
| ok | 点击确认按钮时触发 | `(time: Dayjs \| string) => void` |
| confirm | 与 `ok` 同时触发，额外带有格式化后的字符串 | `(time: Dayjs \| string, timeString: string) => void` |
| cancel | 点击取消按钮或遮罩时触发 | `() => void` |
| calendarChange | 滚轮停靠到新选项时触发，此时值尚未提交；RangePicker 的 `info.range` 为变化的一端 | `(time: Dayjs \| string, timeString: string, info: { range?: 'start' \| 'end' }) => void` |
| select | 与 `calendarChange` 同时触发（RangePicker 没有该事件） | `(time: Dayjs \| string, timeString: string) => void` |
| openChange | 弹层展开 / 收起时触发 | `(open: boolean) => void` |
| clear | 点击清除图标时触发 | `() => void` |

RangePicker 的事件相同，`time` 为 `[开始, 结束]`，`timeString` 为 `[string, string]`。

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 自定义触发器，替换内置的输入框；RangePicker 额外提供 `labels: [string, string]`，`toggle` 可传入第二个参数 `range` | `{ open, value, label, disabled, toggle }` |
| title | 弹层标题 | - |
| prefix | 触发器前缀 | - |
| suffix | 触发器后缀 | `{ open, loading }` |
| ~~suffixIcon~~ | 已废弃，请使用 `suffix` | - |
| separator | 仅 RangePicker：触发器两端之间的分隔符 | - |
| header | 标题栏（RangePicker 为页签）与滚轮之间的内容 | - |
| footer | 滚轮下方的内容 | - |
| renderExtraFooter | 弹层底部的额外内容 | `{ mode: 'time' }` |

### 方法 {#methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| toggle | 切换弹层，可传入目标状态；RangePicker 可用 `range` 指定打开的页签 | `(open?: boolean, range?: 'start' \| 'end') => void` |
| focus | 让触发器获取焦点 | `(options?: FocusOptions) => void` |
| blur | 让触发器失去焦点 | `() => void` |
| nativeElement | 触发器的根节点，使用自定义触发器或 `trigger=false` 时为 `null`（此时 `focus` / `blur` 不生效） | `HTMLElement \| null` |

## 主题变量 {#design-token}

TimePicker 没有独立的组件变量：触发器与弹层变量见 [Picker](/components/picker#design-token)，滚轮变量见 [PickerView](/components/picker-view#design-token)。

## 与 PC 端的差异 {#diff}

- 使用底部弹层 + 滚轮代替下拉面板，触发器不可手动输入。值在点击「确定」后提交（相当于 `needConfirm` 恒为 `true`），因此没有 `needConfirm`、`changeOnScroll`、`showNow`、`inputReadOnly`、`previewValue`、`placement`、`cellRender`、`components`、`locale`，也没有毫秒列；`format` 只支持字符串。
- 事件：`ok`、`calendarChange` 与 PC 一致；`confirm`（`ok` + 字符串）、`cancel`、`update:open` 为移动端新增，`select` 额外带有 `timeString`。没有 `focus`、`blur`、`keydown`、`panelChange` 事件，原生的 `focus` / `blur` 监听可以直接写在组件上。
- `TimePicker.RangePicker` 的结束时间被限制为不早于开始时间，没有 `order`（不支持 22:00 ~ 06:00 这样的跨天范围）；`allowEmpty` 的含义为「没有值且页签未打开过的一端保持为空」；不支持 `id: { start, end }`。
- `allowClear` 默认为 `false`（清除图标会占用箭头的位置），对象形式不支持 `tabIndex`。
- `suffix` 默认是箭头图标而不是时钟图标；`suffix` 额外支持函数 / 插槽参数 `{ open, loading }`。
- `classes` / `styles` 只支持对象，不支持函数形式；触发器的文字部分是 `content`（PC 为 `input`），新增 `placeholder`、`clear`；`popup` 的子结构为 `root`、`header`、`title`、`content`、`item`、`footer`，没有 `container`。
- 弹层容器使用 `getContainer`（与 Popup 一致），不支持 `getPopupContainer`。
- `size` 为 `'small' | 'middle' | 'large'`，不接受 `medium`。
- 新增移动端属性：`title`、`okText`、`cancelText`、`trigger`、`filter`、`renderLabel`、`itemHeight`、`visibleItemCount`、`virtual`、`zIndex`、`maskClosable`、`destroyOnHidden`；新增 `default`（自定义触发器）、`title`、`header`、`footer` 插槽与 `toggle` 方法。
