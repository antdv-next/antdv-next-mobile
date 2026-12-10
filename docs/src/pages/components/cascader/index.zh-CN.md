---
title: Cascader
subtitle: 级联选择
description: 在底部弹层中逐级选择具有层级关系的数据。
group:
  title: 数据录入
  order: 4
---

## 何时使用 {#when-to-use}

- 需要从一组相关联的数据集合中选择，例如省市区、公司层级、商品分类等。
- 层级固定且每级选项不多（两三列）时，也可以使用 [Picker](/components/picker) 的级联列。

API 与 Antdv Next 的 `Cascader` 对齐：`options`、`fieldNames`、`value`（值路径数组）、`changeOnSelect`、`loadData`、`displayRender`。移动端在底部弹层中以「页签 + 选项列表」逐级选择，选中叶子节点后自动提交并关闭。

## 代码演示 {#examples}

<demo src="./demo/basic.vue">基础用法</demo>
<demo src="./demo/change-on-select.vue">选择即改变</demo>
<demo src="./demo/lazy.vue">动态加载选项</demo>
<demo src="./demo/search.vue">搜索</demo>
<demo src="./demo/virtual.vue">大数据量 / 虚拟滚动</demo>
<demo src="./demo/custom.vue">自定义显示与字段名</demo>
<demo src="./demo/custom-trigger.vue" full>自定义触发器与表单</demo>
<demo src="./demo/view.vue" full>内嵌视图 CascaderView</demo>

## API

### Cascader 属性 {#props}

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| options | 可选项数据源 | `CascaderOption[]` | - |
| fieldNames | 自定义字段名 | `{ label?: string, value?: string, children?: string }` | `{ label: 'label', value: 'value', children: 'children' }` |
| value (v-model) | 已提交的值路径 | `(string \| number)[]` | - |
| defaultValue | 默认值（非受控） | `(string \| number)[]` | - |
| changeOnSelect | 允许只选中父级选项。开启后弹层显示「确定」按钮，需要手动确认 | `boolean` | `false` |
| loadData | 动态加载选项：选中 `isLeaf: false` 的选项时调用，为目标选项设置 `children`（可返回 Promise） | `(selectedOptions: CascaderOption[]) => void \| Promise<void>` | - |
| displayRender | 自定义触发器的显示内容，同名插槽优先 | `(labels: string[], selectedOptions: CascaderOption[]) => VNodeChild` | `labels => labels.join(' / ')` |
| optionRender | 自定义选项内容，同名插槽优先 | `(info: { option, level, selected }) => VueNode` | - |
| notFoundContent | 某一级没有选项时显示的内容，同名插槽优先；未设置时使用 `ConfigProvider` 的 `renderEmpty('Cascader')` | `VueNode` | `'暂无数据'` |
| showSearch | 在弹层顶部显示搜索框，列出匹配的路径。只搜索已加载的选项，不建议与 `loadData` 同时使用 | `boolean \| `[CascaderSearchConfig](#showsearch) | `false` |
| loading | 选项加载中：触发器后缀与弹层内显示加载图标，此时不可选择 | `boolean` | `false` |
| virtual | 虚拟滚动：每一级的选项列表通过 [VirtualList](/components/virtual-list) 渲染，只挂载可视区域附近的选项；`false` 时渲染全部选项。未设置时跟随 `ConfigProvider` 的 `virtual` | `boolean` | `true` |
| listHeight | 选项列表的高度 | `number \| string` | 视图高度（`--am-cascader-view-height`，`360px`）减去页签 |
| listItemHeight | 选项高度（px）：作为选项的最小高度与未测量前的预估高度。没有自定义渲染时按固定高度渲染 | `number` | `48` |
| open (v-model) | 弹层是否展开 | `boolean` | - |
| defaultOpen | 默认是否展开 | `boolean` | `false` |
| placeholder | 占位文字 | `string` | `'请选择'` |
| title | 弹层标题，同名插槽优先 | `VueNode` | - |
| okText | 确认按钮文字（`changeOnSelect` 时显示） | `string` | `'确定'` |
| cancelText | 取消按钮文字 | `string` | `'取消'` |
| disabled | 是否禁用 | `boolean` | `false` |
| allowClear | 有值时显示清除图标，对象形式可自定义图标 | `boolean \| { clearIcon?: VueNode, disabled?: boolean, label?: string }` | `false` |
| status | 校验状态 | `'error' \| 'warning'` | - |
| variant | 形态变体，表单内默认为 `borderless` | `'outlined' \| 'filled' \| 'borderless' \| 'underlined'` | `'outlined'` |
| size | 触发器尺寸 | `'small' \| 'middle' \| 'large'` | `'middle'` |
| trigger | 是否渲染内置触发器 | `boolean` | `true` |
| prefix | 触发器前缀，同名插槽优先 | `VueNode` | - |
| suffix | 触发器后缀，同名插槽优先，`null` / `false` 表示隐藏 | `VueNode \| ((info: { open: boolean, loading: boolean }) => VueNode)` | 箭头图标 |
| ~~suffixIcon~~ | 已废弃，请使用 `suffix` | `VueNode` | - |
| getContainer | 弹层挂载节点，`false` 表示原地渲染 | `string \| HTMLElement \| (() => HTMLElement) \| false` | `document.body` |
| zIndex | 弹层层级 | `number` | - |
| maskClosable | 点击遮罩是否关闭（视为取消） | `boolean` | `true` |
| destroyOnHidden | 关闭时销毁弹层内容 | `boolean` | `false` |
| id | 触发器的 id，表单内默认取字段 id | `string` | - |
| rootClass | 触发器与弹层根节点的类名 | `string` | - |
| classes | 语义化结构类名，见 [语义化结构](#semantic-dom) | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear', string> & { popup?: string \| Record<PopupSemanticDOM, string> }` | - |
| styles | 语义化结构样式，见 [语义化结构](#semantic-dom) | `Record<'root' \| 'prefix' \| 'content' \| 'placeholder' \| 'suffix' \| 'clear', CSSProperties> & { popup?: CSSProperties \| Record<PopupSemanticDOM, CSSProperties> }` | - |

### showSearch

`showSearch` 为对象时，其中的字段：

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| placeholder | 搜索框占位文字 | `string` | `'搜索'` |
| autoFocus | 弹层打开（视图挂载）时聚焦搜索框，会唤起键盘 | `boolean` | `false` |
| filter | 自定义匹配：`path` 符合条件时返回 `true`。默认匹配路径中任意选项的 `label`（不区分大小写） | `(inputValue: string, path: CascaderOption[], fieldNames) => boolean` | - |
| render | 自定义搜索结果的内容，默认以 ` / ` 连接各级文字并高亮关键字。`prefixCls` 为 `'am-cascader-view'` | `(inputValue: string, path: CascaderOption[], prefixCls: string, fieldNames) => VNodeChild` | - |
| sort | 对搜索结果排序 | `(a: CascaderOption[], b: CascaderOption[], inputValue: string, fieldNames) => number` | - |
| limit | 搜索结果的最大数量，`false`、`0` 或负数表示不限制 | `number \| false` | `50` |
| searchValue | 搜索框的值（受控） | `string` | - |
| onSearch | 搜索文字变化时的回调，同 `search` 事件 | `(value: string) => void` | - |

### 语义化结构 {#semantic-dom}

| 名称 | 说明 |
| --- | --- |
| root | 触发器根节点 |
| prefix | 触发器前缀 |
| content | 触发器的值 / 占位文字 |
| placeholder | 显示占位文字时附加在 `content` 上 |
| suffix | 触发器后缀 |
| clear | 清除图标 |
| popup | 弹层：传入字符串 / 样式对象时作用于弹层主体（等同 `popup.root`），也可以传入下列对象 |
| popup.root | 弹层主体 |
| popup.header | 弹层头部（取消 · 标题 · 确定） |
| popup.title | 弹层标题 |
| popup.search | 搜索栏 |
| popup.tabs | 页签栏 |
| popup.tab | 页签 |
| popup.list | 选项列表 |
| popup.listItem | 选项 |

### CascaderOption

| 属性 | 说明 | 类型 |
| --- | --- | --- |
| label | 选项文字 | `string \| number` |
| value | 选项值 | `string \| number` |
| disabled | 是否禁用 | `boolean` |
| children | 子选项 | `CascaderOption[]` |
| isLeaf | 是否为叶子节点。配合 `loadData` 使用，`false` 表示子选项需要动态加载 | `boolean` |

### 事件 {#events}

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 已提交的值变化时触发 | `(value: (string \| number)[], selectedOptions: CascaderOption[]) => void` |
| confirm | 选择完成（选中叶子节点或点击确定）时触发 | `(value: (string \| number)[], selectedOptions: CascaderOption[]) => void` |
| cancel | 点击取消按钮或遮罩时触发 | `() => void` |
| select | 点击任意一级的选项时触发，此时值尚未提交 | `(option: CascaderOption, level: number) => void` |
| tabChange | 当前层级（页签）变化时触发 | `(index: number) => void` |
| openChange | 弹层展开 / 收起时触发 | `(open: boolean) => void` |
| clear | 点击清除图标时触发 | `() => void` |
| search | 搜索文字变化时触发（`showSearch`） | `(value: string) => void` |

### 插槽 {#slots}

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| default | 自定义触发器，替换内置的输入框 | `{ open, value, label, selectedOptions, disabled, toggle }` |
| displayRender | 自定义触发器的显示内容 | `{ labels, selectedOptions }` |
| optionRender | 自定义选项内容 | `{ option, level, selected }` |
| ~~option~~ | 已废弃，请使用 `optionRender` | `{ option, level, selected }` |
| notFoundContent | 某一级没有选项（或搜索无结果）时显示的内容 | - |
| title | 弹层标题 | - |
| prefix | 触发器前缀 | - |
| suffix | 触发器后缀 | `{ open, loading }` |
| ~~suffixIcon~~ | 已废弃，请使用 `suffix` | - |

### 方法 {#methods}

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| toggle | 切换弹层，可传入目标状态 | `(open?: boolean) => void` |
| focus | 让触发器获取焦点 | `(options?: FocusOptions) => void` |
| blur | 让触发器失去焦点 | `() => void` |
| nativeElement | 触发器的根节点，使用自定义触发器（`default` 插槽或 `trigger: false`）时为 `null`，此时 `focus` / `blur` 不生效 | `HTMLElement \| null` |

### CascaderView

不带触发器与弹层的级联视图，也可通过 `Cascader.View` 访问。

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| options / fieldNames / changeOnSelect / loadData / optionRender / notFoundContent / showSearch / loading / virtual / listHeight / listItemHeight | 同 Cascader | - | - |
| value (v-model) | 当前值路径 | `(string \| number)[]` | - |
| defaultValue | 默认值（非受控） | `(string \| number)[]` | - |
| placeholder | 尚未选择的层级的页签文字 | `string` | `'请选择'` |
| disabled | 是否禁用：不响应选项点击（仍可切换页签查看），跟随 Form / ConfigProvider | `boolean` | `false` |
| rootClass | 根节点类名 | `string` | - |
| classes | 语义化结构类名（`option` 为 `listItem` 的已废弃别名） | `Record<'root' \| 'search' \| 'tabs' \| 'tab' \| 'list' \| 'listItem', string>` | - |
| styles | 语义化结构样式（`option` 为 `listItem` 的已废弃别名） | `Record<'root' \| 'search' \| 'tabs' \| 'tab' \| 'list' \| 'listItem', CSSProperties>` | - |

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| change | 值变化时触发：默认仅在选中叶子节点时，`changeOnSelect` 时每一级都会触发 | `(value, selectedOptions) => void` |
| finish | 选中叶子节点（路径完整）时触发 | `(value, selectedOptions) => void` |
| select | 点击任意一级的选项时触发 | `(option, level) => void` |
| tabChange | 当前层级变化时触发 | `(index: number) => void` |
| search | 搜索文字变化时触发（`showSearch`） | `(value: string) => void` |

| 插槽 | 说明 | 参数 |
| --- | --- | --- |
| optionRender | 自定义选项内容 | `{ option, level, selected }` |
| ~~option~~ | 已废弃，请使用 `optionRender` | `{ option, level, selected }` |
| notFoundContent | 某一级没有选项（或搜索无结果）时显示的内容 | - |

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| scrollToSelected | 把当前层级的已选项滚动到列表中间（切换页签、打开弹层时会自动调用） | `() => void` |
| focusSearch | 聚焦搜索框（`showSearch`） | `(options?: FocusOptions) => void` |
| clearSearch | 清空搜索文字并回到页签视图 | `() => void` |

## 主题变量 {#design-token}

触发器与弹层变量见 [Picker](/components/picker#design-token)。

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--am-cascader-view-height` | 视图高度 | `360px` |
| `--am-cascader-view-font-size` | 字号 | `var(--am-font-size-lg)` |
| `--am-cascader-view-tab-height` | 页签高度 | `44px` |
| `--am-cascader-view-tab-color` | 页签文字颜色 | `var(--am-color-text)` |
| `--am-cascader-view-tab-placeholder-color` | 未选择页签的文字颜色 | `var(--am-color-text-tertiary)` |
| `--am-cascader-view-active-color` | 当前页签与选中项的颜色 | `var(--am-color-primary)` |
| `--am-cascader-view-option-height` | 选项最小高度 | `48px` |
| `--am-cascader-view-option-padding-inline` | 选项水平内边距（同时用于页签栏与搜索栏） | `var(--am-padding)` |
| `--am-cascader-option-padding` | 选项内边距，设置后优先于上一项 | `var(--am-padding-xs) var(--am-cascader-view-option-padding-inline)` |
| `--am-cascader-option-selected-color` | 选中项的文字颜色 | `var(--am-cascader-view-active-color)` |
| `--am-cascader-option-selected-font-weight` | 选中项的字重 | `var(--am-font-weight-strong)` |
| `--am-cascader-view-disabled-color` | 禁用选项文字颜色 | `var(--am-color-text-disabled)` |
| `--am-cascader-view-search-bg` | 搜索栏背景色 | `var(--am-color-fill-tertiary)` |
| `--am-cascader-view-search-height` | 搜索栏高度 | `36px` |

## 与 PC 端的差异 {#diff}

- 使用底部弹层的「页签 + 列表」代替多列下拉菜单：选中一项后自动进入下一级，选中叶子节点后自动提交并关闭。因此没有 `expandTrigger`、`expandIcon`、`placement`、`popupRender`、`popupMatchSelectWidth` 等下拉面板相关的 API，动态加载的指示固定为内置加载图标（不支持 `loadingIcon`）。
- `changeOnSelect` 开启后不会在每次点击时立即提交，而是显示「确定」按钮，由用户确认当前路径后触发一次 `change`。
- 不支持多选及其相关 API：`multiple`、`showCheckedStrategy`、`Cascader.SHOW_PARENT` / `Cascader.SHOW_CHILD`、`tagRender`、`maxTagCount`、`maxTagPlaceholder`、`maxTagTextLength`、`removeIcon`、`Option.disableCheckbox`。
- 内嵌面板为 `CascaderView`（`Cascader.View`），对应 PC 的 `Cascader.Panel`。
- `showSearch`：搜索框位于弹层内而不是触发器中；支持 `filter`、`render`、`sort`、`limit`、`searchValue`、`onSearch`，新增 `placeholder`、`autoFocus`，不支持 `matchInputWidth`、`searchIcon`、`autoClearSearchValue`。配合 `loadData` 时只搜索已加载的选项。
- `optionRender` 的参数是 `{ option, level, selected }`（PC 为 `option`）；`Option.label` 只支持 `string | number`（它同时是页签与触发器的文字），富文本请使用 `optionRender` / `displayRender`。
- `loadData` 除了 PC 端「修改目标选项的 `children`」的写法外，也支持返回 Promise；若加载后没有子选项，则把该选项当作叶子节点。
- 新增与 Select 一致的 `virtual`、`listHeight`、`listItemHeight`：每一级的列表都是虚拟滚动的，切换页签时会把该级的已选项滚动到列表中间。
- `allowClear` 默认为 `false`（清除图标会占用箭头的位置），对象形式不支持 `tabIndex`；清除时触发 `change([], [])`（PC 为 `undefined`），并额外触发 `clear` 事件。
- `suffix` 的参数只有 `{ open, loading }`。
- 弹层容器使用 `getContainer`（与 Popup 一致），不支持 `getPopupContainer`。
- `title` 是弹层标题（PC 为原生 `title` 提示）。新增 `okText`、`cancelText`、`trigger`、`zIndex`、`maskClosable` 属性，`confirm`、`cancel`、`select`、`tabChange`、`clear` 事件，`v-model:open`，`default`（自定义触发器）插槽，以及 `toggle`、`nativeElement` 方法。
- `classes` / `styles` 只支持对象形式（不支持函数），没有 `input`、`item`、`itemContent`、`itemRemove`（搜索输入与标签不在触发器内）；`popup` 额外支持 `header`、`title`、`search`、`tabs`、`tab`，也可以直接传入字符串 / 样式对象。
- `size` 为 `'small' | 'middle' | 'large'`；不支持鼠标 / 键盘事件（`keydown`、`mouseenter`、`popupScroll` 等）及 `autoFocus`、`tabIndex`，原生事件监听会透传到触发器根节点。
- 主题变量：`optionPadding`、`optionSelectedColor`、`optionSelectedFontWeight` 与 PC 同名（`--am-cascader-option-*`），作用于选项列表 `.am-cascader-view`（位于弹层内，`theme.components.Cascader` 同样生效）。不提供 `controlWidth`、`controlItemWidth`、`menuPadding`（多列下拉菜单特有）；`dropdownHeight` 由 `--am-cascader-view-height` 代替，选中项用颜色与勾选图标表示，没有 `optionSelectedBg`。
