import type { CSSProperties, VNode, VNodeChild } from 'vue'
import type { RenderNodeFn, VueNode } from '../_util/type'
import type {
  PickerFieldExpose,
  PickerFieldPopupSemanticClassNames,
  PickerFieldPopupSemanticStyles,
  PickerFieldProps,
  PickerFieldSemanticClassNames,
  PickerFieldSemanticStyles,
  PickerFieldSlots,
  PickerTriggerSlotProps,
} from '../picker/interface'
import type { VirtualListScrollToConfig } from '../virtual-list/interface'

export type SelectValue = string | number

export interface SelectOption {
  label?: string | number
  value?: SelectValue
  disabled?: boolean
  /** Secondary text below the label */
  description?: string
  /** Makes the entry a group: `{ label, options }` */
  options?: SelectOption[]
  [key: string]: any
}

export interface SelectFieldNames {
  label?: string
  value?: string
  /** key of the children of a group */
  options?: string
  /** key of the title of a group, default: the `label` key */
  groupLabel?: string
}

export interface SelectLabeledValue {
  label: string | number
  value: SelectValue
}

/** single: a value; multiple: a list. With `labelInValue` every value is `{ label, value }`. */
export type SelectValueType = SelectValue | SelectLabeledValue | SelectValue[] | SelectLabeledValue[]

export type SelectFilterOption = boolean | ((input: string, option: SelectOption) => boolean)

export type SelectFilterSort = (optionA: SelectOption, optionB: SelectOption, info: { searchValue: string }) => number

export interface SelectSearchConfig {
  placeholder?: string
  filterOption?: SelectFilterOption
  /** Same as the top-level `filterSort`, wins over it */
  filterSort?: SelectFilterSort
  /** Same as the top-level `optionFilterProp`, wins over it */
  optionFilterProp?: string | string[]
  /** Same as the top-level `searchValue`, wins over it */
  searchValue?: string
  /** Focus the search input when the popup opens (raises the keyboard) */
  autoFocus?: boolean
}

export interface SelectOptionRenderInfo {
  /** the raw option (PC passes a flattened wrapper, its `data` is this object) */
  option: SelectOption
  /** same shape as PC */
  info: { index: number }
  index: number
  selected: boolean
}

/** Semantic parts of the bottom popup (object form of `classes.popup`). */
export interface SelectPopupSemanticClassNames extends PickerFieldPopupSemanticClassNames {
  /** the scrolling option list */
  list?: string
  /** an option row */
  listItem?: string
}

export interface SelectPopupSemanticStyles extends PickerFieldPopupSemanticStyles {
  list?: CSSProperties
  listItem?: CSSProperties
}

export interface SelectSemanticClassNames extends PickerFieldSemanticClassNames {
  /** the bottom popup: a class for its body, or one per part */
  popup?: string | SelectPopupSemanticClassNames
}

export interface SelectSemanticStyles extends PickerFieldSemanticStyles {
  /** the bottom popup: a style for its body, or one per part */
  popup?: CSSProperties | SelectPopupSemanticStyles
}

export interface SelectProps extends PickerFieldProps {
  options?: SelectOption[]
  fieldNames?: SelectFieldNames
  /** Committed value. Supports `v-model:value`. */
  value?: SelectValueType | null
  defaultValue?: SelectValueType | null
  /** `multiple`: checklist with a confirm button. Default: pick one and close. */
  mode?: 'multiple'
  /** Bind `{ label, value }` objects instead of raw values */
  labelInValue?: boolean
  /** Show a search input at the top of the popup */
  showSearch?: boolean | SelectSearchConfig
  /** `false` disables local filtering (remote search); a function customises it */
  filterOption?: SelectFilterOption
  /** Sort the options (top level and inside every group), `info.searchValue` is the text of the search box */
  filterSort?: SelectFilterSort
  /** Option field(s) matched by the built-in filter, an array matches any of them. Default: `label` and `description`. */
  optionFilterProp?: string | string[]
  /** Text of the search box, applied whenever it changes. Supports `v-model:searchValue`. */
  searchValue?: string
  /** Custom option content, the `optionRender` slot wins */
  optionRender?: RenderNodeFn<SelectOptionRenderInfo>
  /** Custom label of a selected value in the trigger, the `labelRender` slot wins */
  labelRender?: RenderNodeFn<SelectLabeledValue>
  /** Content shown when there is no option, the `notFoundContent` slot wins */
  notFoundContent?: VueNode
  /** multiple: max number of selected options */
  maxCount?: number
  /** multiple: max number of labels shown in the trigger */
  maxTagCount?: number
  /** Text for the labels hidden by `maxTagCount`, default `+N...` */
  maxTagPlaceholder?: RenderNodeFn<SelectLabeledValue[]>
  /** Icon of a selected option, the `menuItemSelectedIcon` slot wins. `null` hides it. */
  menuItemSelectedIcon?: VueNode
  /** Wrap the option list of the popup, the `popupRender` slot wins */
  popupRender?: (menu: VNode) => VNodeChild
  /** The option list and the trigger suffix show a spinner */
  loading?: boolean
  /** Only mount the options around the visible window (through `VirtualList`). `false` renders every option. Default `true`. */
  virtual?: boolean
  /** Max height of the option list in the popup. Default `360` (`--am-select-list-max-height`). */
  listHeight?: number | string
  /** Height of one option in px: the min-height of an option and the estimate used before a row is measured. Default `48`. */
  listItemHeight?: number
  classes?: SelectSemanticClassNames
  styles?: SelectSemanticStyles
}

export interface SelectEmits {
  'update:value': [value: SelectValueType | null]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed */
  'change': [value: SelectValueType | null, option: SelectOption | SelectOption[] | undefined]
  /** An option was picked (multiple: checked, not committed yet) */
  'select': [value: SelectValue, option: SelectOption]
  /** multiple: an option was unchecked (not committed yet) */
  'deselect': [value: SelectValue, option: SelectOption]
  'search': [value: string]
  'update:searchValue': [value: string]
  /** The option list of the popup scrolled */
  'popupScroll': [event: Event]
  'confirm': [value: SelectValueType | null]
  'cancel': []
  'clear': []
}

export interface SelectSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: PickerTriggerSlotProps<SelectValueType | null>) => any
  optionRender?: (info: SelectOptionRenderInfo) => any
  /** @deprecated use `optionRender` */
  option?: (info: SelectOptionRenderInfo) => any
  labelRender?: (item: SelectLabeledValue) => any
  maxTagPlaceholder?: (omittedValues: SelectLabeledValue[]) => any
  menuItemSelectedIcon?: () => any
  popupRender?: (menu: VNode) => any
  notFoundContent?: () => any
}

export interface SelectExpose extends PickerFieldExpose {
  /** scroll the option list of the open popup: a `scrollTop` or `{ index, key, align, offset }` (`key`: the value of an option) */
  scrollTo: (target: number | VirtualListScrollToConfig) => void
}
