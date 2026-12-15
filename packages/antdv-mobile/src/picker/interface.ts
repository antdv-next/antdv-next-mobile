import type { CSSProperties } from 'vue'
import type { GetContainer, RenderNodeFn, SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { Variant } from '../form/context'
import type {
  PickerChangeInfo,
  PickerColumns,
  PickerFieldNames,
  PickerOption,
  PickerOptionRenderInfo,
  PickerValue,
} from '../picker-view/interface'

/** Object form of `allowClear`, same as PC (`tabIndex` is not supported). */
export interface PickerAllowClearConfig {
  /** Custom clear icon */
  clearIcon?: VueNode
  /** Hide the clear icon without turning `allowClear` off */
  disabled?: boolean
  /** `aria-label` of the clear icon, default is the locale text */
  label?: string
}

/** Params of the `suffix` render prop / slot. */
export interface PickerSuffixRenderInfo {
  open: boolean
  loading: boolean
}

/** Semantic parts of the bottom popup (object form of `classes.popup`). */
export interface PickerFieldPopupSemanticClassNames {
  /** body of the bottom popup */
  root?: string
  /** `cancel · title · confirm` bar */
  header?: string
  title?: string
  /** extra footer (`footer` of PickerPopup) */
  footer?: string
}

export interface PickerFieldPopupSemanticStyles {
  root?: CSSProperties
  header?: CSSProperties
  title?: CSSProperties
  footer?: CSSProperties
}

export interface PickerFieldSemanticClassNames {
  /** the trigger */
  root?: string
  prefix?: string
  /** value / placeholder text of the trigger */
  content?: string
  /** added to `content` while the placeholder is shown */
  placeholder?: string
  suffix?: string
  /** the clear icon */
  clear?: string
  /** the bottom popup: a class for its body, or one per part */
  popup?: string | PickerFieldPopupSemanticClassNames
}

export interface PickerFieldSemanticStyles {
  root?: CSSProperties
  prefix?: CSSProperties
  content?: CSSProperties
  placeholder?: CSSProperties
  suffix?: CSSProperties
  clear?: CSSProperties
  /** the bottom popup: a style for its body, or one per part */
  popup?: CSSProperties | PickerFieldPopupSemanticStyles
}

/** Props shared by every "picker field" (Picker / DatePicker / TimePicker / Cascader / Select / Calendar). */
export interface PickerFieldProps {
  /** Whether the popup is open. Supports `v-model:open`. */
  open?: boolean
  defaultOpen?: boolean
  placeholder?: string
  disabled?: boolean
  /** Show a clear icon when there is a value. The object form customises the icon. */
  allowClear?: boolean | PickerAllowClearConfig
  status?: ValidateStatus
  variant?: Variant
  size?: SizeType
  /** Render the built-in input-like trigger. `false`: control the popup with `v-model:open` only. */
  trigger?: boolean
  /** Content before the value of the trigger, the `prefix` slot wins */
  prefix?: VueNode
  /** Suffix of the trigger, the `suffix` slot wins. `null` / `false` hides it. */
  suffix?: RenderNodeFn<PickerSuffixRenderInfo>
  /** @deprecated use `suffix` */
  suffixIcon?: VueNode
  id?: string
  /** Title of the popup header, the `title` slot wins */
  title?: VueNode
  okText?: string
  cancelText?: string
  /** Teleport target of the popup. Default `document.body`; `false` renders in place. */
  getContainer?: GetContainer
  /** Turn glass on (`true`) or off (`false`) for this component only; follows `theme.token.glass` when not set */
  glass?: boolean
  zIndex?: number
  /** Close (cancel) when the mask is clicked */
  maskClosable?: boolean
  /** Unmount the popup content when closed */
  destroyOnHidden?: boolean
  rootClass?: string
  classes?: PickerFieldSemanticClassNames
  styles?: PickerFieldSemanticStyles
}

/** Slots every picker field forwards to the shared trigger / popup. */
export interface PickerFieldSlots {
  title?: () => any
  prefix?: () => any
  suffix?: (info: PickerSuffixRenderInfo) => any
  /** @deprecated use `suffix` */
  suffixIcon?: () => any
}

/** Imperative handle of the built-in trigger (`PickerTrigger`). */
export interface PickerTriggerExpose {
  focus: (options?: FocusOptions) => void
  blur: () => void
  /** root element of the trigger */
  nativeElement: HTMLElement | null
}

/** Imperative handle shared by every picker field (`usePickerField().expose`). */
export interface PickerFieldExpose extends PickerTriggerExpose {
  /** toggle the popup, or set it with a boolean */
  toggle: (open?: boolean) => void
}

/** Slot params of the default (custom trigger) slot. */
export interface PickerTriggerSlotProps<V = any> {
  open: boolean
  value: V
  /** text shown by the built-in trigger (`''` when empty) */
  label: string
  disabled: boolean
  toggle: (open?: boolean) => void
}

export interface PickerProps extends PickerFieldProps {
  /** `PickerOption[][]`, or `(value) => PickerOption[][]` for cascading columns */
  columns?: PickerColumns
  fieldNames?: PickerFieldNames
  /** Committed value, one per column. Supports `v-model:value`. */
  value?: PickerValue[]
  defaultValue?: PickerValue[]
  loading?: boolean
  itemHeight?: number
  visibleItemCount?: number
  /** Only mount the wheel options around the visible window. `false` renders all of them. Default `true`. */
  virtual?: boolean
  optionRender?: RenderNodeFn<PickerOptionRenderInfo>
  /** Text of the trigger, default joins the labels with ` / ` */
  format?: (items: (PickerOption | undefined)[]) => string
}

export interface PickerEmits {
  'update:value': [value: PickerValue[]]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed (confirm or clear) */
  'change': [value: PickerValue[], info: PickerChangeInfo]
  /** A wheel moved, the value is not committed yet */
  'select': [value: PickerValue[], info: PickerChangeInfo]
  'confirm': [value: PickerValue[], info: PickerChangeInfo]
  'cancel': []
  'clear': []
}

export type PickerExpose = PickerFieldExpose

export interface PickerSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: PickerTriggerSlotProps<PickerValue[]> & { items: (PickerOption | undefined)[] }) => any
  option?: (info: PickerOptionRenderInfo) => any
  /** Content between the header and the wheels */
  header?: () => any
  /** Content below the wheels */
  footer?: () => any
}

export type { PickerChangeInfo, PickerColumn, PickerColumns, PickerFieldNames, PickerOption, PickerOptionRenderInfo, PickerValue } from '../picker-view/interface'
