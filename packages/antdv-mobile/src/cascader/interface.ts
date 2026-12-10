import type { CSSProperties, VNodeChild } from 'vue'
import type { RenderNodeFn, VueNode } from '../_util/type'
import type { PickerFieldExpose, PickerFieldProps, PickerFieldSlots, PickerTriggerSlotProps } from '../picker/interface'

export type CascaderValue = string | number

export interface CascaderOption {
  label?: string | number
  value?: CascaderValue
  disabled?: boolean
  /** `false` + `loadData`: children are loaded when the option is selected */
  isLeaf?: boolean
  children?: CascaderOption[]
  [key: string]: any
}

export interface CascaderFieldNames {
  label?: string
  value?: string
  children?: string
}

export interface CascaderOptionRenderInfo {
  option: CascaderOption
  /** 0-based level of the option */
  level: number
  selected: boolean
}

/** Object form of `showSearch`. */
export interface CascaderSearchConfig {
  /** Placeholder of the search input */
  placeholder?: string
  /** Focus the search input when the view is mounted / the popup opens (raises the keyboard) */
  autoFocus?: boolean
  /** Custom match of a path, default: the label of any option of the path contains the input (case-insensitive) */
  filter?: (inputValue: string, path: CascaderOption[], fieldNames: Required<CascaderFieldNames>) => boolean
  /**
   * Custom content of a search result, default joins the labels with ` / ` and highlights the input.
   * Same arguments as PC; `prefixCls` is `'am-cascader-view'` (the keyword class is `${prefixCls}-keyword`).
   */
  render?: (inputValue: string, path: CascaderOption[], prefixCls: string, fieldNames: Required<CascaderFieldNames>) => VNodeChild
  /** Order of the search results */
  sort?: (a: CascaderOption[], b: CascaderOption[], inputValue: string, fieldNames: Required<CascaderFieldNames>) => number
  /** Max number of search results; `false`, `0` or a negative number for no limit. Default `50`. */
  limit?: number | false
  /** Controlled search text */
  searchValue?: string
  /** Called when the search text changes (same as the `search` event) */
  onSearch?: (value: string) => void
}

export interface CascaderViewSemanticClassNames {
  root?: string
  /** the search bar (`showSearch`) */
  search?: string
  tabs?: string
  tab?: string
  list?: string
  /** an option (also a search result) */
  listItem?: string
  /** @deprecated use `listItem` */
  option?: string
}

export interface CascaderViewSemanticStyles {
  root?: CSSProperties
  search?: CSSProperties
  tabs?: CSSProperties
  tab?: CSSProperties
  list?: CSSProperties
  listItem?: CSSProperties
  /** @deprecated use `listItem` */
  option?: CSSProperties
}

/** Object form of `classes.popup` of Cascader. */
export interface CascaderPopupSemanticClassNames {
  /** body of the bottom popup */
  root?: string
  header?: string
  title?: string
  search?: string
  tabs?: string
  tab?: string
  list?: string
  listItem?: string
}

export interface CascaderPopupSemanticStyles {
  root?: CSSProperties
  header?: CSSProperties
  title?: CSSProperties
  search?: CSSProperties
  tabs?: CSSProperties
  tab?: CSSProperties
  list?: CSSProperties
  listItem?: CSSProperties
}

export interface CascaderSemanticClassNames {
  /** the trigger */
  root?: string
  prefix?: string
  content?: string
  placeholder?: string
  suffix?: string
  clear?: string
  /** the bottom popup: a class for its body, or one per part */
  popup?: string | CascaderPopupSemanticClassNames
}

export interface CascaderSemanticStyles {
  root?: CSSProperties
  prefix?: CSSProperties
  content?: CSSProperties
  placeholder?: CSSProperties
  suffix?: CSSProperties
  clear?: CSSProperties
  /** the bottom popup: a style for its body, or one per part */
  popup?: CSSProperties | CascaderPopupSemanticStyles
}

export interface CascaderBaseProps {
  options?: CascaderOption[]
  fieldNames?: CascaderFieldNames
  /** Emit `change` on every level instead of only when a leaf is selected */
  changeOnSelect?: boolean
  /** Lazy load children of an option with `isLeaf: false`. Set `children` on the target option, optionally return a promise. */
  loadData?: (selectedOptions: CascaderOption[]) => void | Promise<void>
  /** Custom option content, the `optionRender` slot wins */
  optionRender?: RenderNodeFn<CascaderOptionRenderInfo>
  /** Content shown when a level has no options, the `notFoundContent` slot wins */
  notFoundContent?: VueNode
  /** Show a search input above the tabs: lists the matching paths of the loaded options. Not meant to be combined with `loadData`. */
  showSearch?: boolean | CascaderSearchConfig
  /** The options are being fetched: shows a spinner instead of the list and ignores taps */
  loading?: boolean
  /** Only mount the options around the visible window of a level (through `VirtualList`). `false` renders every option. Default `true`. */
  virtual?: boolean
  /** Height of the option list. Default: the rest of `--am-cascader-view-height` (360px) below the tabs. */
  listHeight?: number | string
  /** Height of one option in px: the min-height of an option and the estimate used before a row is measured. Default `48`. */
  listItemHeight?: number
}

export interface CascaderViewProps extends CascaderBaseProps {
  /** Path of values. Supports `v-model:value`. */
  value?: CascaderValue[]
  defaultValue?: CascaderValue[]
  /** Text of the tab of a level that has no selection yet */
  placeholder?: string
  /** Ignore taps on the options (tabs stay switchable). Follows Form / ConfigProvider. */
  disabled?: boolean
  rootClass?: string
  classes?: CascaderViewSemanticClassNames
  styles?: CascaderViewSemanticStyles
}

export interface CascaderViewEmits {
  'update:value': [value: CascaderValue[]]
  'change': [value: CascaderValue[], selectedOptions: CascaderOption[]]
  /** An option was tapped (fires for every level) */
  'select': [option: CascaderOption, level: number]
  /** A leaf was selected: the path is complete */
  'finish': [value: CascaderValue[], selectedOptions: CascaderOption[]]
  'tabChange': [index: number]
  /** The search text changed (`showSearch`) */
  'search': [value: string]
}

export interface CascaderViewSlots {
  optionRender?: (info: CascaderOptionRenderInfo) => any
  /** @deprecated use `optionRender` */
  option?: (info: CascaderOptionRenderInfo) => any
  notFoundContent?: () => any
}

export interface CascaderViewExpose {
  /** Scroll the selected option of the active level into view */
  scrollToSelected: () => void
  /** Focus the search input (`showSearch`) */
  focusSearch: (options?: FocusOptions) => void
  /** Empty the search text and go back to the tabs */
  clearSearch: () => void
}

export interface CascaderProps extends CascaderBaseProps, PickerFieldProps {
  /** Committed path of values. Supports `v-model:value`. */
  value?: CascaderValue[]
  defaultValue?: CascaderValue[]
  /** Text of the trigger, default joins the labels with ` / `. The `displayRender` slot wins. */
  displayRender?: (labels: string[], selectedOptions: CascaderOption[]) => VNodeChild
  classes?: CascaderSemanticClassNames
  styles?: CascaderSemanticStyles
}

export interface CascaderEmits {
  'update:value': [value: CascaderValue[]]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed */
  'change': [value: CascaderValue[], selectedOptions: CascaderOption[]]
  'select': [option: CascaderOption, level: number]
  'confirm': [value: CascaderValue[], selectedOptions: CascaderOption[]]
  'cancel': []
  'clear': []
  'tabChange': [index: number]
  /** The search text changed (`showSearch`) */
  'search': [value: string]
}

/** `toggle()`, `focus()`, `blur()`, `nativeElement` (the last three need the built-in trigger). */
export type CascaderExpose = PickerFieldExpose

export interface CascaderSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: PickerTriggerSlotProps<CascaderValue[]> & { selectedOptions: CascaderOption[] }) => any
  displayRender?: (props: { labels: string[], selectedOptions: CascaderOption[] }) => any
  optionRender?: (info: CascaderOptionRenderInfo) => any
  /** @deprecated use `optionRender` */
  option?: (info: CascaderOptionRenderInfo) => any
  notFoundContent?: () => any
}
