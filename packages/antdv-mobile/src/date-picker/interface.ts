import type { Dayjs } from 'dayjs'
import type { CSSProperties } from 'vue'
import type { GetContainer, RenderNodeFn, SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { Variant } from '../form/context'
import type { PickerOption, PickerViewSemanticClassNames, PickerViewSemanticStyles } from '../picker-view/interface'
import type {
  PickerAllowClearConfig,
  PickerFieldExpose,
  PickerFieldPopupSemanticClassNames,
  PickerFieldPopupSemanticStyles,
  PickerFieldProps,
  PickerFieldSemanticClassNames,
  PickerFieldSemanticStyles,
  PickerFieldSlots,
  PickerSuffixRenderInfo,
  PickerTriggerExpose,
  PickerTriggerSlotProps,
} from '../picker/interface'

/** A dayjs object, or a string in `valueFormat` when `valueFormat` is set. */
export type DatePickerValue = Dayjs | string

export type DatePickerMode = 'date' | 'month' | 'year' | 'quarter' | 'week' | 'time'

export type DatePickerColumnType = 'year' | 'quarter' | 'month' | 'week' | 'day' | 'hour' | 'minute' | 'second' | 'meridiem'

export interface DatePickerShowTime {
  /** Decides the time columns, e.g. `HH:mm:ss` | `HH:mm` | `h:mm a` */
  format?: string
  showHour?: boolean
  showMinute?: boolean
  showSecond?: boolean
  use12Hours?: boolean
  hourStep?: number
  minuteStep?: number
  secondStep?: number
  /** Hide the disabled time options instead of greying them out, wins over the outer prop */
  hideDisabledOptions?: boolean
  /**
   * Time the wheels open on when there is no value (same as PC). A dayjs object or a time string (`00:00:00`, `23:59`, or one in `format`);
   * RangePicker also takes `[start, end]`.
   */
  defaultOpenValue?: DatePickerValue | [DatePickerValue, DatePickerValue]
}

export interface DatePickerDisabledTimes {
  disabledHours?: () => number[]
  disabledMinutes?: (hour: number) => number[]
  disabledSeconds?: (hour: number, minute: number) => number[]
}

/** Date props shared by DatePicker, DatePickerView and RangePicker. */
export interface DatePickerSharedProps {
  /** Selection precision. `time` renders time wheels only (what TimePicker uses). */
  picker?: DatePickerMode
  /** Add time wheels to the date wheels (`picker="date"` only) */
  showTime?: boolean | DatePickerShowTime
  /** Display format of the value (dayjs format string or function). For `picker="time"` it also decides the columns. */
  format?: string | ((value: Dayjs) => string)
  /** Format of the bound value: when set, `value` accepts and `change` returns strings in this format */
  valueFormat?: string
  minDate?: DatePickerValue
  maxDate?: DatePickerValue
  use12Hours?: boolean
  hourStep?: number
  minuteStep?: number
  secondStep?: number
  /** Hide the disabled hour / minute / second options instead of greying them out */
  hideDisabledOptions?: boolean
  /** Filter / reorder the options of one column */
  filter?: (type: DatePickerColumnType, options: PickerOption[]) => PickerOption[]
  /** Custom option text, default appends the unit of the locale (`2024年`) */
  renderLabel?: (type: DatePickerColumnType, value: number) => string | number
  itemHeight?: number
  visibleItemCount?: number
  /** Only mount the wheel options around the visible window. `false` renders all of them. Default `true`. */
  virtual?: boolean
}

export interface DatePickerBaseProps extends DatePickerSharedProps {
  /** Disabled dates are greyed out and skipped */
  disabledDate?: (current: Dayjs, info: { type: DatePickerMode }) => boolean
  disabledTime?: (date: Dayjs) => DatePickerDisabledTimes
  /** Date shown by the wheels when there is no value, default now */
  defaultPickerValue?: DatePickerValue
}

/** Shortcut shown above the wheels. Tapping it moves the wheels, the value is committed on confirm. */
export interface DatePickerPreset {
  label: VueNode
  value: DatePickerValue | (() => DatePickerValue)
}

/** Parts of the popup: the shared ones plus the wheels. */
export interface DatePickerPopupSemanticClassNames extends PickerFieldPopupSemanticClassNames {
  /** the presets row */
  presets?: string
  /** the wheels */
  content?: string
  /** an option of a wheel */
  item?: string
}

export interface DatePickerPopupSemanticStyles extends PickerFieldPopupSemanticStyles {
  presets?: CSSProperties
  content?: CSSProperties
  item?: CSSProperties
}

export interface DatePickerSemanticClassNames extends PickerFieldSemanticClassNames {
  /** the bottom popup: a class for its body, or one per part */
  popup?: string | DatePickerPopupSemanticClassNames
}

export interface DatePickerSemanticStyles extends PickerFieldSemanticStyles {
  /** the bottom popup: a style for its body, or one per part */
  popup?: CSSProperties | DatePickerPopupSemanticStyles
}

export interface DatePickerViewProps extends DatePickerBaseProps {
  /** Supports `v-model:value` */
  value?: DatePickerValue | null
  defaultValue?: DatePickerValue | null
  rootClass?: string
  classes?: PickerViewSemanticClassNames
  styles?: PickerViewSemanticStyles
}

export interface DatePickerViewEmits {
  'update:value': [value: DatePickerValue]
  'change': [value: DatePickerValue, dateString: string]
}

export interface DatePickerProps extends DatePickerBaseProps, PickerFieldProps {
  /** Committed value. Supports `v-model:value`. */
  value?: DatePickerValue | null
  defaultValue?: DatePickerValue | null
  /** Shortcuts above the wheels */
  presets?: DatePickerPreset[]
  /** Extra footer of the popup (same as PC), the `renderExtraFooter` slot wins. The function gets `picker`. */
  renderExtraFooter?: RenderNodeFn<DatePickerMode>
  classes?: DatePickerSemanticClassNames
  styles?: DatePickerSemanticStyles
}

export interface DatePickerEmits {
  'update:value': [value: DatePickerValue | null]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed (confirm or clear) */
  'change': [value: DatePickerValue | null, dateString: string]
  /** A wheel moved or a preset was tapped, the value is not committed yet */
  'select': [value: DatePickerValue, dateString: string]
  /** Same moment as `select`, the PC name */
  'calendarChange': [value: DatePickerValue, dateString: string]
  /** The confirm button was tapped (same as PC) */
  'ok': [value: DatePickerValue]
  /** Same moment as `ok`, with the formatted string */
  'confirm': [value: DatePickerValue, dateString: string]
  'cancel': []
  'clear': []
}

export interface DatePickerSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: PickerTriggerSlotProps<DatePickerValue | null>) => any
  /** Content between the header and the wheels */
  header?: () => any
  /** Content below the wheels */
  footer?: () => any
  /** Extra footer of the popup */
  renderExtraFooter?: (props: { mode: DatePickerMode }) => any
}

/** `toggle()`, `focus()`, `blur()`, `nativeElement` */
export type DatePickerExpose = PickerFieldExpose

/** `[start, end]`, same value type as DatePicker on both sides. `null`: that side is empty. */
export type RangePickerValue = [DatePickerValue | null, DatePickerValue | null]

export type RangePickerRange = 'start' | 'end'

export interface RangePickerInfo {
  /** the side that changed */
  range: RangePickerRange
}

export interface RangePickerPreset {
  label: VueNode
  value: [DatePickerValue, DatePickerValue] | (() => [DatePickerValue, DatePickerValue])
}

export interface RangePickerProps extends DatePickerSharedProps {
  /** Disabled dates. `info.from` is the chosen start while the end wheel is shown (same as PC). */
  disabledDate?: (current: Dayjs, info: { type: DatePickerMode, from?: Dayjs }) => boolean
  /** Disabled times of one side. `info.from` is the chosen start while the end wheel is shown. */
  disabledTime?: (date: Dayjs, range: RangePickerRange, info: { from?: Dayjs }) => DatePickerDisabledTimes
  /** Date shown by the wheels when there is no value: one date, or `[start, end]` */
  defaultPickerValue?: DatePickerValue | [DatePickerValue, DatePickerValue]
  /** Shortcuts above the wheels */
  presets?: RangePickerPreset[]
  /** Committed `[start, end]`. Supports `v-model:value`. */
  value?: RangePickerValue | null
  defaultValue?: RangePickerValue | null
  /** Placeholders of the start and the end side */
  placeholder?: [string, string]
  /** Separator between the two sides of the trigger, the `separator` slot wins */
  separator?: VueNode
  /** Allow a side to stay empty: a side without a value whose tab was never opened is committed as `null` */
  allowEmpty?: boolean | [boolean, boolean]
  /** Disable the field, or one side of it with `[start, end]` (a disabled side keeps its value) */
  disabled?: boolean | [boolean, boolean]
  /** Whether the popup is open. Supports `v-model:open`. */
  open?: boolean
  defaultOpen?: boolean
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
  /** Extra footer of the popup (same as PC), the `renderExtraFooter` slot wins. The function gets `picker`. */
  renderExtraFooter?: RenderNodeFn<DatePickerMode>
  rootClass?: string
  classes?: DatePickerSemanticClassNames
  styles?: DatePickerSemanticStyles
}

export interface RangePickerEmits {
  'update:value': [value: RangePickerValue | null]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed (confirm or clear) */
  'change': [value: RangePickerValue | null, dateStrings: [string, string]]
  /** A wheel moved or a preset was tapped, the value is not committed yet (same as PC) */
  'calendarChange': [value: RangePickerValue, dateStrings: [string, string], info: RangePickerInfo]
  /** The confirm button was tapped (same as PC) */
  'ok': [value: RangePickerValue]
  /** Same moment as `ok`, with the formatted strings */
  'confirm': [value: RangePickerValue, dateStrings: [string, string]]
  'cancel': []
  'clear': []
}

export interface RangePickerTriggerSlotProps {
  open: boolean
  value: RangePickerValue | null
  /** text shown by the built-in trigger (`''` when empty) */
  label: string
  /** formatted start and end (`''` when empty) */
  labels: [string, string]
  disabled: boolean
  /** `range`: the tab to open on */
  toggle: (open?: boolean, range?: RangePickerRange) => void
}

export interface RangePickerSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: RangePickerTriggerSlotProps) => any
  separator?: () => any
  /** Content between the tabs and the wheel */
  header?: () => any
  /** Content below the wheel */
  footer?: () => any
  /** Extra footer of the popup */
  renderExtraFooter?: (props: { mode: DatePickerMode }) => any
}

export interface RangePickerExpose extends PickerTriggerExpose {
  /** toggle the popup, or set it with a boolean; `range`: the tab to open on */
  toggle: (open?: boolean, range?: RangePickerRange) => void
}
