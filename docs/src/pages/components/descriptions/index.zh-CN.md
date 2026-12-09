---
title: Descriptions
subtitle: 描述列表
description: 展示多个只读字段的组合。
group:
  title: 数据展示
  order: 5
---

## 何时使用 {#when-to-use}

常见于详情页的信息展示，例如订单详情、个人资料、账单明细。

API 与 Antdv Next 的 `Descriptions` 对齐：通过 `items` 配置字段（或在模板中使用 `Descriptions.Item`），支持 `title`、`extra`、`column`、`layout`、`bordered`、`size`、`colon`。移动端默认一行一列。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基本用法</demo>
<demo src="./demo/align.vue">内容靠右对齐</demo>
<demo src="./demo/column.vue">多列与跨列</demo>
<demo src="./demo/bordered.vue">带边框</demo>
<demo src="./demo/vertical.vue">垂直布局</demo>
<demo src="./demo/size.vue">尺寸</demo>
<demo src="./demo/render.vue">自定义渲染</demo>
<demo src="./demo/sfc.vue">模板写法</demo>
<demo src="./demo/style-class.vue">语义化类名与组件变量</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| title | 描述列表的标题，显示在最顶部，同名插槽优先 | `VueNode` | - |
| extra | 描述列表的操作区域，显示在右上方，同名插槽优先 | `VueNode` | - |
| items | 描述列表项内容，优先于默认插槽中的 `Descriptions.Item` | `DescriptionsItemType[]` | - |
| column | 一行的列表项数量 | `number` | `1` |
| layout | 描述布局 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| bordered | 是否展示边框 | `boolean` | `false` |
| size | 列表的大小 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| colon | 是否显示 label 后面的冒号（`bordered` 时不显示） | `boolean` | `true` |
| contentAlign | 水平布局下内容的对齐方式，`end` 时内容靠右，类似列表单元格 | `'start' \| 'end'` | `'start'` |
| labelRender | 统一自定义标签的渲染，同名插槽优先；返回 `undefined` / `null` 时保留原标签 | `(params: { item, index, value }) => VNodeChild` | - |
| contentRender | 统一自定义内容的渲染，同名插槽优先；返回 `undefined` / `null` 时保留原内容 | `(params: { item, index, value }) => VNodeChild` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'label' \| 'content', string>` | - |
| styles | 语义化结构样式 | `Record<'root' \| 'header' \| 'title' \| 'extra' \| 'label' \| 'content', CSSProperties>` | - |

### DescriptionsItemType

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| key | 唯一标识 | `string \| number` | 索引 |
| label | 内容的描述 | `VueNode` | - |
| content | 内容 | `VueNode` | - |
| span | 占据的列数，`'filled'` 表示占满当前行剩余的列 | `number \| 'filled'` | `1` |
| class | 列表项类名 | `string` | - |
| style | 列表项样式 | `CSSProperties` | - |
| classes | 该项的语义化类名 | `Record<'label' \| 'content', string>` | - |
| styles | 该项的语义化样式 | `Record<'label' \| 'content', CSSProperties>` | - |
| ~~children~~ | 已废弃（移动端兼容别名），请使用 `content` | `VueNode` | - |

每一行都会被自动占满：一行放不下的项会换行，上一行最后一项自动延伸；最后一项总是占满剩余的列。

没有 `label` 的项（且未设置 `labelRender`）在非 `bordered` 模式下不渲染标签和冒号，只展示内容。

### Descriptions.Item

未设置 `items` 时，从默认插槽中读取 `Descriptions.Item`（`<am-descriptions-item>`）作为列表项，支持 `v-for` / `v-if`。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| label | 内容的描述，同名插槽优先 | `VueNode` | - |
| content | 内容，`content` / 默认插槽优先 | `VueNode` | - |
| span | 占据的列数，`'filled'` 表示占满当前行剩余的列 | `number \| 'filled'` | `1` |
| classes | 该项的语义化类名 | `Record<'label' \| 'content', string>` | - |
| styles | 该项的语义化样式 | `Record<'label' \| 'content', CSSProperties>` | - |

`key`、`class`、`style` 同样会作用到该项上。

| 插槽 | 说明 |
| --- | --- |
| default | 内容 |
| label | 内容的描述 |
| content | 内容，优先于默认插槽 |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | `Descriptions.Item` 列表项，未设置 `items` 时生效 | - |
| title | 标题 | - |
| extra | 操作区域 | - |
| labelRender | 统一自定义标签 | `{ item: DescriptionsItemType, index: number, value: any }` |
| contentRender | 统一自定义内容 | `{ item: DescriptionsItemType, index: number, value: any }` |

### 方法 {#methods}

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| nativeElement | 根节点 DOM | `HTMLDivElement` |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Descriptions` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-descriptions-title-color` | 标题颜色 | `var(--am-color-text-heading)` |
| `--am-descriptions-title-font-size` | 标题字号 | `var(--am-font-size-lg)` |
| `--am-descriptions-title-margin-bottom` | 标题下边距 | `var(--am-margin-sm)` |
| `--am-descriptions-label-color` | 标签颜色 | `var(--am-color-text-tertiary)` |
| `--am-descriptions-content-color` | 内容颜色 | `var(--am-color-text)` |
| `--am-descriptions-extra-color` | 操作区域文字颜色 | `var(--am-descriptions-content-color)` |
| `--am-descriptions-font-size` | 文字大小 | `var(--am-font-size)` |
| `--am-descriptions-item-padding-bottom` | 列表项下边距 | `var(--am-padding-sm)` |
| `--am-descriptions-item-padding-end` | 列间距 | `var(--am-margin)` |
| `--am-descriptions-colon-margin-right` | 冒号与内容的间距 | `8px` |
| `--am-descriptions-colon-margin-left` | 冒号与标签的间距 | `2px` |
| `--am-descriptions-label-width` | 带边框水平布局下标签的宽度 | `30%` |
| `--am-descriptions-label-bg` | 带边框时标签的背景色 | `var(--am-color-fill-alter)` |
| `--am-descriptions-border-color` | 边框颜色 | `var(--am-color-border-secondary)` |
| `--am-descriptions-border-radius` | 带边框时的圆角 | `var(--am-border-radius)` |
| `--am-descriptions-cell-padding` | 带边框时单元格内边距 | `var(--am-padding-sm) var(--am-padding)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-descriptions-column-gap` | `--am-descriptions-item-padding-end` |
| `--am-descriptions-colon-margin-end` | `--am-descriptions-colon-margin-right` |

## 与 PC 端的差异 {#diff}

- `column` 默认为 `1`（PC 端为响应式断点表），且只支持数字，不支持响应式断点对象；`span` 同理。
- `size` 遵循移动端统一约定：默认 `'middle'`，`small` / `large` 分别更紧凑 / 更宽松（PC 端默认 `large`，`middle` 会变紧凑），不支持 `medium` / `default`。
- 一行放不下的项会换行并让上一行最后一项延伸，而不是像 PC 端那样截断 `span` 并给出警告。
- 新增 `contentAlign`，用于移动端详情页常见的「标签靠左、内容靠右」布局。
- 使用 CSS Grid 而非 `<table>` 渲染；带边框的水平布局中标签宽度由 `--am-descriptions-label-width` 控制。
- `labelRender` / `contentRender` 的 `item` 参数是原始的列表项，不带 PC 端内部计算出的 `span` / `filled`。
- `classes` / `styles` 只支持对象，不支持函数形式；不支持 `prefixCls`，也没有 ConfigProvider 的 `descriptions` 组件级配置，请使用 `theme.components.Descriptions` 或 CSS 变量。
- `DescriptionsItemType.children` 是移动端独有的已废弃别名（PC 端没有），请使用 `content`。
- 主题变量：已覆盖 PC 的全部组件变量；`itemPaddingEnd` 作用于列间距（网格 `column-gap`，最后一列没有尾部留白），`colonMarginRight` / `colonMarginLeft` 按书写方向生效（RTL 下自动翻转）；其余变量为移动端新增。
