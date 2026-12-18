---
title: 更新日志
order: 7
group:
  title: 指南
  order: 1
---

## 0.5.1

发布日期：2026-12-17

本次修复玻璃效果下线条与按钮的颜色。

**🐞 问题修复 Fixes**

* theme：玻璃效果下分割线和边框变为半透明，不再是浅色条纹；浅色主题下表面边缘由白色改为浅淡的深色细线，`TabBar` 悬浮胶囊的内侧光晕更柔和。
* theme：玻璃效果下彩色文字（按钮、选中的标签、危险项）混入少量文字颜色，不再与同色调的背景融在一起；按钮的彩色浅底变为该颜色的半透明色调，按下时加深而不是变浅；线框按钮变为半透明的磨砂底色；`Card` 操作按钮使用次要文字颜色。
* float-button：玻璃效果下主色按钮保持接近实色，按下时加深而不是整体变透明。
* theme：主题中的 `colorBorder`、`colorBorderSecondary` 现在也作用于带 `glass` 属性的组件。
* descriptions：带边框时外框在玻璃效果下不再重复绘制。

关闭玻璃效果时以上颜色与原来完全一致。

## 0.5.0

发布日期：2026-12-14

本次新增玻璃效果：开启 `theme.token.glass` 后，导航栏、标签栏、卡片、浮动按钮和各类弹层变为半透明并模糊背后的内容，也可以用各组件的 `glass` 属性单独开关；标签栏新增 iOS 风格的悬浮胶囊。详见[定制主题 · 玻璃效果](/docs/customize-theme#glass)。

**✨ 新功能 Features**

* theme：新增玻璃效果 `theme.token.glass`（默认关闭）：`NavBar`、`TabBar`、`Card`、`Popover` 以及 `Popup`、`Modal`、`ActionSheet` 等弹层变为半透明并模糊背后的内容，可与暗色、紧凑算法叠加；通过 `glassBlur`、`glassSaturate`、`glassOpacity`、`glassOpacityElevated` 调整。这些组件以及基于弹层的 `Drawer`、`Picker`、`Select`、`Cascader`、`DatePicker`、`TimePicker`、`ColorPicker`、`Calendar` 等都新增了 `glass` 属性，可以只为单个组件开启或关闭。详见[定制主题 · 玻璃效果](/docs/customize-theme#glass)。
* tab-bar：新增 `floating`：标签栏变为悬浮胶囊，选中块滑动到新的标签，也可以按住左右拖动切换；配合 `glass` 属性或 `theme.token.glass` 呈现 iOS 风格的液态玻璃效果。`classes` / `styles` 新增 `indicator`。
* float-button：`FloatButton`、`FloatButton.Group`、`BackTop` 新增 `glass` 属性并跟随 `theme.token.glass`；按钮组上的 `glass` 作用于组内所有按钮，无触发按钮的方形按钮组整体是一张玻璃卡片。`BackTop` 的进度环改为绘制在按钮上层，玻璃按钮下不再透出渐变。
* theme：新增 `.am-glass` / `.am-glass-elevated` 样式类，让自己的元素与组件一样跟随玻璃开关，详见[定制主题 · 玻璃效果](/docs/customize-theme#glass)。

**🐞 问题修复 Fixes**

* modal：修复 Safari 中对话框的正文被压缩为 0 高度、按钮压在标题上的问题；弹层打开时不再显示蓝色焦点框。

## 0.4.0

发布日期：2026-12-10

本次参照 Antdv Next 梳理了动画：动画 Token 补齐并支持 `motion: false`，进出场动画抽成全局复用的样式，切换主题时组件不再瞬间跳变。详见[定制主题 · 动画](/docs/customize-theme#motion)。

**✨ 新功能 Features**

* theme：切换 `ConfigProvider` 的主色、暗色算法、圆角或阴影时，组件的颜色、背景、边框、圆角与阴影以 `motionDurationMid` 平滑过渡；过渡由全局变量 `--am-theme-transition` 提供，自定义组件也可复用。
* theme：新增与 Antdv Next 一致的动画 Token：`motion`（为 `false` 时关闭所有动画）、`motionUnit` / `motionBase`（推导三档时长）以及 `motionEaseInOutCirc`、`motionEaseOutBack`、`motionEaseInBack`、`motionEaseOutQuint`、`motionEaseInQuint` 缓动曲线；`motionDuration*` 支持数字（毫秒）。
* style：全局动画移到独立的 `style/motion.css`，新增与 Antdv Next 同名的 `am-zoom-big`、`am-zoom-big-fast`、`am-move-up` / `down` / `left` / `right`、`am-slide-up` / `down`，可直接用于 `<Transition>`。

**🔄 行为变更 Behaviour Changes**

* motion：系统开启「减弱动态效果」时，所有基于时长 Token 的动画与过渡直接结束（时长变为 `0s`），不再只缩短部分组件的动画；在 `ConfigProvider` 上显式设置的时长仍然生效。
* popover：弹出动画改用全局的 `am-zoom-big`（从箭头处放大，0.8 → 1），原 `am-popover-zoom-*` 类名移除。
* float-button：`FloatButton.Group` 菜单的展开动画改用 `am-zoom-big`，原 `am-float-button-group-motion-*` 类名移除。
* message：出现与消失改用全局的 `am-move-up`（时长由 `motionDurationSlow` 改为 `motionDurationMid`），原 `am-message-motion-*` 类名移除。
* toast：淡入淡出改用全局的 `am-fade`（时长由 `motionDurationMid` 改为 `motionDurationSlow`），原 `am-toast-fade-*` 类名移除。

## 0.3.0

发布日期：2026-12-10

本次对与 Antdv Next 同名的组件做了一次完整的 API 对齐（[#9](https://github.com/antdv-next/antdv-next-mobile/pull/9)）：补齐缺失的属性、事件、插槽、方法、子组件和组合式函数，并把命名、类型和语义改为与 PC 端一致。重命名的 API 都保留了旧名作为废弃别名。少数 PC 语义与 0.2.0 行为无法共存的地方按 PC 对齐，列在「破坏性变更」中，升级前请先阅读。「行为变更」多数应用不会察觉，但依赖具体事件时机、默认值或 DOM 结构的代码需要留意。


**💥 破坏性变更 Breaking Changes**

* alert：`Alert` 的 `variant` 含义改为与 PC 一致：默认值由 `filled` 改为 `outlined`（浅色背景 + 同色边框，外观与 0.2.0 默认相同，但根类名由 `am-alert-filled` 变为 `am-alert-outlined`）；显式的 `variant="filled"` 不再有边框，显式的 `variant="outlined"` 不再使用容器背景色而是保留浅色背景。需要 0.2.0 的白底描边效果时请用 `--am-alert-bg` 覆盖背景，依赖 `am-alert-filled` 类名的选择器需要调整。
* calendar：函数形式的 `cellRender` 属性改为与 PC 端一致，始终以 `(date, info)` 调用；0.2.0 的单对象写法 `({ date, day }) => ...` 不再可用（第一个参数现在是 Dayjs），请改为 `(date, info) => ...` 并从 `info.day` 读取日期对象。`cellRender` 插槽仍接收单个对象（`{ date, day }`，并新增 `info`），不受影响。
* checkbox：`Checkbox.Group` 在选项被切换时，`value` 中不属于任何已渲染选项的值会被移除（与 PC 一致，0.2.0 会把它们保留在数组前面），`max` 也只统计已渲染选项的值。只渲染部分选项（如搜索过滤）且需要保留隐藏选中项的场景，请在 `change` 中自行合并。
* form：`valuesChange` 现在在任何字段值变化时都会触发：直接修改 `model`（异步，随字段监听触发）、`setFieldsValue` 和带 `value` 的 `setFields`（每次调用同步触发一次，`changedValues` 为本次写入的内容，值未变化也会触发）在 0.2.0 中都不触发；这些写入还会把字段标记为 touched，影响 `isFieldTouched` / `isFieldsTouched` 与 `validateFields({ dirty: true })`，父路径与子路径同时注册为 `FormItem` 时一次用户编辑会让每个受影响的字段各触发一次。把 `valuesChange` 当作「用户已修改」标记的应用需要在回填数据时自行忽略，`resetFields` 仍不触发。
* input：`InputSearch` 的 `classes.input` / `styles.input` 现在作用于原生 `<input>`（与 PC 一致），0.2.0 中作用于输入框外层容器（`.am-input` 胶囊）；用它设置背景、边框、圆角、内边距的代码需改为通过 `.am-input-search-input` 选择器设置。
* modal：`confirmLoading` 为 `true` 时对话框不再可取消：取消按钮、遮罩、关闭图标、ESC 以及 `footer` 插槽的 `cancel` 都不再触发 `cancel` 和 `update:open`(0.2.0 仍会触发)；如需加载期间仍可取消，请改用 `okButtonProps: { loading: true }`。`Modal.confirm` 等函数式对话框不受影响。
* modal：`useModal()` 返回的 api 的 `confirm` / `info` / `success` / `error` / `warning` / `show` 现在返回可 await 的 `{ destroy, update, then }`：对返回值使用 `await`(或从 async 函数中返回它)会等到对话框关闭并得到布尔值(确定为 `true`，否则为 `false`)，而不再是 `{ destroy, update }` 句柄；需要句柄时请不要 await，直接保存返回值。静态方法 `Modal.confirm` 等不变。
* switch：`Switch` 的 `change` / `click` 事件第一个参数改为布尔开关状态（与 antdv-next 一致）：设置了 `checkedValue` / `unCheckedValue` 时，0.2.0 传的是映射后的值（如 `'off'`），现在是 `false`；需要映射值请改用 `update:checked` / `update:value`（`v-model`），`beforeChange` 仍收到映射值。
* tabs：`Tabs` 的 `items[].class` / `items[].style` 现在作用于内容面板 `.am-tabs-tabpane`（与 antdv-next 一致），不再作用于页签按钮 `.am-tabs-tab`；需要给单个页签加样式请改用 `labelRender` 插槽，或通过 `classes.item` / `styles.item` 统一设置。
* tree：`scrollTo({ key })` 未传 `align` 时的默认对齐方式由 `top` 改为 `auto`（与 PC 一致）：节点已在可视区内时不再滚动，位于可视区下方时停靠在底部而不是顶部；需要 0.2.0 的效果请显式传入 `align: 'top'`。

**🔄 行为变更 Behaviour Changes**

* affix：`Affix` 判断是否固定时改为比较取整后的位置（与 PC 一致），固定状态的切换点可能比 0.2.0 早或晚不到 1px，`change` 事件的参数与时机不变。
* alert：`Alert` 同时设置 `closeIcon` 属性与 `closable.closeIcon` 时，现在以 `closable.closeIcon` 为准（0.2.0 以属性为准），`closeIcon` 插槽仍然最优先。
* avatar：`AvatarGroup` 的 `+N` 头像现在点击后会弹出展示被折叠头像的气泡（0.2.0 点击无反应），并被包在 `span.am-popover-trigger` 中，不再是 `.am-avatar-group` 的直接子元素，`.am-avatar-group > .am-avatar-group-overflow` 之类的选择器需要调整；设置 `max.popover.trigger: 'manual'` 可关闭气泡（包裹元素仍然存在）。
* avatar：`AvatarGroup` 的 `max.count: 0` 现在表示不折叠、渲染全部头像（与 PC 一致）；0.2.0 会折叠全部头像只显示 `+N`。
* avatar：`Avatar` 图片加载失败后，`srcSet` 变化也会重新尝试加载图片（0.2.0 只有 `src` 变化才会重试）。
* badge：独立使用（无默认插槽）且设置了 `status` 的 `Badge`，在 `count` 为 `0` / `'0'` 且未开启 `showZero` 时现在渲染状态点（根节点为 `am-badge-status`），与 PC 一致；0.2.0 此时不显示任何内容。
* border-beam：`BorderBeam` 的 `outset`（含 `items[].outset`）为纯数字字符串（如 `'2'`）时现在按设计稿长度处理，与数字以及 `lineWidth` / `size` 的规则一致；0.2.0 会输出无效的无单位值，该设置实际不生效。
* carousel：`initialSlide` 在挂载后发生变化时会切换到对应页（与 PC 一致）；0.2.0 只在挂载时读取一次。
* cascader：`CascaderView` 现在通过禁用上下文解析 `disabled`（自身属性 > Form `disabled` > ConfigProvider `componentDisabled`）：处于禁用的 Form / ConfigProvider 中的独立 `CascaderView`，以及通过 `v-model:open` 打开的已禁用 `Cascader` 的面板，不再响应选项点击（页签仍可切换），选项置灰（`am-cascader-view-disabled`）并带有 `aria-disabled`；0.2.0 中仍可选择。如需保持可选，请显式传入 `:disabled="false"`。
* checkbox：`Checkbox.Group` 内的 `Checkbox` 现在也会在 `change` 之前触发 `update:checked`（布尔值），0.2.0 只触发 `change`；组内复选框上的 `v-model:checked` 会被写入。
* checkbox：`Checkbox.Group` 的 `options` 中 `value` 为 `null` / `undefined` 的选项不再渲染（与 PC 一致）。
* collapse：无障碍属性移到真正的触发区域：`collapsible="header"` / `"icon"` 时，`role="button"`、`tabindex`、`aria-expanded`、`aria-controls` 位于 `.am-collapse-title` / `.am-collapse-expand-icon` 上而不再是 `.am-collapse-header`，并支持 Enter 键与聚焦轮廓；`collapsible="disabled"` 时头部新增 `role="button"` 与 `tabindex="-1"`。依赖 `.am-collapse-header[aria-expanded]` 的选择器在这两种模式下需要调整，默认模式不变。
* descriptions：没有 `label` 的项（且未使用 `labelRender` 属性 / 插槽）在非 `bordered` 模式下不再渲染 `.am-descriptions-item-label` 及其冒号，只展示内容；0.2.0 始终渲染标签节点。
* descriptions：`labelRender` / `contentRender` 属性返回 `undefined` / `null` 时保留原标签 / 内容（与 PC 一致），0.2.0 会渲染为空；返回 `''` 仍然清空单元格，插槽不受影响。
* divider：方向的优先级改为 `orientation` > `vertical` > `type`（与 PC 一致），0.2.0 中 `vertical` 优先于 `orientation`；仅在两者同时设置且互相矛盾时有差异（如 `vertical` 加 `orientation="horizontal"` 现在为水平）。
* divider：默认插槽没有实际内容（只有 `v-if` 产生的注释或空白文本）时渲染为普通分割线，不再带有 `am-divider-with-text*` 类名与 rail / content 节点；没有标题时 `classes.rail` / `styles.rail` 也会作用在根节点上。
* dropdown：`Dropdown` 现在跟随表单 / `ConfigProvider` 的禁用状态：`DropdownItem` 的 `disabled` 默认值由 `false` 改为未设置，依次回退到新增的 `Dropdown` `disabled` 和上下文的禁用状态，因此处于禁用上下文中的菜单栏会被禁用（根节点带 `am-dropdown-disabled`，已展开的面板会收起），0.2.0 会忽略该上下文；在 `DropdownItem` 上显式设置 `:disabled="false"` 可保持原行为。
* empty：`Empty` 的 `description=""` 现在与 PC 一致，隐藏描述区域；0.2.0 中空字符串会回退为默认的国际化文案，需要默认文案时请传 `undefined`（或 `true`）。
* flex：`orientation` 与 `vertical` 同时设置且冲突时，现在以 `orientation` 为准（0.2.0 以 `vertical` 为准），例如 `<am-flex vertical orientation="horizontal">` 变为水平；只保留其中一个属性即可。
* flex：没有子节点的 `Flex` 现在被隐藏（`.am-flex:empty { display: none }`），用空 `Flex` 充当固定尺寸占位或色块时不再占据空间；请放入一个子元素或改用普通 `div`。
* float-button：`FloatButton`、`FloatButton.Group` 的触发按钮与 `BackTop` 现在跟随表单 / `ConfigProvider` 的 `componentDisabled`：处于禁用上下文时带 `am-float-button-disabled` 类名、不可点击、不可拖拽，链接的 `href` 也不再生效，0.2.0 会忽略该上下文；显式设置 `:disabled="false"` 可保持原行为。
* float-button：菜单模式（`trigger="click"`）的 `FloatButton.Group` 现在与 PC 一致，点击按钮组以外的区域会收起菜单并触发 `update:open` / `openChange`（`false`）；0.2.0 中只有再次点击触发按钮才会收起，受控的 `open` 仍由外部决定是否真正收起。
* float-button：菜单模式下，传给 `FloatButton.Group` 的 `aria-label` 现在作为 `ariaLabel` 属性作用于触发按钮，而不再落在根节点 `div` 上；未设置 `trigger` 的列表模式仍保留在根节点上。
* form：`setFieldsValue` 改为把普通对象深度合并进 `model` 并克隆传入的值（0.2.0 按顶层键整体替换并保留引用），因此 `setFieldsValue({ user: { name } })` 不再丢弃 `user.age`，`model.list` 也不再与传入的数组是同一引用；需要整体替换时请使用 `setFieldValue('user', value)`。
* form：`getFieldsValue(nameList)` 传入父级路径时只返回其下已注册字段的值（0.2.0 返回整个 `model.user` 对象，包含没有 `FormItem` 的键）；路径下没有已注册字段时仍直接读取 `model`，需要完整对象请使用 `getFieldValue('user')` 或 `getFieldsValue(true)`。
* form：名称路径中含 `__proto__`、`constructor` 或 `prototype` 的字段不再被读写：`setFieldValue` / `setFields` 忽略这些路径且不触发事件，`getFieldValue` 返回 `undefined`，`setFieldsValue` 会跳过这些键；字段名恰好是 `constructor` 或 `prototype` 的表单需要改名。
* form：`FormItem` 的 `help` 内容（属性或插槽）现在包在 `.am-form-item-explain` 内新增的 `<div class="am-form-item-explain-help">` 中，不再是它的直接子节点；默认外观不变，只影响使用子选择器的自定义样式和 DOM 快照。
* image：预览图现在继承缩略图的 `crossorigin`、`referrerpolicy`、`srcset`、`sizes`（设置了 `preview.src` 时不带后两者）以及 `fallback`，`Image.PreviewGroup` 的 `fallback` 也作用于预览层；因此缩略图设置了 `crossorigin="anonymous"` 而 `preview.src` 所在域名没有 CORS 头时预览会加载失败（有 `fallback` 时显示容错图，0.2.0 显示失败占位）。
* image：`srcset`、`sizes`、`decoding`、`loading`、`fetchpriority`、`usemap` 成为显式属性并绑定到 `<img>`，0.2.0 中它们作为 attrs 落在根 `<div>` 上而不生效，例如 `loading="lazy"` 现在会真正启用浏览器原生懒加载。
* input：`InputSearch` 的 `enterButton` 为 `true` 时，按钮内的图标跟随 `searchIcon` 属性 / 插槽（0.2.0 固定为 `SearchOutlined`），且按钮内容多了一层 `<span class="am-input-search-button-icon">` / `am-input-search-button-content`，`.am-input-search-button > svg` 这类直接子选择器不再命中。
* input：`Input` / `TextArea` / `InputPassword` / `InputSearch` 的 `spellcheck`、`tabindex`、`minlength`、`pattern`（TextArea 除外）、`autocapitalize`、`autocorrect` 成为显式属性并绑定到原生输入框，0.2.0 中它们作为 attrs 落在根节点上（例如 `tabindex` 会让外层元素可聚焦）；`InputSearch` 上的 `showCount` / `count` / `align` 同样从无效的根节点 attrs 变为生效的属性。
* input：`v-model:value` 的修饰符按 Vue 语义生效：`.lazy` 现在把 `update:value` / `change` 推迟到失焦或回车（`TextArea` 中回车是换行，只在失焦时提交；`input` 事件仍逐次触发），0.2.0 会忽略 `.lazy` 并逐字更新；使用 `.trim` / `.number` 时聚焦期间不再改写正在输入的文本（如末尾空格、`1.`），失焦时再规整。
* message：新增的 `pauseOnHover` 默认为 `true`：触摸(或鼠标悬停)消息时暂停关闭计时，松开后按剩余时间继续，因此被按住的消息会比 `duration` 停留更久，`onClose` 与返回的 Promise 也相应延后；0.2.0 始终在 `duration` 后关闭，可在单次调用、`message.config` 或 `useMessage` 中传 `pauseOnHover: false` 恢复。
* popover：`title`、`content`（属性或插槽）与 `actions` 都为空时不再弹出空气泡（与 PC 一致）：点击触发元素或调用 `show()` 不会触发 `update:open` / `openChange`，受控的 `open` 为 `true` 时也不渲染气泡、不添加 `am-popover-trigger-open` 类名，内容出现后才显示；0.2.0 会渲染一个空气泡并触发事件。
* popover：未设置自身的 `getPopupContainer` 时，`ConfigProvider` 的 `getPopupContainer` 现在会以触发元素作为参数被调用（0.2.0 不带参数），只有根据参数分支的函数会得到不同的容器；自身属性仍然优先。
* progress：自动 `success` 状态：传入 `success.percent` 后仅由它决定是否成功；`percent: 100` 搭配 `success: { percent: 30 }` 在 0.2.0 为成功态(成功色与对勾)，现在为 `normal` 并显示 `100%`，需要成功态时请显式设置 `status="success"`。
* progress：`classes.track` / `styles.track` 现在也会应用到线形和环形的成功段(`.am-progress-track-success`)，0.2.0 中该元素不接收它们。
* radio：`RadioGroup` 同时设置 `vertical` 与 `orientation` 时优先级反转：0.2.0 以 `vertical` 为准，现在以 `orientation` 为准(如 `:vertical="false" orientation="vertical"` 由水平变为垂直)；只用其中一个时不变。
* rate：传给 `Rate` 的 `tabindex` 属性现在生效(0.2.0 始终渲染 `0`，覆盖传入值)；禁用时仍为 `-1`。
* segmented：`Segmented` 的 `iconRender` / `labelRender` 插槽没有渲染内容且选项自身也没有 `icon` / `label` 时，不再渲染空的 `.am-segmented-item-icon` / `.am-segmented-item-label` 节点（0.2.0 只要传了插槽就会渲染空节点）；回退到 `option.icon` / `option.label` 的行为不变。
* space：`Space` 与 `Space.Compact`：`orientation` 与 `vertical` 同时设置且冲突时，现在以 `orientation` 为准（0.2.0 以 `vertical` 为准）；优先级为 `orientation` > `vertical` > `direction`，只保留其中一个属性即可。
* space：`Space.Compact` 没有有效子节点时不再渲染任何内容（0.2.0 渲染一个空的 `<div class="am-space-compact">`），此时透传的 `class` / attrs 不存在，`nativeElement` 为 `null`。
* statistic：`Statistic.Timer` 倒计时在挂载时（或 `value` 变化后、被 `KeepAlive` 停用期间到期后重新激活时）目标时间已过，现在会触发一次 `change(0)` 和 `finish`（与 antdv-next 一致）；0.2.0 只显示 0、不触发事件，在 `finish` 中刷新数据或跳转的逻辑会在挂载时执行，必要时请自行判断是否已过期。
* statistic：`Statistic` 对极大 / 极小的数字 `value`（`String()` 会输出科学计数法，如 `1e21`、`1e-7`）现在按普通数字格式化（分组、`precision` 生效），0.2.0 会原样显示 `1e-7` 这样的字符串。
* steps：`Steps` 可点击的步骤现在带有 `role="button"` 和 `tabindex="0"`，可用回车 / 空格切换；根节点新增 `am-steps-filled`（或 `am-steps-outlined`）类名。
* steps：`Steps` 图标与圆点的状态配色改由 `.am-steps-item` 上的 `--am-steps-item-icon-color` / `--am-steps-item-icon-bg` / `--am-steps-item-icon-border-color` / `--am-steps-item-dot-color` 变量决定，默认外观不变，但原有的 `.am-steps-item-process|finish|error > .am-steps-item-icon` 与 `.am-steps-item-finish|process|error .am-steps-item-dot` 配色规则已移除：只写 `.am-steps-item-icon { background / color }` 或 `.am-steps-item-dot { background }` 的覆盖样式现在也会作用于进行中 / 已完成 / 错误状态，建议改为覆盖上述变量。
* tabs：受控模式（`activeKey` / `v-model:activeKey`）下，当前激活的页签从 `items` 中移除时，`Tabs` 会触发 `update:activeKey` 切到同位置最近的可用页签（不触发 `change`）；0.2.0 不触发任何事件，也没有页签处于激活状态。
* tag：带 `href` 的 `Tag` 点击关闭图标时会调用 `preventDefault()`，关闭不再同时跳转链接（0.2.0 会关闭并跳转）；在 `close` 中调用 `preventDefault()` 阻止关闭时链接行为不变。
* tag：`CheckableTag` 按住空格 / 回车（`event.repeat`）只切换一次，不再反复切换；`keydown` 成为声明的事件，并在内置切换之前触发，监听中调用 `event.preventDefault()` 会阻止切换。
* tour：`prevButtonProps` / `nextButtonProps` 中除 `children`、`onClick`、`class`、`style` 以外的字段（如 `type`、`size`、`disabled`、`loading`、`danger`）现在会透传给按钮，并可覆盖内置的 `size` / `type` / `ghost`；0.2.0 会忽略这些字段（它们不在 0.2.0 的类型内，只影响无类型或 JS 调用）。
* typography：`copy` 事件与「已复制」状态只在剪切板写入成功后出现；0.2.0 在写入失败时（非安全上下文、无剪切板的 WebView、未 mock 剪切板的 jsdom 测试）也会触发，相关测试需 mock `navigator.clipboard` 或 `document.execCommand`。`copyable.text()` 抛错 / reject 时被静默处理，异步取值期间按钮显示加载状态并忽略重复点击。
* watermark：`content` 为 `[]` 或只含空字符串（且没有 `image`）时不再创建空白水印层；水印层被加上 `hidden` 属性也视为篡改，会触发 `remove` 并重绘。

**💄 视觉变化 Visual Changes**

* button：`Button` 只设置 `variant="solid"`（未设置 `type`、`color`、`danger`）时现在是主色实心按钮（`am-button-color-primary`），与 PC 一致；0.2.0 为中性色实心（`am-button-color-default`），加上 `color="default"` 可恢复原样。
* checkbox：`indeterminate` 改为纯样式控制：同时设置 `checked` 时也显示半选样式，`icon` 插槽上下文的 `indeterminate` 与 `aria-checked="mixed"` 同步为 `true`；0.2.0 中选中时显示对勾。
* divider：`titlePlacement="left"` / `"right"` 在 RTL 下保持物理方向（`left` 仍在左侧），0.2.0 中固定映射为 `start` / `end`，在 RTL 下会翻转；LTR 无变化。
* input：`Input` / `TextArea` 的值（通过代码设置）超过 `maxlength` 时，根节点新增 `am-input-out-of-range` / `am-textarea-out-of-range` 类名，字数统计显示为错误色。
* picker：设置 `loading` 时，内置触发器的后缀由箭头变为加载图标（并带有 `am-picker-trigger-loading` 类名与 `aria-busy`）；0.2.0 中 `loading` 只影响弹层内的滚轮。自定义的 `suffix` / `suffixIcon`（属性或插槽）仍然优先。
* progress：`type="circle" | "dashboard"` 现在支持 `steps`(0.2.0 中被忽略，渲染普通圆环)：圆环改为 N 段 `.am-progress-circle-step`，取代连续的轨道 / 进度 / 成功圆弧和渐变，根节点增加 `am-progress-circle-steps` 类。
* select：设置 `loading` 时，内置触发器的后缀由箭头变为加载图标（并带有 `am-picker-trigger-loading` 类名与 `aria-busy`）；0.2.0 中 `loading` 只影响弹层内的选项列表。自定义的 `suffix` / `suffixIcon`（属性或插槽）仍然优先。
* skeleton：`Skeleton.Avatar` 未设置 `size` 时现在跟随 `ConfigProvider` 的 `componentSize`（`small` / `large` 下带 `am-skeleton-avatar-sm` / `am-skeleton-avatar-lg`），0.2.0 中始终为默认尺寸；数字或显式的 `size` 以及 `<am-skeleton avatar>` 中的头像不受影响。
* space：`Space.Addon` 现在跟随所在 `Form.Item` 的校验状态：`error` / `warning` 时边框、文字与 `filled` 背景会变色（新增类名 `am-space-addon-status-*`），0.2.0 中不受表单状态影响；可通过显式的 `status` 属性覆盖。
* watermark：水印尺寸改用完整字体（含 `fontStyle`、`fontWeight`）测量，`font.fontWeight: 'bold'` 等非默认字重的水印单元会略宽；`font.fontStyle: 'none'` 规整为 `normal`，此类水印现在按配置的字号 / 字体绘制（0.2.0 因 canvas 字体无效而退回 10px sans-serif）；默认字体的渲染不变。

**🤖 类型变更 TypeScript**

* calendar：`CalendarCellRenderInfo` 现在是 `cellRender` 的第二个参数的类型（`originNode`、`today`、`type`、`range`、`day`、`date`），不再是 `{ date, day }`；`cellRender` 属性的类型为 `CalendarCellRender \| VNodeChild`，插槽参数类型改为 `CalendarCellRenderContext`。按旧类型标注的渲染函数（`(info: CalendarCellRenderInfo) => ...`）需要改写。
* config-provider：`ConfigContext` 新增必填字段 `getTargetContainer`、`variant`、`virtual`、`renderEmpty`、`csp`，手动构造该上下文对象（而不是使用 `<am-config-provider>` / `useConfig()`）的代码需要补全这些字段；`getPopupContainer` 的类型变为 `(triggerNode?: HTMLElement) => HTMLElement`，`componentSize` 与 `useSize()` 的入参额外接受 `'medium'`。
* date-picker：`RangePickerProps` 不再继承 `DatePickerBaseProps`，改为继承新的 `DatePickerSharedProps` 并声明范围版的 `disabledDate` / `disabledTime(date, range, info)` / `defaultPickerValue: [start, end]`；运行时不变，已有回调仍可通过类型检查，只有把 `RangePickerProps` 对象赋给 `DatePickerBaseProps` 的代码无法再编译。
* float-button：`FloatButton` 实例的 `nativeElement` 类型由 `HTMLElement | undefined` 改为 `HTMLButtonElement | HTMLAnchorElement | null`（挂载前 / 卸载后的运行时值也由 `undefined` 变为 `null`），赋值给不含 `null` 的类型或使用 `=== undefined` 判断的代码需要调整。
* form：类型放宽：`FormRule` 变为 `FormRuleObject | FormRuleRender`，`FormRuleObject.message` 变为 `string | Component | (() => VueNode)`，`FormRequiredMark` 增加函数形式，`FormItemProps.hasFeedback` 变为 `boolean | { icons }`，`FormValidateMessages` 成为独立接口（模板可为函数），不再是语言包 `ValidateMessages` 的别名；读取 `FormRule[]` 成员（如 `rules[0].required`）或把 `FormValidateMessages` 赋给 `ValidateMessages` 的代码需要先收窄类型。
* input：`Input` / `TextArea` / `InputSearch` / `InputPassword` 的 `update:value` 类型由 `(value: string)` 改为 `(value: string | number)`（与 PC 一致，仅 `.number` 修饰符下运行时才会是 `number`），显式标注为 `(v: string) => void` 的处理函数需放宽类型；`InputOTP` 仍为 `string`。另外 `InputSearchSemanticClassNames.button` / `InputSearchSemanticStyles.button` 放宽为同时接受 `{ root, icon, content }`。
* modal：`ModalStaticFunctions` 不再继承 `ModalHookApi`，`ModalHookApi` 的方法改为返回 `ModalFuncReturnWithPromise`，因此 `const api: ModalHookApi = Modal` 不再通过类型检查；`closable` 的类型变为 `boolean | ModalClosableConfig`，`mask` 变为 `boolean | ModalMaskConfig`。
* picker：选择类字段共用的类型放宽为联合类型：`PickerFieldSemanticClassNames.popup` 为 `string | { root, header, title, footer }`，`PickerFieldSemanticStyles.popup` 为 `CSSProperties | { ... }`，`PickerFieldProps.allowClear` 为 `boolean | PickerAllowClearConfig`（Select、Cascader 同样受影响）；传值不受影响，把这些字段当作 `string` / `CSSProperties` / `boolean` 读取的代码需要先做类型收窄。
* select：`SelectOptionRenderInfo` 新增必填字段 `info: { index }`（与 PC 对齐），手动构造该类型对象的代码需要补上此字段；`optionRender` / `option` 的运行时参数只是多了 `info`。
* switch：`SwitchEmits` 的 `change` / `click` 类型由 `[checked: any, event: MouseEvent | KeyboardEvent]` 收窄为 `[checked: boolean, event: MouseEvent]`，把第一个参数标注为 `string` / `number` 的处理函数将无法通过类型检查。
* tabs：`TabsEmits` 的 `tabClick` 事件参数类型由 `MouseEvent` 改为 `MouseEvent | KeyboardEvent`（回车触发时本来就是键盘事件），把 `event` 标注为 `MouseEvent` 的处理函数需要放宽类型。
* tree：`TreeScrollToConfig` 的 `key` 改为可选（新增 `index` 形式），把 `config.key` 当作必有值读取的代码需要处理 `undefined`。
* watermark：`WatermarkFont.color` 的类型放宽为 `string | CanvasGradient | CanvasPattern`，`WatermarkProps.content` 放宽为 `WatermarkContent | WatermarkContent[]`；把这两个字段当作 `string` / `string[]` 读取的 TS 代码需要收窄类型。

**🗑 废弃 Deprecations**

* badge：`Badge` 的 `size="default"` 标记为废弃（仍然可用）：`size="default"` -> `size="middle"` / `size="medium"`。
* calendar：`classes.day` / `styles.day` 已废弃，请使用 `classes.item` / `styles.item`（旧名称仍然生效）。
* card：`Card` 的以下用法标记为废弃（仍然可用，行为不变）：`bordered` -> `variant`（`bordered=false` 即 `variant="borderless"`），`size="default"` -> `size="middle"`。
* carousel：`allowTouchMove` 已废弃，请使用 `swipe`（旧属性仍然生效，任一为 `false` 即关闭手势）。
* cascader：以下旧名称保留为别名，建议迁移：插槽 `option` -> `optionRender`，属性 / 插槽 `suffixIcon` -> `suffix`，`CascaderView` 的 `classes.option` / `styles.option` -> `classes.listItem` / `styles.listItem`。
* date-picker：`DatePicker` / `RangePicker` 的 `suffixIcon` 属性与插槽已废弃，保留为别名：`suffixIcon` -> `suffix`（同时传入时 `suffix` 优先）。
* divider：`type` 已标记为废弃，请使用 `orientation`（旧属性仍然生效，优先级最低）。
* image-preview：`maxZoom` -> `maxScale`、`minZoom` -> `minScale`（含 `ImagePreview.show()` 的同名选项）；旧名仍可用，同时设置时新名优先，默认值仍为 `3` / `1/3`。
* input：`InputOTP` 的 `classes.cell` / `styles.cell` 已废弃，请使用 `classes.input` / `styles.input`（旧名仍可用）；`inputMode`、`autoFocus`、`autoComplete` 成为与 PC 一致的主属性名，原生写法 `inputmode`、`autofocus`、`autocomplete` 保留为别名（未废弃）。
* picker：属性 / 插槽 `suffixIcon` 保留为别名，建议迁移：`suffixIcon` -> `suffix`（同时存在时 `suffix` 优先）。
* segmented：`Segmented` 选项的 `className` 已废弃，请使用与 PC 一致的 `class`（`className` -> `class`），旧名称仍然可用。
* select：以下旧名称保留为别名，建议迁移：插槽 `option` -> `optionRender`，属性 / 插槽 `suffixIcon` -> `suffix`（同时存在时新名称优先）。
* space：`Space` 与 `Space.Compact` 的 `direction` 标记为废弃，仍然可用但优先级最低：`direction` -> `orientation`。
* tag：`Tag` 的 `closable` 配置项：`ariaLabel` -> `'aria-label'`（PC 写法，旧名仍可用，同时提供时以 `'aria-label'` 为准）。
* time-picker：`TimePicker` 的 `suffixIcon` 属性与插槽已废弃，保留为别名：`suffixIcon` -> `suffix`（同时传入时 `suffix` 优先）。

**✨ 新功能 Features**

* _util：新增并导出 `useOrientation()` 组合式函数（优先级 `orientation` > `vertical` > 旧属性），Flex、Space 等组件的方向都由它统一解析。
* affix：`Affix` 未设置 `target` 时会使用 ConfigProvider 的 `getTargetContainer` 作为滚动容器，未配置时仍为 `window`。
* alert：`Alert` 的 `closable` 配置对象新增 `onClose` / `afterClose` 回调（设置后不再触发同名的 `close` / `afterClose` 事件），并把所有 `aria-*` / `data-*` 透传到关闭按钮；实例新增 `nativeElement`。
* app：`App` 的 `message` 配置现在完整传给内部的 message 实例，新增的 `pauseOnHover`、`classes`、`styles` 可以直接在 `<am-app :message>` 上设置（0.2.0 只转发 `top`、`duration`、`maxCount`、`getContainer`）。
* avatar：`AvatarGroup` 新增 `max.popover`（气泡配置，默认 `trigger: 'click'`、`placement: 'top'`，`content` 可替换默认的头像列表）以及 `classes` / `styles`（`root`），`Avatar` 与 `AvatarGroup` 实例新增 `nativeElement`。
* badge：`Badge` 的 `size` 新增与 PC 一致的 `'medium'`（等价于 `'middle'`），`Badge` 与 `Badge.Ribbon` 实例新增 `nativeElement`（类型 `BadgeRef` / `BadgeRibbonRef`）。
* button：`Button` 新增 `autoFocus` 属性（挂载后自动聚焦）与 `loadingIcon` 插槽（优先于 `loading.icon`），并导出 `ButtonSemanticName` 类型。
* calendar：新增 `locale` 属性（单个日历的文案，与 ConfigProvider 语言包合并）、`select` 事件的第二个参数 `selectInfo`（`{ source: 'date', date }`，`date` 为被点击的日期）、`cellRender` 的 `info.originNode`（返回它即可保留默认内容）、语义化结构 `content` / `item` / `itemContent`、`nativeElement`，`virtual` 未设置时跟随 ConfigProvider 的 `virtual`。
* card：`Card` 与 `Card.Meta` 实例新增 `nativeElement`（类型 `CardRef` / `CardMetaRef`）。
* carousel：新增 `swipe`、`rtl` 属性（`rtl` 默认跟随 ConfigProvider 的 `direction`），`swipe`、`edge` 事件（参数为手指滑动方向 `'left' \| 'right' \| 'up' \| 'down'`）以及 `nativeElement`。
* cascader：新增 `showSearch`（支持 `filter`、`render`、`sort`、`limit`、`searchValue`、`onSearch`、`placeholder`、`autoFocus`）与 `search` 事件、`loading`、`prefix`、`suffix`、对象形式的 `allowClear` 与 `classes.popup` / `styles.popup`（`root`、`header`、`title`、`search`、`tabs`、`tab`、`list`、`listItem`）以及 `classes.prefix` / `placeholder` / `clear`，`optionRender`、`prefix`、`suffix` 插槽，`focus()` / `blur()` / `nativeElement` 方法；`CascaderView` 新增 `disabled`、`classes.search` / `listItem` 与 `focusSearch()` / `clearSearch()`；`virtual` 与空状态未设置时跟随 ConfigProvider 的 `virtual` / `renderEmpty('Cascader')`。
* checkbox：`Checkbox.Group` 的 `options` 项支持 `onChange`（该选项被切换时调用，与 PC 一致）。
* collapse：新增 `labelRender` / `contentRender` 属性（同名插槽优先），以及 `Collapse.Panel` 与 `items[]` 的 `destroyOnHidden`（优先于 `Collapse` 的同名属性）。
* color-picker：新增与 PC 同名的类型导出 `ColorValueType`（`ColorPickerValueType` 的别名，不含渐变数组）。
* config-provider：新增 `variant`、`virtual`、`renderEmpty`（属性与插槽）、`getTargetContainer`、`csp` 属性，`componentSize` 接受 `medium`（等同 `middle`），新增 `ConfigProvider.useConfig` 与 `useVirtual()`，`ConfigProvider.config` 支持 `holderRender` 与 `appContext`（作用于 `message`、`Modal.confirm`、`Toast` 等静态方法）。
* date-picker：`DatePicker` / `RangePicker` 新增 `presets`、`renderExtraFooter`（属性与插槽）、`hideDisabledOptions`、`showTime.defaultOpenValue`、`prefix` / `suffix`（属性与插槽）、`allowClear` 的对象形式、`classes.popup` / `styles.popup` 的对象形式（`root`、`header`、`title`、`footer`、`presets`、`content`、`item`）、`ok` 事件（先于 `confirm` 触发）、`DatePicker` 的 `calendarChange` 事件以及 `focus()` / `blur()` / `nativeElement`；`RangePicker` 的 `disabledDate` / `disabledTime` 可拿到 `range` 与 `info.from`，`defaultPickerValue` 支持 `[start, end]`；`virtual` 未设置时跟随 `ConfigProvider` 的 `virtual`。
* descriptions：新增 `Descriptions.Item` 子组件（`<am-descriptions-item>`，导出 `DescriptionsItem`），未设置 `items` 时可在默认插槽中用模板声明列表项；同时暴露 `nativeElement`。
* drawer：`mask` 支持对象形式 `{ enabled, blur, closable }`：`blur` 模糊遮罩后的页面，`mask.closable` 优先于 `maskClosable`；新增类型 `DrawerMaskConfig`。
* dropdown：`Dropdown` 新增 `disabled` 属性，`DropdownItem` 新增 `openChange` 事件（面板开始展开 / 收起时触发）以及 `confirmText` / `resetText` 插槽。
* empty：`Empty` 实例新增 `nativeElement`（根节点），并导出 `EmptyRef` 类型。
* flex：`gap` 支持 PC 写法 `medium`，等同于 `middle`（输出的类名仍为 `am-flex-gap-middle`）。
* float-button：`FloatButton` / `FloatButton.Group` / `BackTop` 新增 `disabled`；`BackTop` 新增 `showProgress`（滚动进度环，配套 `--am-float-button-progress-*` 变量）、`htmlType`，`target` 可返回 `document`；`FloatButton.Group` 新增 `ariaLabel`、语义化键 `item` / `itemIcon` / `itemContent` / `triggerIcon` / `triggerContent`，`Group` 与 `BackTop` 实例新增 `nativeElement`，并导出 `FloatButtonRef` / `FloatButtonGroupRef` / `BackTopRef` 类型。
* form：新增 `Form.useForm` / `Form.useFormInstance`（也可具名导入 `useForm`、`useFormInstance`）、`fieldsChange` 事件、Form 的 `feedbackIcons`、`tooltip`、`preserve`、`clearOnDestroy`、`validateOnRuleChange`，`FormItem` 的 `tooltip`（属性与插槽）、`preserve`、`hasFeedback.icons`，函数形式的规则、`message`、`requiredMark` 与 `validateMessages` 模板，`validateFields` 的 `recursive` 选项，`getFieldsValue` 的过滤参数，以及 `helpItem` 语义化类名 / 样式。
* image：新增 `afterOpenChange` 事件、`classes.popup` / `styles.popup`（预览层语义节点），`Image.PreviewGroup` 新增 `preview.countRender` 与 `countRender` 插槽、`classes` / `styles` 及 `afterOpenChange` 事件，并支持原生属性 `srcset` / `sizes` / `decoding` / `loading` / `fetchpriority` / `usemap`。
* image-preview：新增 `fallback` 属性（图片加载失败时替换一次，`ImagePreview.show()` 同样支持），`images` 的对象项支持 `crossorigin` / `referrerpolicy` / `srcset` / `sizes`。
* input：新增 `count` 配置（`max` / `strategy` / `show` / `exceedFormatter`）、`v-model:value` 的 `.trim` / `.number` / `.lazy` 修饰符（`valueModifiers`）、`changeOnComposing`、`setSelectionRange()` 方法，`InputSearch` 支持 `showCount` / `count` / `align` 与语义节点 `prefix` / `suffix` / `clear` / `count` / `button.{root,icon,content}`，`InputSearch` / `InputPassword` 新增 `keydown` / `keyup` / `compositionstart` / `compositionend` 事件，`TextArea` 新增 `resizableTextArea` 且 `resize` 事件带 `width`，并导出 `InputSearchInstance`、`InputCountConfig` 类型。
* input-number：新增 `allowClear`（清空后的值为 `null`，配套 `clear` 事件、`clearIcon` 插槽、`classes.clear` / `styles.clear` 与 `--am-input-number-clear-size`）、`decimalSeparator`，`focus()` 支持 `cursor` 选项。
* list：数据模式下 `virtual` 未设置时跟随 ConfigProvider 新增的 `virtual`（自身属性 > ConfigProvider > `false`）；空状态在未设置 `locale.emptyText` 与 `emptyText` 插槽时使用 ConfigProvider 的 `renderEmpty('List')`，再回退到语言包文案。
* listy：`virtual` 未设置时跟随 ConfigProvider 新增的 `virtual`（自身属性 > ConfigProvider > `true`），默认行为不变。
* masonry：`Masonry` 改为泛型组件：`items[].data` 的类型 `T` 会推导到 `itemRender` 属性 / 插槽与 `layoutChange` 事件，`MasonryProps` / `MasonryEmits` / `MasonrySlots` 增加泛型参数（默认 `any`），并新增 `MasonryInstance` / `MasonryConstructor` / `MasonryPublicInstance` 类型。
* message：新增 `pauseOnHover`、语义化的 `classes` / `styles`(`list`、`root`、`wrapper`、`icon`、`title`，支持对象或函数，可用于单次调用和全局配置)，`useMessage` 支持传入 ref / computed 配置，并新增具名导出 `useMessage`。
* modal：新增 `loading`(显示加载占位并隐藏页脚)、对象形式的 `closable`(`{ closeIcon, disabled, onClose, afterClose }`)与 `mask`(`{ enabled, blur, closable }`，`mask.closable` 优先于 `maskClosable`)、函数式对话框的 `scrollLock` 选项、`await modal.confirm(...)`，以及具名导出 `useModal`。
* notification：新增语义化部位 `classes.list` / `classes.wrapper`(及对应的 `styles`)、`notification.config` 的默认 `props`、`closable` 对象中的 `aria-*` 属性会透传到关闭按钮，`useNotification` 支持传入 ref / computed 配置。
* pagination：新增 `align`(`start` / `center` / `end`)、`jumpPrevIcon` / `jumpNextIcon` 属性与同名插槽，`simple` 接受 PC 的对象形式 `{ readOnly }`，`showTotal` 与 `itemRender` 的返回值可为任意 `VueNode`。
* picker：新增 `prefix`、`suffix`（属性与插槽，`suffix` 接收 `{ open, loading }`）、对象形式的 `allowClear`（`clearIcon`、`disabled`、`label`）与 `classes.popup` / `styles.popup`（`root`、`header`、`title`），`classes.prefix` / `placeholder` / `clear`，以及 `focus()` / `blur()` / `nativeElement` 方法；`virtual` 未设置时跟随 ConfigProvider 的 `virtual`。
* picker-view：`virtual` 未设置时跟随 ConfigProvider 新增的 `virtual`（自身属性 > ConfigProvider > `true`），默认行为不变。
* popover：新增 `afterOpenChange` 事件（显示 / 隐藏动画结束后触发）、与 PC 同名的 `forceAlign` 方法（`updatePosition` 保留为其别名）以及 `nativeElement`、`popupElement` 实例属性。
* radio：`RadioGroup` 的 `options` 项新增 `onChange`，在该选项被选中时、组的 `change` 事件之前调用。
* rate：新增 `autoFocus`、`tabIndex`，`size` 接受 PC 的 `medium`(等同 `middle`)，`character` 属性与插槽的参数新增 `count`、`allowHalf`、`disabled`。
* result：`Result` 新增静态属性 `Result.PRESENTED_IMAGE_403` / `PRESENTED_IMAGE_404` / `PRESENTED_IMAGE_500`（内置插图，可作为组件或渲染属性使用，如 `<am-empty :image="Result.PRESENTED_IMAGE_404" />`）、实例的 `nativeElement`，以及 `ResultStatusType` / `ResultRef` 类型。
* segmented：`Segmented` 新增 `iconRender` / `labelRender` 属性（同名插槽优先，无返回内容时回退到 `option.icon` / `option.label`），选项新增 `class` 字段。
* select：新增 `optionFilterProp`、`filterSort`、`searchValue`（`v-model:searchValue`，`showSearch` 对象中也可设置这三项）、`popupRender`、`menuItemSelectedIcon`、`prefix`、`suffix`、`fieldNames.groupLabel`、对象形式的 `allowClear` 与 `classes.popup` / `styles.popup`（`root`、`header`、`title`、`list`、`listItem`）以及 `classes.prefix` / `placeholder` / `clear`，`popupScroll` 事件，`optionRender`、`maxTagPlaceholder`、`menuItemSelectedIcon`、`popupRender`、`prefix`、`suffix` 插槽，`focus()` / `blur()` / `scrollTo()` / `nativeElement` 方法；`virtual` 与空状态未设置时跟随 ConfigProvider 的 `virtual` / `renderEmpty('Select')`。
* skeleton：新增 `Skeleton.Node`（`<am-skeleton-node>`，导出 `SkeletonNode`）自定义占位块，支持 `active`、`rootClass`、`classes`、`styles` 与默认插槽；`Skeleton` 实例新增 `nativeElement`，并导出 `SkeletonRef` / `SkeletonNodeProps` 类型。
* slider：`Slider` 新增 `range` 对象写法 `{ draggableTrack }`（拖动选中轨道整体移动两个滑块）、`startPoint`（单滑块轨道起点），以及 `ariaLabelledByForHandle`、`ariaDescribedByForHandle`、`ariaValueTextFormatterForHandle`、`ariaRequired` 无障碍属性。
* space：`Space.Addon` 新增 `status` 属性与 `underlined` 形态，`Space` 的 `size` 支持 PC 写法 `medium`（等同 `middle`），`Space.Compact` 通过 ref 暴露 `nativeElement`。
* spin：`Spin` 的 `percent` 支持 `'auto'`（加载期间模拟一个不会到 100 的预估进度），并暴露 `nativeElement`。
* steps：`Steps` 新增 `variant`（`filled` / `outlined`）、`percent`（当前步骤进度环）、`maxCount`（超出折叠为省略步骤）、`ellipsis`、`iconRender` 属性（插槽上下文新增 `oriNode` / `info`）、`items[].onClick` / `classes` / `styles`，`size` 接受 `'medium'`，`items` 中的假值会被忽略。
* switch：`Switch` 的 `size` 新增接受 `'medium'`（PC 命名），等同于 `'middle'`。
* tabs：`Tabs` 新增 `indicator`（指示条 `size` / `align`）、`scrollPosition`（激活页签的滚动位置）、`tabBarExtraContent`（等同 `leftExtra` / `rightExtra` 插槽，插槽优先），并暴露 `nativeElement`；RTL 下激活页签的自动居中已修正。
* tag：`Tag` 的 `closable` 配置支持任意 `aria-*` / `data-*` 属性并透传到关闭按钮，关闭按钮支持回车 / 空格键关闭；`CheckableTag` 新增 `keydown` 事件。
* time-picker：新增 `TimePicker.RangePicker`（`<am-time-range-picker>`，具名导出 `TimeRangePicker`）；`TimePicker` 新增 `hideDisabledOptions`、`renderExtraFooter`（属性与插槽）、`prefix` / `suffix`（属性与插槽）、`allowClear` 的对象形式、`classes.popup` / `styles.popup` 的对象形式、`ok`（先于 `confirm` 触发）与 `calendarChange`（与 `select` 同时触发）事件以及 `focus()` / `blur()` / `nativeElement`；`virtual` 未设置时跟随 `ConfigProvider` 的 `virtual`。
* timeline：`Timeline` 的 `items[]` 新增节点级 `classes` / `styles`（`root`、`title`、`rail`、`icon`、`content`），在组件级 `classes` / `styles` 之后合并；`dotRender` / `labelRender` / `contentRender` 的返回类型放宽为 `VueNode`。
* tour：`prevButtonProps` / `nextButtonProps` 的类型扩展为全部 `Button` 属性（`TourButtonProps` 继承 `ButtonProps`），`closable` 对象中的 `aria-*`、`data-*` 与 `role` 会透传到关闭按钮（`aria-label` 默认取语言包文案）。
* tree：新增 `useTree()` / `Tree.useTree()`（`getPath(key)` 返回从根到节点的实体，类型 `TreeDataEntity`、`TreeInstance`、`TreeUseTreeConfig`），`scrollTo` 支持 `{ index }` 形式并忽略 `null` / `undefined`，`virtual` 未设置时跟随 `ConfigProvider` 的 `virtual`。
* typography：新增 `Typography.Link`（`TypographyLink`，支持 `href` / `target` / `rel`，`target="_blank"` 时默认 `rel="noopener noreferrer"`）、`ellipsis` 事件与 `ellipsis.onEllipsis` / `ellipsis.onExpand` / `copyable.onCopy` 回调，`copyIcon` 插槽参数新增 `loading`，以及主题变量 `--am-typography-link-color`。
* upload：新增 `openFileDialogOnClick`、对象形式的 `accept`（`{ format, filter }`，可在 JS 侧过滤所选文件）、`locale`、`showUploadList.removeIcon` / `extra` 及同名插槽，`showUploadList.showRemoveIcon` / `showPreviewIcon` 支持按文件返回的函数，并暴露 `nativeElement`。
* virtual-list：`virtual` 未设置时跟随 ConfigProvider 新增的 `virtual`（自身属性 > ConfigProvider > `true`），默认行为不变。
* watermark：`content` 支持 `WatermarkText` 对象（`{ text, font }`）为每一行单独设置字体，`font.color` 支持 `CanvasGradient` / `CanvasPattern`，并暴露 `nativeElement`、导出 `WatermarkRef` 类型。

**🐞 问题修复 Fixes**

* form：异步校验期间字段被修改时，按本轮校验时的字段快照判断，过期的校验结果不再让无效数据提交成功；并行校验的警告可以与阻断错误同时存在([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* date-picker：单值与范围日期选择器在没有有效日期时禁用确认按钮，不再能确认被禁用的日期([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* cascader：异步加载失败时保留当前路径并允许重试([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* upload：失败重试复用预处理转换后的文件，不再发送原文件；卸载、取消及受控列表移除时清理进行中的异步任务，并为预处理中的文件预留名额([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* infinite-scroll：祖先元素隐藏期间暂停，恢复显示后重新判断加载阈值([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* modal / drawer：标题关联到对话框，并新增 `aria-label` / `aria-labelledby` 属性（Popup 另有 `aria-describedby`）；模态弹层打开时接管并约束焦点，关闭后恢复；键盘事件只由最上层弹层处理，一次 ESC 不再同时关闭两层；确认框宿主卸载时结算等待中的结果，`KeepAlive` 页面重新激活时恢复滚动锁定([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* tabs：非受控 `Tabs` 在异步页签到达或当前页签失效时自动选中可用的页签([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* pull-to-refresh：下拉被系统取消时回弹；长按计时器随组件卸载清理([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* theme：嵌套主题与传送弹层支持隔离，内层切回 375 设计宽度时重置尺寸换算([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
* ssr：`Portal` 在服务端渲染期间跳过浏览器侧的容器回调，指南补充了可运行的 Vite SSR 配置([#7](https://github.com/antdv-next/antdv-next-mobile/pull/7))。
