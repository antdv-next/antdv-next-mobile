import type { CSSProperties } from 'vue'
import type { SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { ButtonSemanticClassNames, ButtonSemanticStyles } from '../button/interface'
import type { Variant } from '../form/context'

export type InputStatus = ValidateStatus
export type InputAlign = 'start' | 'center' | 'end'
export type InputClearTrigger = 'focus' | 'always'

export interface InputAllowClearConfig {
  clearIcon?: VueNode
}

export interface InputCountInfo {
  value: string
  count: number
  maxLength?: number
}

export interface InputShowCountConfig {
  formatter: (info: InputCountInfo) => any
}

export interface InputCountConfig {
  /** Soft limit: the field is marked out of range instead of blocking the keyboard (unlike `maxlength`) */
  max?: number
  /** How the length is counted. Default: user-perceived characters (an emoji is one). */
  strategy?: (value: string) => number
  /** Same as `showCount`, or a formatter */
  show?: boolean | ((info: InputCountInfo) => any)
  /** Cuts the text when it is longer than `max`. Without it nothing is cut. */
  exceedFormatter?: (value: string, config: { max: number }) => string
}

/** Modifiers of `v-model:value` (`v-model:value.trim` ...) */
export interface InputValueModifiers {
  trim?: boolean
  number?: boolean
  lazy?: boolean
}

export interface InputFocusOptions {
  preventScroll?: boolean
  /** Where to put the caret after focusing */
  cursor?: 'start' | 'end' | 'all'
}

export interface InputSemanticClassNames {
  root?: string
  input?: string
  prefix?: string
  suffix?: string
  clear?: string
  count?: string
}

export interface InputSemanticStyles {
  root?: CSSProperties
  input?: CSSProperties
  prefix?: CSSProperties
  suffix?: CSSProperties
  clear?: CSSProperties
  count?: CSSProperties
}

export interface InputProps {
  /** Supports `v-model:value` */
  value?: string | number | null
  defaultValue?: string | number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  /** Alias of `readOnly` (native attribute spelling) */
  readonly?: boolean
  maxlength?: number
  showCount?: boolean | InputShowCountConfig
  /** Counting config: soft limit, custom strategy, cut on exceed */
  count?: InputCountConfig
  allowClear?: boolean | InputAllowClearConfig
  /** When the clear icon is visible. Mobile default: only while focused. */
  clearTrigger?: InputClearTrigger
  prefix?: VueNode
  suffix?: VueNode
  size?: SizeType
  status?: InputStatus
  variant?: Variant
  /** Native input type */
  type?: string
  /** Virtual keyboard hint: `text` / `numeric` / `decimal` / `tel` / `search` / `email` / `url` */
  inputMode?: string
  /** Alias of `inputMode` (native attribute spelling) */
  inputmode?: string
  /** Label of the enter key of the virtual keyboard */
  enterkeyhint?: string
  autoFocus?: boolean
  /** Alias of `autoFocus` (native attribute spelling) */
  autofocus?: boolean
  autoComplete?: string
  /** Alias of `autoComplete` (native attribute spelling) */
  autocomplete?: string
  minlength?: number
  pattern?: string
  autocapitalize?: string
  autocorrect?: string
  spellcheck?: boolean
  tabindex?: number
  /** Report `change` / `update:value` for the intermediate values of an IME composition */
  changeOnComposing?: boolean
  /** Filled by `v-model:value.trim` / `.number` / `.lazy` */
  valueModifiers?: InputValueModifiers
  name?: string
  /** id of the native input. Defaults to the id of the wrapping FormItem. */
  id?: string
  /** Text alignment */
  align?: InputAlign
  rootClass?: string
  classes?: InputSemanticClassNames
  styles?: InputSemanticStyles
}

export interface InputEmits {
  /** A `string`; a `number` with `v-model:value.number` when the text parses as one (same type as PC) */
  'update:value': [value: string | number]
  /** Fired on every value change (same as PC) */
  'change': [event: Event]
  'input': [event: Event]
  'pressEnter': [event: KeyboardEvent]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
  'clear': []
  'keydown': [event: KeyboardEvent]
  'keyup': [event: KeyboardEvent]
  'compositionstart': [event: CompositionEvent]
  'compositionend': [event: CompositionEvent]
}

export interface InputSlots {
  prefix?: () => any
  suffix?: () => any
  clearIcon?: () => any
}

export interface InputInstance {
  focus: (options?: InputFocusOptions) => void
  blur: () => void
  select: () => void
  setSelectionRange: (start: number, end: number, direction?: 'forward' | 'backward' | 'none') => void
  /** The native `<input>` */
  input: HTMLInputElement | undefined
  nativeElement: HTMLElement | undefined
}

// ---------- TextArea ----------
export interface TextAreaAutoSize {
  minRows?: number
  maxRows?: number
}

export interface TextAreaSemanticClassNames {
  root?: string
  textarea?: string
  clear?: string
  count?: string
}

export interface TextAreaSemanticStyles {
  root?: CSSProperties
  textarea?: CSSProperties
  clear?: CSSProperties
  count?: CSSProperties
}

export interface TextAreaProps {
  /** Supports `v-model:value` */
  value?: string | number | null
  defaultValue?: string | number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  readonly?: boolean
  maxlength?: number
  rows?: number
  /** Fit the height to the content */
  autoSize?: boolean | TextAreaAutoSize
  showCount?: boolean | InputShowCountConfig
  count?: InputCountConfig
  allowClear?: boolean | InputAllowClearConfig
  clearTrigger?: InputClearTrigger
  size?: SizeType
  status?: InputStatus
  variant?: Variant
  /** Virtual keyboard hint: `text` / `numeric` / `decimal` / `tel` / `search` / `email` / `url` */
  inputMode?: string
  /** Alias of `inputMode` (native attribute spelling) */
  inputmode?: string
  enterkeyhint?: string
  autoFocus?: boolean
  /** Alias of `autoFocus` (native attribute spelling) */
  autofocus?: boolean
  autoComplete?: string
  /** Alias of `autoComplete` (native attribute spelling) */
  autocomplete?: string
  minlength?: number
  autocapitalize?: string
  autocorrect?: string
  spellcheck?: boolean
  tabindex?: number
  /** Report `change` / `update:value` for the intermediate values of an IME composition */
  changeOnComposing?: boolean
  /** Filled by `v-model:value.trim` / `.number` / `.lazy` */
  valueModifiers?: InputValueModifiers
  name?: string
  id?: string
  align?: InputAlign
  rootClass?: string
  classes?: TextAreaSemanticClassNames
  styles?: TextAreaSemanticStyles
}

export interface TextAreaEmits {
  /** A `string`; a `number` with `v-model:value.number` when the text parses as one (same type as PC) */
  'update:value': [value: string | number]
  'change': [event: Event]
  'input': [event: Event]
  'pressEnter': [event: KeyboardEvent]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
  'clear': []
  'keydown': [event: KeyboardEvent]
  'keyup': [event: KeyboardEvent]
  'compositionstart': [event: CompositionEvent]
  'compositionend': [event: CompositionEvent]
  /** Fired when `autoSize` changed the height */
  'resize': [size: { width: number, height: number }]
}

export interface TextAreaSlots {
  clearIcon?: () => any
}

export interface TextAreaInstance {
  focus: (options?: InputFocusOptions) => void
  blur: () => void
  select: () => void
  setSelectionRange: (start: number, end: number, direction?: 'forward' | 'backward' | 'none') => void
  /** The native `<textarea>` (short form of `resizableTextArea.textArea`) */
  textArea: HTMLTextAreaElement | undefined
  /** Same shape as PC */
  resizableTextArea: { textArea: HTMLTextAreaElement | undefined }
  nativeElement: HTMLElement | undefined
}

// ---------- Search ----------
export interface InputSearchSemanticClassNames {
  root?: string
  /** The native `<input>` */
  input?: string
  prefix?: string
  suffix?: string
  clear?: string
  count?: string
  /** The search button: a class for its root, or its semantic parts (same as PC) */
  button?: string | ButtonSemanticClassNames
  /** Mobile only: the cancel button */
  cancel?: string
}

export interface InputSearchSemanticStyles {
  root?: CSSProperties
  /** The native `<input>` */
  input?: CSSProperties
  prefix?: CSSProperties
  suffix?: CSSProperties
  clear?: CSSProperties
  count?: CSSProperties
  /** The search button: a style for its root, or its semantic parts `{ root, icon, content }` (same as PC) */
  button?: CSSProperties | ButtonSemanticStyles
  /** Mobile only: the cancel button */
  cancel?: CSSProperties
}

export interface InputSearchInfo {
  source?: 'input' | 'clear'
}

export interface InputSearchProps {
  value?: string | number | null
  defaultValue?: string | number
  /** Defaults to the locale text */
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  readonly?: boolean
  maxlength?: number
  showCount?: boolean | InputShowCountConfig
  count?: InputCountConfig
  allowClear?: boolean | InputAllowClearConfig
  clearTrigger?: InputClearTrigger
  /** Replaces the search icon */
  prefix?: VueNode
  suffix?: VueNode
  size?: SizeType
  status?: InputStatus
  /** Mobile default `'filled'` */
  variant?: Variant
  /** Virtual keyboard hint: `text` / `numeric` / `decimal` / `tel` / `search` / `email` / `url` */
  inputMode?: string
  /** Alias of `inputMode` (native attribute spelling) */
  inputmode?: string
  enterkeyhint?: string
  autoFocus?: boolean
  /** Alias of `autoFocus` (native attribute spelling) */
  autofocus?: boolean
  autoComplete?: string
  /** Alias of `autoComplete` (native attribute spelling) */
  autocomplete?: string
  minlength?: number
  pattern?: string
  autocapitalize?: string
  autocorrect?: string
  spellcheck?: boolean
  tabindex?: number
  /** Report `change` / `update:value` for the intermediate values of an IME composition */
  changeOnComposing?: boolean
  /** Filled by `v-model:value.trim` / `.number` / `.lazy` */
  valueModifiers?: InputValueModifiers
  name?: string
  id?: string
  align?: InputAlign
  /** Search button after the input: `true` for an icon button, or custom content */
  enterButton?: VueNode
  /** Icon of the search bar and of the icon button (`enterButton: true`) */
  searchIcon?: VueNode
  loading?: boolean
  /** Show a text button that cancels the search (visible while focused or filled) */
  showCancel?: boolean
  /** Defaults to the locale text */
  cancelText?: VueNode
  /** Pill shaped bar. Default `true`. */
  round?: boolean
  rootClass?: string
  classes?: InputSearchSemanticClassNames
  styles?: InputSearchSemanticStyles
}

export interface InputSearchEmits {
  /** A `string`; a `number` with `v-model:value.number` when the text parses as one (same type as PC) */
  'update:value': [value: string | number]
  'change': [event: Event]
  'input': [event: Event]
  'pressEnter': [event: KeyboardEvent]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
  'clear': []
  'keydown': [event: KeyboardEvent]
  'keyup': [event: KeyboardEvent]
  'compositionstart': [event: CompositionEvent]
  'compositionend': [event: CompositionEvent]
  'search': [value: string, event?: Event, info?: InputSearchInfo]
  'cancel': []
}

export interface InputSearchSlots {
  prefix?: () => any
  suffix?: () => any
  clearIcon?: () => any
  searchIcon?: () => any
  enterButton?: () => any
  cancelText?: () => any
}

export interface InputSearchInstance {
  focus: (options?: InputFocusOptions) => void
  blur: () => void
  select: () => void
  setSelectionRange: (start: number, end: number, direction?: 'forward' | 'backward' | 'none') => void
  input: HTMLInputElement | undefined
  nativeElement: HTMLElement | undefined
}

// ---------- Password ----------
export interface InputPasswordProps {
  value?: string | number | null
  defaultValue?: string | number
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  readonly?: boolean
  maxlength?: number
  showCount?: boolean | InputShowCountConfig
  /** Counting config: soft limit, custom strategy, cut on exceed */
  count?: InputCountConfig
  allowClear?: boolean | InputAllowClearConfig
  clearTrigger?: InputClearTrigger
  prefix?: VueNode
  suffix?: VueNode
  size?: SizeType
  status?: InputStatus
  variant?: Variant
  /** Virtual keyboard hint: `text` / `numeric` / `decimal` / `tel` / `search` / `email` / `url` */
  inputMode?: string
  /** Alias of `inputMode` (native attribute spelling) */
  inputmode?: string
  enterkeyhint?: string
  autoFocus?: boolean
  /** Alias of `autoFocus` (native attribute spelling) */
  autofocus?: boolean
  autoComplete?: string
  /** Alias of `autoComplete` (native attribute spelling) */
  autocomplete?: string
  minlength?: number
  pattern?: string
  autocapitalize?: string
  autocorrect?: string
  spellcheck?: boolean
  tabindex?: number
  /** Report `change` / `update:value` for the intermediate values of an IME composition */
  changeOnComposing?: boolean
  /** Filled by `v-model:value.trim` / `.number` / `.lazy` */
  valueModifiers?: InputValueModifiers
  name?: string
  id?: string
  align?: InputAlign
  /** Show the visibility toggle. Default `true`. */
  visibilityToggle?: boolean
  /** Whether the password is shown as plain text. Supports `v-model:icon-visible`. */
  iconVisible?: boolean
  iconRender?: (params: { visible: boolean }) => any
  rootClass?: string
  classes?: InputSemanticClassNames
  styles?: InputSemanticStyles
}

export interface InputPasswordEmits {
  /** A `string`; a `number` with `v-model:value.number` when the text parses as one (same type as PC) */
  'update:value': [value: string | number]
  'update:iconVisible': [visible: boolean]
  'change': [event: Event]
  'input': [event: Event]
  'pressEnter': [event: KeyboardEvent]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
  'clear': []
  'keydown': [event: KeyboardEvent]
  'keyup': [event: KeyboardEvent]
  'compositionstart': [event: CompositionEvent]
  'compositionend': [event: CompositionEvent]
}

export interface InputPasswordSlots {
  prefix?: () => any
  suffix?: () => any
  clearIcon?: () => any
  iconRender?: (params: { visible: boolean }) => any
}

// ---------- OTP ----------
export interface InputOTPSemanticClassNames {
  root?: string
  /** The visible box of one character */
  input?: string
  /** @deprecated use `input` (same name as PC) */
  cell?: string
  separator?: string
}

export interface InputOTPSemanticStyles {
  root?: CSSProperties
  /** The visible box of one character */
  input?: CSSProperties
  /** @deprecated use `input` (same name as PC) */
  cell?: CSSProperties
  separator?: CSSProperties
}

export interface InputOTPProps {
  /** Number of cells */
  length?: number
  /** Supports `v-model:value` */
  value?: string
  defaultValue?: string
  /** Formats the whole value, e.g. `v => v.replace(/\D/g, '')` */
  formatter?: (value: string) => string
  /** `true` shows dots, a string is used as the mask character. The value is untouched. */
  mask?: boolean | string
  /** Rendered between the cells */
  separator?: VueNode | ((index: number) => any)
  disabled?: boolean
  status?: InputStatus
  size?: SizeType
  variant?: Variant
  /** Virtual keyboard hint. Mobile default `'numeric'`. */
  inputMode?: string
  autoFocus?: boolean
  name?: string
  id?: string
  rootClass?: string
  classes?: InputOTPSemanticClassNames
  styles?: InputOTPSemanticStyles
}

export interface InputOTPEmits {
  /** Fired on every edit */
  'update:value': [value: string]
  /** Fired when every cell is filled */
  'change': [value: string]
  'input': [cells: string[]]
  'focus': [event: FocusEvent]
  'blur': [event: FocusEvent]
}

export interface InputOTPSlots {
  separator?: (ctx: { index: number }) => any
}

export interface InputOTPInstance {
  focus: () => void
  blur: () => void
  nativeElement: HTMLElement | undefined
}
