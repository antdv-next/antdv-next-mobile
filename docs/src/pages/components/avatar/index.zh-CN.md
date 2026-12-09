---
title: Avatar
subtitle: 头像
description: 用来代表用户或事物，支持图片、图标或字符展示。
group:
  title: 数据展示
  order: 5
---

## 何时使用 {#when-to-use}

- 在个人中心、评论、会话列表中展示用户或群组。
- 图片加载失败时自动回退为图标或字符，避免出现破图。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/type.vue">三种类型</demo>
<demo src="./demo/size.vue">尺寸</demo>
<demo src="./demo/fallback.vue">加载失败回退</demo>
<demo src="./demo/gap.vue">字符自动缩放</demo>
<demo src="./demo/badge.vue">带徽标的头像</demo>
<demo src="./demo/group.vue">头像组</demo>
<demo src="./demo/group-popover.vue">折叠头像气泡</demo>
<demo src="./demo/list.vue" full>列表中使用</demo>

## API

### Avatar 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| src | 图片地址，也可以是自定义的图片节点，同名插槽优先 | `VueNode` | - |
| srcSet | 图片的 `srcset`，用于不同屏幕密度 | `string` | - |
| alt | 图片无法显示时的替代文本 | `string` | - |
| icon | 图标头像，同名插槽优先 | `VueNode` | - |
| shape | 头像形状 | `'circle' \| 'square'` | `'circle'` |
| size | 头像大小，数字单位为 px | `'small' \| 'middle' \| 'large' \| number` | `'middle'` |
| gap | 字符头像距离左右两侧的最小距离（px），超出时字符自动缩小 | `number` | `4` |
| fit | 图片的 `object-fit`（移动端特有） | `'cover' \| 'contain' \| 'fill' \| 'none' \| 'scale-down'` | `'cover'` |
| draggable | 图片是否允许拖动 | `boolean \| 'true' \| 'false'` | - |
| crossOrigin | 图片的 CORS 设置 | `'' \| 'anonymous' \| 'use-credentials'` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root', string>` | - |
| styles | 语义化结构样式 | `Record<'root', CSSProperties>` | - |

展示优先级：可用的图片 `src` > `icon` > 默认插槽中的字符。

### Avatar 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| error | 图片加载失败时触发，随后回退为 `icon` 或字符 | `(event: Event) => void` |

原生 `click` 等事件会透传到根节点，可直接使用 `@click`。

### Avatar 方法 {#methods}

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| nativeElement | 头像根节点 | `HTMLSpanElement` |

### Avatar 插槽 {#slots}

| 插槽 | 说明 |
| --- | --- |
| default | 字符头像的内容 |
| icon | 自定义图标，优先于 `icon` 属性 |
| src | 自定义图片节点，优先于 `src` 属性 |

### AvatarGroup 属性 {#group-props}

也可以通过 `Avatar.Group` 访问，模板中使用 `<am-avatar-group>`。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| max | 最多显示的头像个数（`0` 表示不折叠）、折叠头像的样式，以及点击 `+N` 时展示被折叠头像的气泡配置 | `{ count?: number, style?: CSSProperties, popover?: PopoverProps }` | - |
| size | 组内所有头像的大小，单个头像的 `size` 优先 | `'small' \| 'middle' \| 'large' \| number` | - |
| shape | 组内所有头像的形状，单个头像的 `shape` 优先 | `'circle' \| 'square'` | - |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名 | `Record<'root', string>` | - |
| styles | 语义化结构样式 | `Record<'root', CSSProperties>` | - |

`max.popover` 接受 [Popover 的属性](/components/popover#props)，默认 `trigger: 'click'`、`placement: 'top'`、`destroyOnHidden: true`，气泡根节点带有 `am-avatar-group-popover` 类名；设置 `content` 可替换默认的头像列表，`trigger: 'manual'` 且不传 `open` 即可关闭气泡。

### AvatarGroup 方法 {#group-methods}

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| nativeElement | 头像组根节点 | `HTMLDivElement` |

### AvatarGroup 插槽 {#group-slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 头像列表 | - |
| overflow | 自定义折叠头像的内容，默认 `+N` | `{ count: number }` |

## 主题变量 {#design-token}

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-avatar-container-size` | 头像大小（`small` / `large` 使用 `--am-avatar-container-size-sm` / `--am-avatar-container-size-lg`） | `40px`（`small` 28px / `large` 56px） |
| `--am-avatar-text-font-size` | 字符大小（`small` / `large` 使用 `--am-avatar-text-font-size-sm` / `--am-avatar-text-font-size-lg`） | `18px`（`small` 14px / `large` 24px） |
| `--am-avatar-icon-font-size` | 图标大小（`small` / `large` 使用 `--am-avatar-icon-font-size-sm` / `--am-avatar-icon-font-size-lg`） | `20px`（`small` 14px / `large` 28px） |
| `--am-avatar-border-radius` | 方形头像的圆角 | `var(--am-border-radius)` |
| `--am-avatar-bg` | 背景色 | `var(--am-color-text-placeholder)` |
| `--am-avatar-color` | 文字 / 图标颜色 | `var(--am-color-text-light-solid)` |
| `--am-avatar-group-overlapping` | 头像组内相邻头像的重叠距离 | `-8px` |
| `--am-avatar-group-space` | 折叠弹层内头像的间距 | `4px` |
| `--am-avatar-group-border-color` | 头像组内头像的描边颜色 | `var(--am-color-bg-container)` |

以下旧变量名仍然有效（同时设置时旧变量优先），建议改用与 antdv-next 一致的新名称：

| 旧变量 | 新变量 |
| --- | --- |
| `--am-avatar-size` | `--am-avatar-container-size` |
| `--am-avatar-font-size` | `--am-avatar-text-font-size` |
| `--am-avatar-icon-size` | `--am-avatar-icon-font-size` |
| `--am-avatar-group-overlap` | `--am-avatar-group-overlapping` |

## 与 PC 端的差异 {#diff}

- `error` 是普通事件（参数为原生 `Event`），无法通过返回 `false` 阻止回退；需要自定义回退内容时请提供 `icon` 或默认插槽。
- `click` 未声明为组件事件，原生事件透传到根节点，`@click` 用法一致。
- `size` 不支持响应式断点对象（`{ xs, sm, ... }`），也不支持 `'medium'` / `'default'`，请使用 `'middle'`。
- 数字 `size` 会同时按比例缩放字符与图标（PC 只缩放图标）。
- `AvatarGroup` 的 `max.popover` 默认 `trigger` 为 `'click'`（PC 为 `'hover'`），其属性以移动端 Popover 为准。
- 不支持 `prefixCls`，类名前缀固定为 `am-`。
- 新增 `fit` 属性、`classes` / `styles` 语义化属性，以及 `AvatarGroup` 的 `overflow` 插槽。
- 默认尺寸更大：`middle` 40px、`small` 28px、`large` 56px。
- 主题变量：PC 的组件 token 全部支持。`groupSpace` 作用于折叠弹层内的头像列表（`.am-avatar-group-popover-content`）。
