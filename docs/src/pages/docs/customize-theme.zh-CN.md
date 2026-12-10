---
title: 定制主题
order: 3
group:
  title: 指南
  order: 1
---

主题完全基于 CSS 变量实现，没有任何运行时样式生成。变量名与 Antdv Next 的 Design Token 一一对应：`colorPrimary` 对应 `--am-color-primary`，`fontSizeLG` 对应 `--am-font-size-lg`。

点击页面右上角的调色板可以实时切换主色、圆角与算法，右侧模拟器会同步更新。

## 使用 ConfigProvider {#config-provider}

写法与 PC 端一致：

```vue
<script setup lang="ts">
import { theme } from '@antdv-next/mobile'
</script>

<template>
  <am-config-provider
    :theme="{
      algorithm: theme.darkAlgorithm,
      token: { colorPrimary: '#00b96b', borderRadius: 12 },
      components: { Button: { height: 44 } },
    }"
  >
    <App />
  </am-config-provider>
</template>
```

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| algorithm | 主题算法，可传数组组合 | `theme.defaultAlgorithm \| theme.darkAlgorithm \| theme.compactAlgorithm` 或 `'default' \| 'dark' \| 'compact'` |
| token | 全局变量，键名同 Antdv Next | `AliasToken` |
| components | 组件变量，`{ Button: { height: 44 } }` 会写成 `--am-button-height: 44px` | `Record<string, ComponentToken>` |
| inherit | 是否继承上层 ConfigProvider 的主题 | `boolean`，默认 `true` |

`ConfigProvider` 可以嵌套，内层只需声明差异。挂载到 `body` 的弹层（Popup、Modal、Picker 等）会自动携带所属 `ConfigProvider` 的主题。

## 全局切换 {#global}

如果希望页面背景、`body` 以及所有内容一起切换，使用 `applyTheme` 把主题写到 `<html>` 上：

```ts
import { applyTheme, theme } from '@antdv-next/mobile'

// 切换到暗色 + 绿色主色，返回值用于撤销
const revert = applyTheme({
  algorithm: theme.darkAlgorithm,
  token: { colorPrimary: '#00b96b' },
})
```

也可以不写任何 JS，直接用属性切换算法：

```html
<html data-am-theme="dark compact"></html>
```

## 直接覆盖 CSS 变量 {#css-variables}

```css
:root {
  --am-color-primary: #7c3aed;
  --am-border-radius: 12px;
  --am-control-height: 44px;
}

/* 只影响某个区域里的按钮 */
.checkout .am-button {
  --am-button-height: 52px;
  --am-button-border-radius: 26px;
}
```

变量分为两层：

- **种子变量**：`--am-color-primary`、`--am-color-text-base`、`--am-font-size` 等，是直接的取值。
- **派生变量**：`--am-color-primary-bg`、`--am-color-text-secondary`、`--am-color-border` 等，由种子变量通过 `color-mix()` 计算得到。

因此只改一个 `--am-color-primary`，按压态、浅色背景、描边色都会跟着变化。

> 派生变量在 `:root` 与每个 `ConfigProvider` 上计算。如果你在一个普通元素上覆盖种子变量并希望派生色一起变化，请给它加上 `am-theme` 类名，或直接使用 `ConfigProvider`。

## 常用变量 {#tokens}

| 变量 | Token | 默认值 |
| --- | --- | --- |
| `--am-color-primary` | colorPrimary | `#1677ff` |
| `--am-color-success` | colorSuccess | `#52c41a` |
| `--am-color-warning` | colorWarning | `#faad14` |
| `--am-color-error` | colorError | `#ff4d4f` |
| `--am-color-text-base` | colorTextBase | `#000` |
| `--am-color-bg-base` | colorBgBase | `#fff` |
| `--am-color-text` | colorText | 文本色 88% |
| `--am-color-text-secondary` | colorTextSecondary | 文本色 65% |
| `--am-color-bg-container` | colorBgContainer | 容器背景 |
| `--am-color-bg-layout` | colorBgLayout | 页面背景 |
| `--am-color-border` | colorBorder | 描边色 |
| `--am-font-size` | fontSize | `14px` |
| `--am-control-height` | controlHeight | `40px` |
| `--am-border-radius` | borderRadius | `8px` |
| `--am-padding` | padding | `16px` |
| `--am-unit` | unit | `1px`，见[设计稿适配](/docs/adaptation) |

完整列表见源码 `style/tokens.css`。每个组件自己的变量列在对应文档的「主题变量」一节。

## 与 antdv-next 全局 Token 的对照 {#pc-tokens}

全局 Token 与 antdv-next 同名同义（`colorPrimary` ↔ `--am-color-primary`）。antdv-next 的 237 个全局 Token（不含预设色板）中，移动端提供 165 个；其余 72 个属于 PC 交互或 CSS-in-JS 内部实现，不提供：

| 分类 | Token | 说明 |
| --- | --- | --- |
| 悬浮态（21） | `color*Hover`（`colorPrimaryHover`、`colorSuccessHover`、`colorWarningHover`、`colorErrorHover`、`colorErrorBgHover`、`colorPrimaryBgHover`、`colorPrimaryBorderHover`、`colorIconHover` 除外）、`controlItemBgHover`、`controlItemBgActiveHover`、`linkHoverDecoration` | 触屏没有悬浮态，按压反馈使用 `*Active` |
| 聚焦描边（8） | `focusOutline`、`controlOutline`、`controlOutlineWidth`、`colorWarningOutline`、`colorErrorOutline`、`lineWidthFocus`、`linkFocusDecoration`、`controlTmpOutline` | 移动端输入框聚焦只改变边框色 |
| 响应式断点（20） | `screenXS` ~ `screenXXXLMin` | 移动端按 375 设计稿整体缩放，见[设计稿适配](/docs/adaptation) |
| 派生参数（4） | `sizeUnit`、`sizeStep`、`motionUnit`、`motionBase` | 由 `unit` / `designWidth` 与 `motionDuration*` 代替 |
| 内部实现（19） | `wireframe`、`motion`、`sizePopupArrow`、`colorShadow`、`colorBgBlur`、`fontHeight*`、`boxShadowPopoverArrow`、`dropShadowPopover`、`boxShadowCard`、`boxShadowDrawer*`、`boxShadowTabsOverflow*` | antdv-next 标记为内部或仅用于 CSS-in-JS 计算 |

除[常用变量](#tokens)外，还可以使用这些与 antdv-next 一致的 Token：

| 分组 | Token |
| --- | --- |
| 按压 / 激活色 | `colorPrimaryTextActive`、`colorSuccessTextActive`、`colorWarningTextActive`、`colorErrorTextActive`、`colorErrorBgActive`、`colorInfoActive`、`colorInfoTextActive`、`colorLinkActive`、`colorBgSolid`、`colorBgSolidActive`、`controlItemBgActive`、`controlItemBgActiveDisabled` |
| 其他颜色 | `colorHighlight`、`colorBorderDisabled`、`colorBorderBg`、`colorWarningAffix`、`colorErrorAffix` |
| 尺寸梯度 | `sizeXXS` ~ `sizeXXL`（默认与 `padding*` 一致，随紧凑算法变化）、`marginXXL`、`paddingContentHorizontal(SM\|LG)`、`paddingContentVertical(SM\|LG)`、`controlPaddingHorizontal(SM)`、`controlInteractiveSize`、`fontSizeIcon` |
| 线条与圆角 | `lineWidthBold`、`borderRadiusOuter` |
| 排版 | `lineHeightHeading1` ~ `lineHeightHeading5`、`linkDecoration` |
| 动画曲线 | `motionEaseInOutCirc`、`motionEaseOutBack`、`motionEaseInBack`、`motionEaseInQuint`、`motionEaseOutQuint` |
| 其他 | `boxShadowTertiary`、`opacityLoading`、`opacityImage` |

`--am-unit`、`--am-design-unit`、`--am-opacity-disabled`、`--am-opacity-active`、`--am-border-radius-xl`、`--am-color-black` 以及 `--am-alpha-*` / `--am-mix-*`（暗色算法使用的混色比例）是移动端独有的变量。

组件 Token 同理：`theme.components.Button.paddingInline` 写入 `--am-button-padding-inline`。名称中带 `zIndex`、`fontWeight`、`opacity` 的数字 Token（如 `zIndexPopup`、`textFontWeight`）按无单位数值输出，其余数字按设计稿长度换算。各组件与 PC 的 Token 差异列在对应文档的「与 PC 端的差异」一节。

## 在 JS 中读取 {#use-token}

```ts
import { theme } from '@antdv-next/mobile'

const { token, isDark, cssVar } = theme.useToken()

cssVar('colorPrimary') // 'var(--am-color-primary)'
```
