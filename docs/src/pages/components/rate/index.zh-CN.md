---
title: Rate
subtitle: 评分
description: 用于对事物进行评分操作。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

- 对评价进行展示。
- 对事物进行快速的评级操作。

API 与 Antdv Next 的 `Rate` 对齐，移动端除了点击之外，还可以按住在星星上左右滑动来评分。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/half.vue">半星</demo>
<demo src="./demo/text.vue">辅助文字</demo>
<demo src="./demo/clear.vue">清除</demo>
<demo src="./demo/character.vue">其他字符</demo>
<demo src="./demo/size.vue">尺寸与数量</demo>
<demo src="./demo/disabled.vue">只读</demo>
<demo src="./demo/style-class.vue">组件变量</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| value | 当前数，受控值，支持 `v-model:value` | `number` | - |
| defaultValue | 默认值 | `number` | `0` |
| count | star 总数 | `number` | `5` |
| allowHalf | 是否允许半选 | `boolean` | `false` |
| allowClear | 是否允许再次点击后清除（滑动到第一颗星之外同样会清除） | `boolean` | `true` |
| disabled | 只读，无法进行交互 | `boolean` | `false` |
| character | 自定义字符，同名插槽优先 | `VueNode \| ((ctx: RateCharacterContext) => VueNode)` | `<StarFilled />` |
| size | 星星尺寸，`'medium'`（PC 端的写法）等同于 `'middle'` | `'small' \| 'middle' \| 'medium' \| 'large'` | `'middle'` |
| keyboard | 支持使用键盘左右方向键操作 | `boolean` | `true` |
| autoFocus | 挂载时自动获取焦点，禁用时无效 | `boolean` | `false` |
| tabIndex | 根节点的 Tab 顺序，禁用时固定为 `-1` | `number \| string` | `0` |
| id | 根节点 id，在 `Form.Item` 中自动设置 | `string` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Partial<Record<'root' \| 'star', string>>` | - |
| styles | 语义化结构样式 | `Partial<Record<'root' \| 'star', CSSProperties>>` | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 选择时的回调，滑动过程中数值变化也会触发 | `(value: number) => void` |
| update:value | `v-model:value` 更新 | `(value: number) => void` |
| focus | 获取焦点时的回调 | `() => void` |
| blur | 失去焦点时的回调 | `() => void` |
| keydown | 按键回调 | `(event: KeyboardEvent) => void` |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| character | 自定义字符，优先于 `character` 属性 | `RateCharacterContext` |

`RateCharacterContext`：`{ index: number, value: number, count: number, allowHalf: boolean, disabled: boolean }`，其中 `disabled` 为合并 `ConfigProvider` 后的禁用状态。

### 方法 {#methods}

| 名称 | 说明 |
| --- | --- |
| focus() | 获取焦点 |
| blur() | 移除焦点 |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Rate` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-rate-star-size` | 星星大小 | `24px`（`--am-rate-star-size-sm` `18px` / `--am-rate-star-size-lg` `32px`） |
| `--am-rate-gap` | 星星间距 | `var(--am-margin-xs)` |
| `--am-rate-star-color` | 选中颜色 | `var(--am-color-warning)` |
| `--am-rate-star-bg` | 未选中颜色 | `var(--am-color-fill)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-rate-size` | `--am-rate-star-size` |
| `--am-rate-color` | `--am-rate-star-color` |
| `--am-rate-color-inactive` | `--am-rate-star-bg` |

## 与 PC 端的差异 {#diff}

- 新增触摸滑动评分：按住并左右滑动即可连续改变分值（过程中持续触发 `change`），纵向滑动不会拦截页面滚动。
- 不支持 `tooltips`（移动端没有 hover），辅助文字请参考「辅助文字」示例自行渲染。
- 没有 `hoverChange`、`mouseleave` 事件（没有 hover 预览状态）。
- `character` 的函数参数为 `{ index, value, count, allowHalf, disabled }`：与 PC 端相比多了 `allowHalf`，没有内部字段 `prefixCls`；并新增同名 `character` 插槽。
- 新增语义化 `classes` / `styles`（`root`、`star`），PC 端仅有 `rootClass`。
- `size` 的默认值写作 `'middle'`（与本库其他组件一致），同时接受 PC 端的 `'medium'`。
- `keyboard` 仅处理左右方向键；星星本身不可聚焦，也不响应 Enter（PC 端每颗星可通过 Tab 聚焦并按 Enter 选择）。
- 默认星星尺寸更大（24px），并扩大了每颗星的触摸热区。
- 主题变量：`starSize`（含 `starSizeSM` / `starSizeLG`）、`starColor`、`starBg` 与 PC 端同名；不提供 `starHoverScale`（悬浮缩放为 PC 交互，按压反馈固定为缩小）；`--am-rate-gap` 为移动端新增。
