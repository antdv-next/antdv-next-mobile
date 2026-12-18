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

## 动画 {#motion}

动画 Token 与 Antdv Next 一致，时长和缓动曲线都是 CSS 变量，嵌套的 `ConfigProvider` 可以单独设置。

| 变量 | Token | 默认值 |
| --- | --- | --- |
| `--am-motion-duration-fast` | motionDurationFast | `0.1s` |
| `--am-motion-duration-mid` | motionDurationMid | `0.2s` |
| `--am-motion-duration-slow` | motionDurationSlow | `0.3s` |
| `--am-motion-ease-in-out` | motionEaseInOut | `cubic-bezier(0.645, 0.045, 0.355, 1)` |
| `--am-motion-ease-out` | motionEaseOut | `cubic-bezier(0.215, 0.61, 0.355, 1)` |
| `--am-motion-ease-out-circ` | motionEaseOutCirc | `cubic-bezier(0.08, 0.82, 0.17, 1)` |
| `--am-motion-ease-in-out-circ` | motionEaseInOutCirc | `cubic-bezier(0.78, 0.14, 0.15, 0.86)` |
| `--am-motion-ease-out-back` | motionEaseOutBack | `cubic-bezier(0.12, 0.4, 0.29, 1.46)` |
| `--am-motion-ease-in-back` | motionEaseInBack | `cubic-bezier(0.71, -0.46, 0.88, 0.6)` |
| `--am-motion-ease-out-quint` | motionEaseOutQuint | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--am-motion-ease-in-quint` | motionEaseInQuint | `cubic-bezier(0.755, 0.05, 0.855, 0.06)` |

另有三个只在 `theme.token` 中使用的种子：

| Token | 说明 | 默认值 |
| --- | --- | --- |
| motion | 为 `false` 时关闭所有动画（三个时长都变为 `0s`）；在已关闭的上层下传 `true` 可重新开启 | `true` |
| motionUnit | 时长步长（秒），快 / 中 / 慢 = `motionBase + motionUnit × 1 / 2 / 3` | `0.1` |
| motionBase | 时长基数（秒） | `0` |

显式设置的 `motionDurationFast` 等优先于 `motionUnit` / `motionBase`，数字按毫秒处理。系统开启「减弱动态效果」（`prefers-reduced-motion`）时三个时长默认也会变为 `0s`，`ConfigProvider` 上显式设置的时长仍然生效。

```vue
<template>
  <!-- 关闭这一块的所有动画 -->
  <am-config-provider :theme="{ token: { motion: false } }">
    <App />
  </am-config-provider>
</template>
```

### 主题切换过渡 {#theme-transition}

切换主色、暗色算法、圆角或阴影时，组件的颜色、背景、边框、圆角和阴影会以 `motionDurationMid` 平滑过渡，而不是瞬间跳变。这组过渡由全局变量 `--am-theme-transition` 提供，自定义组件也可以复用；需要再过渡其他属性时写在它后面（同一属性以后写的为准）：

```css
.my-card {
  background: var(--am-color-bg-container);
  border-radius: var(--am-border-radius-lg);
  transition:
    var(--am-theme-transition),
    transform var(--am-motion-duration-slow) var(--am-motion-ease-out);
}
```

### 全局动画 {#motion-classes}

组件库内置一组与 Antdv Next 同名的进出场动画，供 `<Transition>` / `<TransitionGroup>` 直接使用：

| 名称 | 效果 | 用于 |
| --- | --- | --- |
| `am-fade` | 淡入淡出 | 遮罩、Toast、图片预览 |
| `am-zoom` | 缩放（0.85）+ 淡入 | 居中弹窗 |
| `am-zoom-big` / `am-zoom-big-fast` | 从锚点放大（0.8）+ 淡入，需设置 `transform-origin` | Popover、FloatButton 菜单 |
| `am-move-up` / `am-move-down` / `am-move-left` / `am-move-right` | 从屏幕一侧移入 + 淡入，带 `-move` 类可用于列表 | Message |
| `am-slide-up` / `am-slide-down` | 纵向展开（scaleY 0.8）+ 淡入 | 触发器下方 / 上方的菜单 |
| `am-slide-top` / `am-slide-bottom` / `am-slide-left` / `am-slide-right` | 整块从屏幕边缘滑入 | Popup、Drawer |

```vue
<template>
  <Transition name="am-zoom-big">
    <div v-if="open" class="bubble" style="transform-origin: 50% 0">
      ...
    </div>
  </Transition>
</template>
```

这些动画使用 CSS 过渡实现（Antdv Next 使用关键帧）：动画被打断时会从当前位置折返，拖拽等内联的 `transform` 也始终优先。

## 玻璃效果 {#glass}

`token.glass` 让组件表面变成毛玻璃：半透明并模糊背后的内容。默认关闭，可与 `dark`、`compact` 算法叠加，也可以在内层 `ConfigProvider` 上用 `glass: false` 关闭。

```vue
<template>
  <am-config-provider :theme="{ token: { glass: true, glassBlur: 24 } }">
    <App />
  </am-config-provider>
</template>
```

不使用 `ConfigProvider` 时，可以调用 `applyTheme({ token: { glass: true } })`，或写 `<html data-am-theme="glass">`（可与其他算法并列，如 `"dark glass"`）。

也可以只让个别组件带玻璃：下面列出的每个组件都有 `glass` 属性，`true` 只为它开启，`false` 在全局开启时让它保持不透明，不设置时跟随 `theme.token.glass`。弹层组件（如 `Modal`、`Select`）的 `glass` 作用于弹出的浮层，`Modal.confirm` 等静态方法同样接受 `glass`。

```vue
<template>
  <!-- 只有标签栏和这个弹窗是玻璃 -->
  <am-tab-bar :items="items" floating glass fixed />
  <am-modal v-model:open="open" title="Glass" glass />
</template>
```

| 变量 | Token | 说明 | 默认值 |
| --- | --- | --- | --- |
| - | glass | 是否开启 | `false` |
| `--am-glass-blur` | glassBlur | 模糊半径 | `20px` |
| `--am-glass-saturate` | glassSaturate | 透出内容的饱和度，`1.8` 或 `'180%'` | `180%` |
| `--am-glass-opacity` | glassOpacity | 页面内表面的不透明度，`0.68` 或 `'68%'`，数字取值 0–1 | `68%` |
| `--am-glass-opacity-elevated` | glassOpacityElevated | 浮层的不透明度，`0.76` 或 `'76%'`，数字取值 0–1 | `76%` |

支持的组件（都可以用 `glass` 属性单独开关）：

- 页面内：`NavBar`、`TabBar`、`Card`。
- 浮层：`Popup`、`Modal`、`ActionSheet`、`Popover`，以及基于 `Popup` 的 `Drawer`、`ShareSheet`、`Calendar`，和 `Picker`、`Select`、`Cascader`、`DatePicker`、`TimePicker`、`ColorPicker` 的选择浮层。
- 悬浮：`FloatButton`（含 `FloatButton.Group`、`BackTop`）。

自己的元素加上 `.am-glass` 类即可与组件一样跟随玻璃开关，关闭时是不透明的 `colorBgContainer` 背景；浮在页面之上的元素（如自定义浮层）再加 `.am-glass-elevated`，使用 `colorBgElevated` 与 `glassOpacityElevated`。圆角、内边距等由你决定。只让这个元素带玻璃时，在它或外层写上 `data-am-theme="glass"`：

```html
<!-- 跟随 theme.token.glass -->
<div class="am-glass" style="padding: 16px; border-radius: 16px">Panel</div>
<!-- 始终是玻璃 -->
<div class="am-glass am-glass-elevated" data-am-theme="glass" style="padding: 16px; border-radius: 16px">Sheet</div>
```

透出的背景会给表面染上颜色，玻璃下的线与控件随之调整：分割线和边框变为半透明，与表面一起透出背景；按钮、选中的标签、危险项等彩色文字混入少量文字颜色，与同色调的背景区分开；线框按钮变为半透明的磨砂底色，彩色的浅底变为该颜色的半透明色调（此时由 `colorPrimary` 等基础色得出，不再使用 `colorPrimaryBg` 等浅底 Token）；`Card` 的操作按钮使用次要文字颜色。关闭玻璃时这些颜色与原来完全一致。

使用时请注意：

- 玻璃需要有内容可透。纯色页面上几乎看不出效果，建议搭配渐变或图片背景；导航栏、标签栏需要 `fixed`，让内容从它们背后滚过。
- 通过 `theme.components` 或 CSS 设置了背景色的组件以你的背景色为准，想保留玻璃请使用半透明颜色。
- 背景对比强烈时请调高 `glassOpacity`，保证次要文字可读。
- 浏览器不支持 `backdrop-filter`，或系统开启「降低透明度」（`prefers-reduced-transparency`）时，会自动回到不透明的外观。
- `backdrop-filter` 会让元素成为内部 `position: fixed` 节点的定位参照，`Card` 等组件内的固定定位节点请挂载到外层。
- 模糊有渲染开销，长列表里的大量 `Card` 建议用 `glass: false` 关闭。

## 在 JS 中读取 {#use-token}

```ts
import { theme } from '@antdv-next/mobile'

const { token, isDark, cssVar } = theme.useToken()

cssVar('colorPrimary') // 'var(--am-color-primary)'
```
