import type { Component, CSSProperties } from 'vue'
import type { Numeric, SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { PopoverProps } from '../popover/interface'
import type { Variant } from './context'

export type FormNamePath = string | number | (string | number)[]
export type FormInternalNamePath = (string | number)[]

export type FormLayout = 'horizontal' | 'vertical'
export type FormItemLayout = FormLayout
/** `left` / `right` are kept for PC compatibility, prefer `start` / `end`. */
export type FormLabelAlign = 'start' | 'end' | 'left' | 'right'
export type FormContentAlign = 'start' | 'end'
export type FormMode = 'default' | 'card'
/** Custom required mark: receives the label node and returns the whole label content. */
export type FormRequiredMarkRender = (labelNode: any, info: { required: boolean }) => any
export type FormRequiredMark = boolean | 'optional' | FormRequiredMarkRender
export type FormTriggerType = 'change' | 'blur'
export type FormValidateTrigger = FormTriggerType | FormTriggerType[] | false

/** A message template, or a function returning it (resolved on every validation). */
export type FormValidateMessage = string | ((...args: any[]) => string)

export interface FormValidateMessagesRange {
  len?: FormValidateMessage
  min?: FormValidateMessage
  max?: FormValidateMessage
  range?: FormValidateMessage
}

/** Same shape as the `ValidateMessages` of the locale, every template may also be a function (PC). */
export interface FormValidateMessages {
  default?: FormValidateMessage
  required?: FormValidateMessage
  enum?: FormValidateMessage
  whitespace?: FormValidateMessage
  date?: { format?: FormValidateMessage, parse?: FormValidateMessage, invalid?: FormValidateMessage }
  types?: Record<string, FormValidateMessage>
  string?: FormValidateMessagesRange
  number?: FormValidateMessagesRange
  array?: FormValidateMessagesRange
  pattern?: { mismatch?: FormValidateMessage }
}

export interface FormFeedbackIconsInfo {
  status: ValidateStatus
  errors?: any[]
  warnings?: any[]
}

export interface FormFeedbackIconsResult {
  success?: VueNode
  warning?: VueNode
  error?: VueNode
  validating?: VueNode
}

/** Returns the icon of every status. A missing status keeps the built-in icon, `false` hides it. */
export type FormFeedbackIcons = (itemStatus: FormFeedbackIconsInfo) => FormFeedbackIconsResult

/**
 * Options of the label tooltip. It is a tap-to-open `Popover` on mobile:
 * `title` (PC name) is shown as the bubble content unless `content` is given.
 */
export interface FormTooltipProps extends PopoverProps {
  /** Replaces the question mark icon */
  icon?: VueNode
}

export type FormItemTooltip = VueNode | FormTooltipProps

export type FormRuleType
  = | 'string'
    | 'number'
    | 'boolean'
    | 'method'
    | 'regexp'
    | 'integer'
    | 'float'
    | 'object'
    | 'array'
    | 'enum'
    | 'date'
    | 'url'
    | 'hex'
    | 'email'
    | 'tel'

export type FormRuleValidator = (
  rule: FormRuleObject,
  value: any,
  callback: (error?: string) => void,
) => Promise<void | any> | void

/**
 * A function message is kept through the validation and called while rendering, so a reactive
 * source (i18n `t()`, locale ...) updates the visible error without validating again.
 */
export type FormRuleMessage = string | Component | (() => VueNode)

export interface FormRuleObject {
  type?: FormRuleType
  required?: boolean
  message?: FormRuleMessage
  enum?: any[]
  len?: number
  min?: number
  max?: number
  pattern?: RegExp
  whitespace?: boolean
  /** Does not block submit, shown as a warning. */
  warningOnly?: boolean
  transform?: (value: any) => any
  validator?: FormRuleValidator
  /** Rule level trigger, falls back to the `validateTrigger` of FormItem / Form. */
  trigger?: FormTriggerType | FormTriggerType[]
  /** Alias of `trigger` (PC name). */
  validateTrigger?: FormTriggerType | FormTriggerType[]
  /** Rule of every element, for `type: 'array'`. */
  defaultField?: FormRuleObject
}

/** Rule factory, called with the form instance on every validation (cross field rules). */
export type FormRuleRender = (form: FormInstance) => FormRuleObject

export type FormRule = FormRuleObject | FormRuleRender

/**
 * Form level rules keyed by field name. Mirrors the data structure, so nested paths work:
 * `{ user: { email: [...] } }` matches `<FormItem :name="['user', 'email']">`.
 */
export interface FormRulesMap {
  [key: string | number]: FormRule[] | FormRulesMap
}

export interface FormFieldError {
  name: FormInternalNamePath
  errors: string[]
  warnings: string[]
}

export interface FormValidateErrorEntity<Values = any> {
  message: string
  values: Values
  errorFields: FormFieldError[]
  outOfDate: boolean
}

export interface FormValidateOptions {
  /** Validate without updating the UI. */
  validateOnly?: boolean
  /** Only validate fields that were touched or validated before. */
  dirty?: boolean
  /** Also validate every field below the given name paths: `['user']` matches `['user', 'name']`. */
  recursive?: boolean
}

export interface FormScrollOptions {
  behavior?: 'auto' | 'smooth' | 'instant'
  block?: 'start' | 'center' | 'end' | 'nearest'
  /** Focus the control after scrolling. Default `false` (focusing opens the keyboard). */
  focus?: boolean
}

export interface FormFieldData {
  name: FormNamePath
  value?: any
  errors?: string[]
  warnings?: string[]
  touched?: boolean
  validating?: boolean
  validated?: boolean
}

/** Meta of a registered field, given to the filter of `getFieldsValue`. */
export interface FormFieldMeta {
  name: FormInternalNamePath
  touched: boolean
  validating: boolean
  validated: boolean
  errors: string[]
  warnings: string[]
}

/** `meta` is `null` for a requested name path without a registered field. */
export type FormFilterFunc = (meta: FormFieldMeta | null) => boolean

export interface FormGetFieldsValueConfig {
  filter?: FormFilterFunc
}

export interface FormSemanticClassNames {
  root?: string
  header?: string
  body?: string
  footer?: string
  item?: string
  label?: string
  content?: string
  help?: string
  /** Every help / error / warning line */
  helpItem?: string
  extra?: string
}

export interface FormSemanticStyles {
  root?: CSSProperties
  header?: CSSProperties
  body?: CSSProperties
  footer?: CSSProperties
  item?: CSSProperties
  label?: CSSProperties
  content?: CSSProperties
  help?: CSSProperties
  helpItem?: CSSProperties
  extra?: CSSProperties
}

export interface FormProps {
  /** Form data (a reactive object). Required for validation, reset and `finish`. */
  model?: Record<string, any>
  /** Form level rules, merged with the `rules` of every FormItem. */
  rules?: FormRulesMap
  /** Prefix of the generated control ids */
  name?: string
  layout?: FormLayout
  labelAlign?: FormLabelAlign
  /** Width of the label column in horizontal layout */
  labelWidth?: Numeric
  /** Wrap long labels instead of truncating */
  labelWrap?: boolean
  colon?: boolean
  disabled?: boolean
  size?: SizeType
  /** Variant of the fields inside. Mobile default `'borderless'`. */
  variant?: Variant
  requiredMark?: FormRequiredMark
  validateTrigger?: FormValidateTrigger
  validateMessages?: FormValidateMessages
  /** Scroll to the first failed field after a failed submit */
  scrollToFirstError?: boolean | FormScrollOptions
  /** Custom icons of `hasFeedback` items */
  feedbackIcons?: FormFeedbackIcons
  /** Defaults of the label tooltip of every FormItem */
  tooltip?: FormTooltipProps
  /** Keep the value of a field in `model` after it was unmounted. Default `true`. */
  preserve?: boolean
  /** Delete every key of `model` when the form is unmounted */
  clearOnDestroy?: boolean
  /** Validate again when `rules` changed */
  validateOnRuleChange?: boolean
  /** `card`: inset group with rounded corners */
  mode?: FormMode
  /** Alignment of the controls in horizontal layout */
  contentAlign?: FormContentAlign
  /** Title above the items */
  header?: VueNode
  /** Area below the items, usually the submit button */
  footer?: VueNode
  autocomplete?: string
  rootClass?: string
  classes?: FormSemanticClassNames
  styles?: FormSemanticStyles
}

export interface FormEmits {
  finish: [values: Record<string, any>]
  finishFailed: [errorInfo: FormValidateErrorEntity]
  submit: [event: Event]
  reset: [event: Event]
  validate: [name: FormInternalNamePath, status: boolean, errors: string[] | null]
  valuesChange: [changedValues: Record<string, any>, values: Record<string, any>]
  fieldsChange: [changedFields: FormFieldData[], allFields: FormFieldData[]]
}

export interface FormSlots {
  default?: () => any
  header?: () => any
  footer?: () => any
}

export interface FormInstance {
  getFieldValue: (name: FormNamePath) => any
  getFieldsValue: (nameList?: FormNamePath[] | true | FormGetFieldsValueConfig, filterFunc?: FormFilterFunc) => Record<string, any>
  getFieldError: (name: FormNamePath) => string[]
  getFieldsError: (nameList?: FormNamePath[]) => FormFieldError[]
  getFieldWarning: (name: FormNamePath) => string[]
  isFieldTouched: (name: FormNamePath) => boolean
  isFieldsTouched: (nameList?: FormNamePath[] | boolean, allFieldsTouched?: boolean) => boolean
  isFieldValidating: (name: FormNamePath) => boolean
  isFieldsValidating: (nameList?: FormNamePath[]) => boolean
  resetFields: (nameList?: FormNamePath[]) => void
  clearValidate: (nameList?: FormNamePath[]) => void
  setFields: (fields: FormFieldData[]) => void
  setFieldValue: (name: FormNamePath, value: any) => void
  setFieldsValue: (values: Record<string, any>) => void
  validateFields: (nameList?: FormNamePath[] | FormValidateOptions, options?: FormValidateOptions) => Promise<Record<string, any>>
  /** Alias of `validateFields` */
  validate: (nameList?: FormNamePath[] | FormValidateOptions, options?: FormValidateOptions) => Promise<Record<string, any>>
  submit: () => void
  scrollToField: (name: FormNamePath, options?: FormScrollOptions | boolean) => void
  focusField: (name: FormNamePath) => void
  nativeElement: HTMLFormElement | undefined
}

export interface FormItemSemanticClassNames {
  root?: string
  label?: string
  content?: string
  help?: string
  /** Every help / error / warning line */
  helpItem?: string
  extra?: string
}

export interface FormItemSemanticStyles {
  root?: CSSProperties
  label?: CSSProperties
  content?: CSSProperties
  help?: CSSProperties
  helpItem?: CSSProperties
  extra?: CSSProperties
}

export interface FormItemProps {
  /** Field path in `model`: `'name'` or `['user', 'name']` */
  name?: FormNamePath
  label?: VueNode
  rules?: FormRule[]
  /** Show the required mark. Derived from `rules` when not set. */
  required?: boolean
  /** Custom message under the control. Replaces the validation messages. */
  help?: VueNode
  /** Extra hint under the control */
  extra?: VueNode
  validateStatus?: ValidateStatus
  /** Show a status icon at the end of the control. `{ icons }` customizes the icons. */
  hasFeedback?: boolean | { icons: FormFeedbackIcons }
  /** Question mark after the label that opens a bubble on tap */
  tooltip?: FormItemTooltip
  /** Keep the value in `model` after the item was unmounted. Falls back to the Form. */
  preserve?: boolean
  validateTrigger?: FormValidateTrigger
  /** Stop at the first failed rule */
  validateFirst?: boolean | 'parallel'
  /** Delay (ms) of the validation triggered by change / blur */
  validateDebounce?: number
  /** Variables of the validation message templates, e.g. `{ label: '...' }` */
  messageVariables?: Record<string, string>
  /** Render the control only (no cell), still validates. */
  noStyle?: boolean
  hidden?: boolean
  layout?: FormItemLayout
  labelAlign?: FormLabelAlign
  labelWidth?: Numeric
  colon?: boolean
  /** id of the control (`for` of the label). Generated from `name` by default. */
  id?: string
  /** Press feedback + `click` event, for cells that open a picker */
  clickable?: boolean
  /** Arrow at the end of the cell. Defaults to `clickable`. */
  arrow?: VueNode
  contentAlign?: FormContentAlign
  rootClass?: string
  classes?: FormItemSemanticClassNames
  styles?: FormItemSemanticStyles
}

export interface FormItemEmits {
  click: [event: MouseEvent]
}

export interface FormItemSlots {
  default?: () => any
  label?: () => any
  /** Content of the label tooltip */
  tooltip?: () => any
  help?: () => any
  extra?: () => any
  arrow?: () => any
}

export interface FormItemInstance {
  validate: (options?: FormValidateOptions) => Promise<void>
  clearValidate: () => void
  resetField: () => void
  nativeElement: HTMLElement | undefined
}

export type { Variant as FormVariant }

/** Returned by `useForm()`: the form instance, also usable as a template ref (`<am-form :ref="form">`). */
export type FormHookInstance = FormInstance & ((instance: any) => void)
