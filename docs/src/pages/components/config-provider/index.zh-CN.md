---
title: ConfigProvider
subtitle: 全局化配置
description: 为组件提供统一的全局化配置：主题、语言、尺寸与禁用状态。
group:
  title: 通用
  order: 1
---

## 何时使用 {#when-to-use}

- 需要定制或切换主题（主色、暗色、紧凑）。
- 需要切换语言。
- 需要统一设置组件尺寸或禁用状态。

`ConfigProvider` 可以嵌套使用，内层配置会与外层合并。

## 代码演示 {#examples}

<demo src="./demo/theme.vue">定制主题</demo>
<demo src="./demo/algorithm.vue">主题算法</demo>
<demo src="./demo/nested.vue">嵌套主题</demo>
<demo src="./demo/glass.vue" full>玻璃效果</demo>
<demo src="./demo/component-token.vue">组件变量</demo>
<demo src="./demo/locale.vue">国际化</demo>
<demo src="./demo/size.vue">组件尺寸与禁用</demo>

## API

### 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| theme | 主题配置，见[定制主题](/docs/customize-theme) | `ThemeConfig` | - |
| locale | 语言包 | `Locale` | `zh_CN` |
| componentSize | 设置组件默认尺寸，`medium`（PC 写法）等同于 `middle` | `'small' \| 'middle' \| 'medium' \| 'large'` | - |
| componentDisabled | 设置组件禁用状态 | `boolean` | - |
| direction | 布局方向 | `'ltr' \| 'rtl'` | `'ltr'` |
| getPopupContainer | 弹层默认挂载节点。`Popover` 以触发节点调用，`Popup`、`Modal` 等不带触发节点调用 | `(triggerNode?: HTMLElement) => HTMLElement` | `() => document.body` |
| getTargetContainer | `Affix` 默认监听的滚动容器 | `() => HTMLElement \| Window` | `() => window` |
| variant | 设置输入类组件的默认形态，优先级低于组件自身与 `Form` 的 `variant` | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | - |
| virtual | 设为 `false` 时关闭所有列表的虚拟滚动（`Select`、`Cascader`、`Tree`、`Listy`、`Picker`、`Calendar`、`VirtualList` 等）；设为 `true` 时默认关闭的 `List` 数据模式也会开启。优先级低于组件自身的 `virtual` | `boolean` | - |
| renderEmpty | 自定义组件空状态，参数为组件名（`Select`、`Cascader`、`List`），优先级低于组件自身的 `notFoundContent` / `locale.emptyText` 及同名插槽 | `(componentName?: string) => VueNode` | - |
| csp | 设置 [Content Security Policy](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/CSP)，`nonce` 会写到承载 `theme.components` 的 `<style>` 上 | `{ nonce?: string }` | - |

内联的 `--am-*` 变量写在容器的 `style` 属性上，严格 CSP 下仍需要允许 `style-src-attr`。

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 子节点 | - |
| renderEmpty | 自定义组件空状态，优先于同名属性 | `(componentName?: string)` |

### ThemeConfig {#theme-config}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| algorithm | 主题算法，可传数组 | `ThemeAlgorithm \| 'default' \| 'dark' \| 'compact'` | - |
| token | 全局 Token，写为 `--am-*` 变量 | `AliasToken` | - |
| components | 组件 Token，写为 `--am-<组件>-*` 变量 | `Record<string, ComponentToken>` | - |
| inherit | 是否继承上层主题 | `boolean` | `true` |
| cssVar | 仅为兼容 PC 而保留，不生效（始终是 CSS 变量模式） | `boolean \| object` | - |
| hashed | 仅为兼容 PC 而保留，不生效 | `boolean` | - |

### 静态方法 {#static-methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| ConfigProvider.config | 为 `message`、`Modal.confirm`、`Toast` 等静态方法设置全局配置 | `(config: GlobalConfig) => void` |
| ConfigProvider.useConfig | 同 `useConfig()`，可按 PC 写法解构 `componentSize`、`componentDisabled` | `() => ConfigContext` |

#### GlobalConfig {#global-config}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| theme | 静态方法使用的主题 | `ThemeConfig` | - |
| locale | 静态方法使用的语言包 | `Locale` | - |
| direction | 静态方法使用的布局方向 | `'ltr' \| 'rtl'` | - |
| holderRender | 包裹静态方法的根节点，可用来补充 `ConfigProvider` 等上下文 | `(children: VNodeChild) => VNodeChild` | - |
| appContext | 静态方法共享的应用上下文（全局组件、插件），单个方法自身的 `appContext` 优先 | `AppContext` | - |

传入 `undefined` 会重置对应的配置。

### 组合式函数 {#composables}

| 函数 | 说明 |
| --- | --- |
| `useConfig()` | 读取当前上下文，每个字段都是 ref（`config.direction.value`）：`locale`、`direction`、`componentSize`、`componentDisabled`、`getPopupContainer`、`getTargetContainer`、`variant`、`virtual`、`renderEmpty`、`csp`、`themeConfig`、`theme`，以及需通过 `useUnit()` 读取的 `unit`、`designUnit` |
| `useSize(() => props.size)` | 组件尺寸：属性 > `componentSize`，`medium` 归一为 `middle` |
| `useDisabled(() => props.disabled)` | 禁用状态：属性 > `Form` > `componentDisabled` |
| `useVirtual(() => props.virtual, fallback?)` | 虚拟滚动开关：属性 > `virtual` > `fallback`（默认 `true`） |
| `usePopupTheme()` | 脱离文档流的节点需要携带的主题 `class`、`style` 与 `dir` |
| `useLocale(name)` | 读取某个组件的文案 |
| `theme.useToken()` | 读取当前主题：`token`、`isDark`、`cssVar()` |
| `applyTheme(theme, el?)` | 把主题应用到 `<html>` 或指定元素，返回撤销函数 |

## 与 PC 端的差异 {#diff}

- `ConfigProvider` 会渲染一个 `display: contents` 的容器来承载 CSS 变量，不影响布局；`class`、`style` 等 attrs 落在该容器上。
- 主题只有 CSS 变量模式：`cssVar`、`hashed` 仅为兼容而保留，不支持 `zeroRuntime`；`algorithm` 只能使用内置的 `default`、`dark`、`compact`（或 `theme.darkAlgorithm` 等），不支持自定义算法函数；`components` 不支持按组件设置 `algorithm`。
- 类名前缀固定为 `am`，不支持 `prefixCls`、`iconPrefixCls`（包括 `ConfigProvider.config`）。
- 不支持按组件设置 `button`、`input` 等通用属性，请使用 `theme.components` 定制样式。
- 没有 `popupMatchSelectWidth`、`popupOverflow`（选择类组件使用底部弹层）、`wave`（按压反馈使用 `:active`）、`warning`、`transformCellText`（没有 Table）。
- `locale` 默认为 `zh_CN`，PC 默认为英文。
- `componentSize` 的默认档仍是 `middle`，`medium` 作为别名接受。
- `csp.nonce` 只作用于组件 Token 的 `<style>`，全局 Token 仍是内联 `style`。
- `variant` 在 `Form` 内不生效：`Form` 内的字段默认是 `borderless`。
- `useConfig()` 与 `ConfigProvider.useConfig()` 返回同一个由 ref 组成的对象（`config.direction.value`），而不是 `Ref<对象>`。
- `ConfigProvider.config` 额外支持 `direction`，并且传入 `undefined` 会重置对应配置；`globalConfig` 是响应式对象而不是函数。
