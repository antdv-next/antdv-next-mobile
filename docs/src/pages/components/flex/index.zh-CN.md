---
title: Flex
subtitle: 弹性布局
description: 用于对齐的弹性布局容器。
group:
  title: 布局
  order: 2
---

## 何时使用 {#when-to-use}

- 需要设置元素之间的间距、对齐方式和换行方式时。
- 没有子元素的 `Flex` 会被隐藏（`:empty { display: none }`），不会在父级 `gap` 布局中占位。
- 与 `Space` 的区别：`Space` 会为每个子元素包裹一层用于行内对齐；`Flex` 不添加任何包裹元素，适合页面级的块级布局。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础布局</demo>
<demo src="./demo/align.vue">对齐方式</demo>
<demo src="./demo/gap.vue">间距</demo>
<demo src="./demo/wrap.vue">自动换行</demo>
<demo src="./demo/combination.vue">组合使用</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| vertical | 主轴是否为垂直方向，即 `flex-direction: column`；和 `orientation` 同时配置以 `orientation` 优先 | `boolean` | `false` |
| orientation | 主轴方向，与 `vertical` 同时配置时以 `orientation` 优先 | `'horizontal' \| 'vertical'` | - |
| wrap | 是否换行，`true` 等价于 `wrap`，也可传入任意 [flex-wrap](https://developer.mozilla.org/zh-CN/docs/Web/CSS/flex-wrap) 值 | `boolean \| CSSProperties['flexWrap']` | `nowrap` |
| justify | 主轴对齐方式，同 [justify-content](https://developer.mozilla.org/zh-CN/docs/Web/CSS/justify-content) | `CSSProperties['justifyContent']` | `'normal'` |
| align | 交叉轴对齐方式，同 [align-items](https://developer.mozilla.org/zh-CN/docs/Web/CSS/align-items) | `CSSProperties['alignItems']` | `'normal'` |
| flex | 容器自身的 [flex](https://developer.mozilla.org/zh-CN/docs/Web/CSS/flex) 简写属性 | `CSSProperties['flex']` | - |
| gap | 子元素间距，预设值 `small`(8px) / `middle`(16px，也可写作 PC 的 `medium`) / `large`(24px)，数字按设计稿单位缩放（默认 375 设计稿下即 px），也可以是任意 CSS 长度 | `'small' \| 'middle' \| 'medium' \| 'large' \| number \| string` | - |
| component | 自定义根元素 | `string \| Component` | `'div'` |
| rootClass | 根节点类名 | `string` | - |

### 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| default | 子元素 |

## 主题变量 {#design-token}

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-flex-gap-small` | `gap="small"` 的间距 | `var(--am-padding-xs)` |
| `--am-flex-gap-middle` | `gap="middle"` / `gap="medium"` 的间距 | `var(--am-padding)` |
| `--am-flex-gap-large` | `gap="large"` 的间距 | `var(--am-padding-lg)` |

## 与 PC 端的差异 {#diff}

- `justify` / `align` / `flex`、自定义 `gap` 以及 `wrap` 的 `nowrap` / `wrap-reverse` 等取值通过行内样式输出（PC 为 `ant-flex-justify-*` 等工具类名），用户传入的 `style` 优先级更高。
- 数字 `gap` 按设计稿单位缩放（`calc(n * var(--am-design-unit))`），PC 为固定的 `px`；字符串长度（如 `1rem`）原样输出。
- `gap="medium"` 与 `gap="middle"` 等价，输出的类名都是 `am-flex-gap-middle`（PC 为 `ant-flex-gap-medium`）。
- `flex` 传入 `0` 时同样生效（PC 会忽略假值）。
- 额外支持 `orientation="vertical"`，与 `Space`、`Divider` 的写法保持一致；优先级也与它们相同：`orientation` 优先于 `vertical`。
- 不支持 `prefixCls`（类名前缀固定为 `am-`），也不支持通过 `ConfigProvider` 的 `flex` 全局配置 `vertical` / `class` / `style`。
