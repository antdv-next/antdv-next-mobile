import type { Dayjs } from 'dayjs'
import type { CSSProperties } from 'vue'
import type { GetContainer, RenderNodeFn, SizeType, ValidateStatus, VueNode } from '../_util/type'
import type {
  DatePickerColumnType,
  DatePickerDisabledTimes,
  DatePickerValue,
  RangePickerInfo,
  RangePickerRange,
  RangePickerTriggerSlotProps,
  RangePickerValue,
} from '../date-picker/interface'
import type { Variant } from '../form/context'
import type { PickerOption } from '../picker-view/interface'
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
  PickerTriggerSlotProps,
} from '../picker/interface'

/** A dayjs object, or a string in `valueFormat` when `valueFormat` is set. */
export type TimePickerValue = DatePickerValue

export type TimePickerColumnType = Extract<DatePickerColumnType, 'hour' | 'minute' | 'second' | 'meridiem'>

export type TimePickerDisabledTimes = DatePickerDisabledTimes

/** Parts of the popup: the shared ones plus the wheels. */
export interface TimePickerPopupSemanticClassNames extends PickerFieldPopupSemanticClassNames {
  /** the wheels */
  content?: string
  /** an option of a wheel */
  item?: string
}

export interface TimePickerPopupSemanticStyles extends PickerFieldPopupSemanticStyles {
  content?: CSSProperties
  item?: CSSProperties
}

export interface TimePickerSemanticClassNames extends PickerFieldSemanticClassNames {
  /** the bottom popup: a class for its body, or one per part */
  popup?: string | TimePickerPopupSemanticClassNames
}

export interface TimePickerSemanticStyles extends PickerFieldSemanticStyles {
  /** the bottom popup: a style for its body, or one per part */
  popup?: CSSProperties | TimePickerPopupSemanticStyles
}

export interface TimePickerProps extends PickerFieldProps {
  /** Committed value. Supports `v-model:value`. */
  value?: TimePickerValue | null
  defaultValue?: TimePickerValue | null
  /** Display format, it also decides the columns: `HH:mm:ss` | `HH:mm` | `h:mm a` ... */
  format?: string
  /** Format of the bound value: when set, `value` accepts and `change` returns strings in this format */
  valueFormat?: string
  use12Hours?: boolean
  hourStep?: number
  minuteStep?: number
  secondStep?: number
  showHour?: boolean
  showMinute?: boolean
  showSecond?: boolean
  disabledTime?: (date: Dayjs) => TimePickerDisabledTimes
  /** Hide the disabled options instead of greying them out */
  hideDisabledOptions?: boolean
  /** Time shown by the wheels when there is no value, default now */
  defaultOpenValue?: TimePickerValue
  /** Filter / reorder the options of one column */
  filter?: (type: TimePickerColumnType, options: PickerOption[]) => PickerOption[]
  /** Custom option text */
  renderLabel?: (type: TimePickerColumnType, value: number) => string | number
  itemHeight?: number
  visibleItemCount?: number
  /** Only mount the wheel options around the visible window. `false` renders all of them. Default `true`. */
  virtual?: boolean
  /** Extra footer of the popup (same as PC), the `renderExtraFooter` slot wins. The function gets `'time'`. */
  renderExtraFooter?: RenderNodeFn<TimePickerMode>
  classes?: TimePickerSemanticClassNames
  styles?: TimePickerSemanticStyles
}

/** Param of `renderExtraFooter`, always `'time'` (kept for PC parity). */
export type TimePickerMode = 'time'

export interface TimePickerEmits {
  'update:value': [value: TimePickerValue | null]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed (confirm or clear) */
  'change': [time: TimePickerValue | null, timeString: string]
  /** A wheel moved, the value is not committed yet */
  'select': [time: TimePickerValue, timeString: string]
  /** Same moment as `select` (PC name) */
  'calendarChange': [time: TimePickerValue, timeString: string, info: TimePickerCalendarChangeInfo]
  /** The confirm button was pressed (PC name) */
  'ok': [time: TimePickerValue]
  /** Same moment as `ok`, with the formatted string */
  'confirm': [time: TimePickerValue, timeString: string]
  'cancel': []
  'clear': []
}

export interface TimePickerCalendarChangeInfo {
  /** only set by `TimePicker.RangePicker` */
  range?: RangePickerRange
}

export interface TimePickerSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: PickerTriggerSlotProps<TimePickerValue | null>) => any
  /** Content between the header and the wheels */
  header?: () => any
  /** Content below the wheels */
  footer?: () => any
  /** Extra footer of the popup */
  renderExtraFooter?: (props: { mode: TimePickerMode }) => any
}

/** `toggle()`, `focus()`, `blur()`, `nativeElement` (the last three need the built-in trigger). */
export type TimePickerExpose = PickerFieldExpose

/** `[start, end]`, same value type as TimePicker on both sides. `null`: that side is empty. */
export type TimeRangePickerValue = RangePickerValue

export type TimeRangePickerRange = RangePickerRange

export type TimeRangePickerInfo = RangePickerInfo

/** `range`: the side whose wheels are shown; `info.from`: the chosen start while the end wheels are shown. */
export type TimeRangePickerDisabledTime = (date: Dayjs, range: TimeRangePickerRange, info: { from?: Dayjs }) => TimePickerDisabledTimes

export interface TimeRangePickerProps {
  /** Committed `[start, end]`. Supports `v-model:value`. */
  value?: TimeRangePickerValue | null
  defaultValue?: TimeRangePickerValue | null
  /** Display format, it also decides the columns: `HH:mm:ss` | `HH:mm` | `h:mm a` ... */
  format?: string
  /** Format of the bound value: when set, `value` accepts and `change` returns strings in this format */
  valueFormat?: string
  use12Hours?: boolean
  hourStep?: number
  minuteStep?: number
  secondStep?: number
  showHour?: boolean
  showMinute?: boolean
  showSecond?: boolean
  /** Disabled times of one side: `(date, range: 'start' | 'end', info: { from }) => ...` */
  disabledTime?: TimeRangePickerDisabledTime
  /** Hide the disabled options instead of greying them out */
  hideDisabledOptions?: boolean
  /** Time shown by the wheels when there is no value, default now: one time, or `[start, end]` */
  defaultOpenValue?: TimePickerValue | [TimePickerValue, TimePickerValue]
  /** Filter / reorder the options of one column */
  filter?: (type: TimePickerColumnType, options: PickerOption[]) => PickerOption[]
  /** Custom option text */
  renderLabel?: (type: TimePickerColumnType, value: number) => string | number
  itemHeight?: number
  visibleItemCount?: number
  /** Only mount the wheel options around the visible window. `false` renders all of them. Default `true`. */
  virtual?: boolean
  /** Extra footer of the popup (same as PC), the `renderExtraFooter` slot wins. The function gets `'time'`. */
  renderExtraFooter?: RenderNodeFn<TimePickerMode>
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
  rootClass?: string
  classes?: TimePickerSemanticClassNames
  styles?: TimePickerSemanticStyles
}

export interface TimeRangePickerEmits {
  'update:value': [value: TimeRangePickerValue | null]
  'update:open': [open: boolean]
  'openChange': [open: boolean]
  /** The committed value changed (confirm or clear) */
  'change': [times: TimeRangePickerValue | null, timeStrings: [string, string]]
  /** A wheel moved, the value is not committed yet */
  'calendarChange': [times: TimeRangePickerValue, timeStrings: [string, string], info: TimeRangePickerInfo]
  /** The confirm button was pressed (PC name) */
  'ok': [times: TimeRangePickerValue]
  /** Same moment as `ok`, with the formatted strings */
  'confirm': [times: TimeRangePickerValue, timeStrings: [string, string]]
  'cancel': []
  'clear': []
}

export interface TimeRangePickerSlots extends PickerFieldSlots {
  /** Custom trigger */
  default?: (props: RangePickerTriggerSlotProps) => any
  separator?: () => any
  /** Content between the tabs and the wheels */
  header?: () => any
  /** Content below the wheels */
  footer?: () => any
  /** Extra footer of the popup */
  renderExtraFooter?: (props: { mode: TimePickerMode }) => any
}

export interface TimeRangePickerExpose {
  /** toggle the popup, or set it with a boolean; `range`: the tab to open on */
  toggle: (open?: boolean, range?: TimeRangePickerRange) => void
  focus: (options?: FocusOptions) => void
  blur: () => void
  /** root element of the built-in trigger */
  nativeElement: HTMLElement | null
}
