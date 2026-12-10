---
title: Pagination
subtitle: 分页
description: 分页器用于分隔长列表，每次只加载一个页面。
group:
  title: 导航
  order: 3
---

## 何时使用 {#when-to-use}

- 当加载或渲染所有数据将花费很多时间时。
- 需要让用户明确知道当前位置并跳转到指定页，而不是无限滚动加载。

API 与 Antdv Next 的 `Pagination` 对齐（`current`、`total`、`pageSize`、`simple`、`showTotal`、`itemRender` 等），界面针对窄屏做了精简。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/more.vue">更多页码</demo>
<demo src="./demo/simple.vue">简洁模式</demo>
<demo src="./demo/total.vue">显示总数</demo>
<demo src="./demo/size.vue">尺寸与禁用</demo>
<demo src="./demo/item-render.vue">自定义渲染</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| current(v-model) | 当前页码 | `number` | - |
| defaultCurrent | 默认的当前页码 | `number` | `1` |
| total | 数据总数 | `number` | `0` |
| pageSize | 每页条数 | `number` | `10` |
| simple | 简洁模式：上一页 / 下一页按钮，中间显示 `当前页 / 总页数`。为兼容 PC 可传 `{ readOnly }`，移动端始终只读 | `boolean \| { readOnly?: boolean }` | `false` |
| disabled | 禁用分页，未设置时继承 `ConfigProvider` 的 `disabled` | `boolean` | - |
| size | 尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| align | 对齐方式，未设置时居中；`simple` 模式下按钮始终两端分布，只影响总数文案 | `'start' \| 'center' \| 'end'` | - |
| showLessItems | 显示较少的页码（当前页两侧不显示相邻页） | `boolean` | `false` |
| hideOnSinglePage | 只有一页时是否隐藏分页器 | `boolean` | `false` |
| showTotal | 用于显示数据总量和当前数据范围 | `(total: number, range: [number, number]) => VueNode` | - |
| itemRender | 自定义页码、上一页、下一页的内容 | `(page: number, type: 'page' \| 'prev' \| 'next' \| 'jump-prev' \| 'jump-next', element: VueNode) => VueNode` | - |
| prevIcon | 自定义上一页图标 | `VueNode` | - |
| nextIcon | 自定义下一页图标 | `VueNode` | - |
| jumpPrevIcon | 自定义向前跳页（省略号）图标 | `VueNode` | - |
| jumpNextIcon | 自定义向后跳页（省略号）图标 | `VueNode` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `PaginationSemanticClassNames`（`{ root?: string, item?: string }`） | - |
| styles | 语义化结构样式 | `PaginationSemanticStyles`（`{ root?: CSSProperties, item?: CSSProperties }`） | - |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 页码改变时触发 | `(page: number, pageSize: number) => void` |
| update:current | 页码改变时触发，用于 `v-model:current` | `(page: number) => void` |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| itemRender | 自定义页码内容，优先于 `itemRender` 属性 | `{ page: number, type: 'page' \| 'prev' \| 'next' \| 'jump-prev' \| 'jump-next', element: VueNode }` |
| showTotal | 自定义总数展示，优先于 `showTotal` 属性 | `{ total: number, range: [number, number] }` |
| prevIcon | 自定义上一页图标，优先于 `prevIcon` 属性 | - |
| nextIcon | 自定义下一页图标，优先于 `nextIcon` 属性 | - |
| jumpPrevIcon | 自定义向前跳页图标，优先于 `jumpPrevIcon` 属性 | - |
| jumpNextIcon | 自定义向后跳页图标，优先于 `jumpNextIcon` 属性 | - |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Pagination` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-pagination-item-size` | 页码项尺寸 | `34px` |
| `--am-pagination-item-size-sm` | 小号页码项尺寸 | `28px` |
| `--am-pagination-item-size-lg` | 大号页码项尺寸 | `40px` |
| `--am-pagination-item-gap` | 页码项间距 | `4px` |
| `--am-pagination-font-size` | 字号 | `var(--am-font-size)` |
| `--am-pagination-color` | 文字颜色 | `var(--am-color-text)` |
| `--am-pagination-item-bg` | 页码项背景色 | `transparent` |
| `--am-pagination-item-active-color` | 当前页文字颜色 | `var(--am-color-text-light-solid)` |
| `--am-pagination-item-active-bg` | 当前页背景色 | `var(--am-color-primary)` |
| `--am-pagination-item-active-color-disabled` | 禁用时当前页文字颜色 | `var(--am-color-text-disabled)` |
| `--am-pagination-item-active-bg-disabled` | 禁用时当前页背景色 | `var(--am-color-fill-secondary)` |
| `--am-pagination-item-border-radius` | 页码项圆角 | `var(--am-border-radius)` |
| `--am-pagination-simple-button-background` | 简洁模式按钮背景色 | `var(--am-color-fill-tertiary)` |
| `--am-pagination-simple-button-padding-inline` | 简洁模式按钮水平内边距 | `var(--am-padding)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-pagination-item-background` | `--am-pagination-item-bg` |
| `--am-pagination-item-active-background` | `--am-pagination-item-active-bg` |

## 与 PC 端的差异 {#diff}

- 页码最多同时显示 7 项（含省略号），省略号点击后向前 / 向后跳 5 页（`showLessItems` 时为 3 页）；省略号没有 hover 时切换为双箭头的效果，当前页使用实底样式。
- 未设置 `align` 时页码居中（PC 为起始对齐）。
- `simple` 模式为「上一页 / 当前页 / 总页数 / 下一页」的按钮布局，始终只读：`{ readOnly }` 可以传入但不生效，不提供输入框跳页。
- 不提供每页条数切换（窄屏没有位置，移动端列表通常固定条数或加载更多）：不支持 `showSizeChanger`、`pageSizeOptions`、`totalBoundaryShowSizeChanger`、`components`、`selectComponentClass`、`defaultPageSize`（直接使用 `pageSize`），以及 `showSizeChange`、`update:pageSize` 事件；`change` 没有第三个参数 `info`。
- 不支持 `showQuickJumper`、`showTitle`（原生 title 提示依赖 hover）、`responsive`（始终是窄屏布局）。
- 不支持 `locale` 属性，文案来自 `ConfigProvider` 语言包的 `Pagination.prev` / `Pagination.next`，也可用 `prevIcon` / `nextIcon` 单独替换。
- `classes` / `styles` 仅支持对象形式，不支持函数形式；`size` 使用 `'small' | 'middle' | 'large'`（PC 为 `medium`）。
- 主题变量：不提供 PC 的 `itemActiveColorHover`（悬浮态）、`itemInputBg`、`miniOptionsSizeChangerTop`（没有跳页输入框与条数切换）；`itemLinkBg` 由 `--am-pagination-item-bg`（上一页 / 下一页与页码同样式）及简洁模式的 `--am-pagination-simple-button-background` 代替；其余变量为移动端新增。
