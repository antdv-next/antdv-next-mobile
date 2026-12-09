---
title: Divider
subtitle: 分割线
description: 区隔内容的分割线。
group:
  title: 布局
  order: 2
---

## 何时使用 {#when-to-use}

- 对不同章节的文本段落进行分割。
- 对行内文字 / 链接进行分割，例如列表的操作列。

API 与 Antdv Next 的 `Divider` 对齐：`orientation` 控制方向，`titlePlacement` 控制标题位置，`variant` 控制线型。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/with-text.vue">带文字的分割线</demo>
<demo src="./demo/variant.vue">线型</demo>
<demo src="./demo/vertical.vue">垂直分割线</demo>
<demo src="./demo/size.vue">间距大小</demo>
<demo src="./demo/style-class.vue">语义化类名与组件变量</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| orientation | 分割线方向，与 `vertical` / `type` 同时配置时以 `orientation` 优先 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| vertical | 是否垂直，和 `orientation` 同时配置以 `orientation` 优先 | `boolean` | `false` |
| type | 已废弃，请使用 `orientation`（优先级最低） | `'horizontal' \| 'vertical'` | - |
| titlePlacement | 标题的位置。兼容旧值 `left` / `right`（等价于 `start` / `end`，RTL 下互换） | `'start' \| 'center' \| 'end'` | `'center'` |
| variant | 线型 | `'solid' \| 'dashed' \| 'dotted'` | `'solid'` |
| dashed | 是否虚线，等价于 `variant="dashed"` | `boolean` | `false` |
| plain | 标题是否显示为普通正文样式（次要颜色、正文字号、常规字重） | `boolean` | `true` |
| size | 水平分割线的上下间距 | `'small' \| 'middle' \| 'large'` | -（跟随 `ConfigProvider` 的 `componentSize`，未设置时为大间距） |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名；没有标题时 `rail` 作用在根节点上 | `Record<'root' \| 'rail' \| 'content', string>` | - |
| styles | 语义化结构样式；没有标题时 `rail` 作用在根节点上 | `Record<'root' \| 'rail' \| 'content', CSSProperties>` | - |

### 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| default | 分割线中的标题，仅水平分割线生效；插槽没有实际内容（如 `v-if` 为假）时渲染为普通分割线 |

## 主题变量 {#design-token}

可通过 `ConfigProvider` 的 `theme.components.Divider` 或直接覆盖 CSS 变量定制。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-divider-color` | 线条颜色 | `var(--am-color-split)` |
| `--am-divider-line-width` | 线条粗细 | `var(--am-line-width)` |
| `--am-divider-margin` | 水平分割线的上下间距 | `var(--am-margin)` |
| `--am-divider-vertical-margin-inline` | 垂直分割线的左右间距 | `var(--am-margin-xs)` |
| `--am-divider-text-color` | 标题颜色 | `var(--am-color-text)` |
| `--am-divider-text-font-size` | 标题字号 | `var(--am-font-size-lg)` |
| `--am-divider-text-padding-inline` | 标题与线条的间距 | `var(--am-padding-sm)` |
| `--am-divider-placement-rail-width` | 标题靠边时短线的宽度 | `5%` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-divider-vertical-margin` | `--am-divider-vertical-margin-inline` |
| `--am-divider-text-padding` | `--am-divider-text-padding-inline` |

## 与 PC 端的差异 {#diff}

- `plain` 默认为 `true`（PC 为 `false`）：移动端的标题默认是轻量的说明文字，并使用次要文字颜色；需要 PC 的加粗标题样式时设置 `:plain="false"`。
- 默认上下间距为 `16px`（PC 为 `24px`），`middle` / `small` 分别为 `12px` / `8px`，更适合移动端的信息密度。
- `size` 沿用本库统一的 `'small' | 'middle' | 'large'`，不支持 PC 新增的 `'medium'`。
- 垂直分割线始终忽略标题。
- `orientation` 不接受 PC 已废弃的 `left` / `right` / `center` 取值，请使用 `titlePlacement`。
- 不支持已废弃的 `orientationMargin`，请使用 `--am-divider-placement-rail-width` 或 `styles.content`。
- `classes` / `styles` 仅支持对象形式，不支持函数形式。
- 不支持 `prefixCls` 以及 `ConfigProvider` 的 `divider` 组件级配置，请使用 `theme.components.Divider` 或 CSS 变量；未暴露 `nativeElement`，可通过组件实例的 `$el` 获取根节点。
- 主题变量：`textPaddingInline`、`verticalMarginInline` 与 PC 同名；PC 的 `orientationMargin`（0 ~ 1 的比例）由 `--am-divider-placement-rail-width`（CSS 长度 / 百分比）代替；其余变量为移动端新增。
