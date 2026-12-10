import type { ComputedRef, InjectionKey } from 'vue'
import type { FormInternalNamePath, FormProps, FormRuleObject, FormScrollOptions, FormValidateMessages, FormValidateOptions } from './interface'
import type { FormRuleError } from './utils'

export interface FormFieldState {
  touched: boolean
  validating: boolean
  validated: boolean
  errors: string[]
  warnings: string[]
}

/** What a FormItem registers on its Form. */
export interface FormFieldEntity {
  namePath: () => FormInternalNamePath
  rules: () => FormRuleObject[]
  /** Resolves when valid, rejects with the failed rules. */
  validateRules: (options?: FormValidateOptions) => Promise<FormRuleError[]>
  clearValidate: () => void
  resetField: () => void
  getMeta: () => FormFieldState
  setFieldState: (state: Partial<FormFieldState>) => void
  getElement: () => HTMLElement | undefined
  getId: () => string | undefined
  /**
   * The change of the value to `value` was already reported through `valuesChange` by the Form
   * (`setFieldValue`, `setFieldsValue`, `setFields`): the field does not report it a second time.
   */
  muteValuesChange: (value: any) => void
  /** `preserve` of the item, `undefined` falls back to the Form. */
  isPreserve: () => boolean | undefined
}

export interface FormInternalContext {
  /** The reactive props of the Form */
  props: FormProps
  validateMessages: ComputedRef<FormValidateMessages>
  addField: (field: FormFieldEntity) => void
  removeField: (field: FormFieldEntity) => void
  onValidate: (name: FormInternalNamePath, status: boolean, errors: string[] | null) => void
  triggerValuesChange: (namePath: FormInternalNamePath, value: any) => void
  triggerFieldsChange: (nameList?: FormInternalNamePath[]) => void
  /** Deletes the value of an unmounted field when it is not preserved. Call after `removeField`. */
  removeFieldValue: (field: FormFieldEntity) => void
}

export const formInternalContextKey: InjectionKey<FormInternalContext> = Symbol('AmFormInternalContext')

export interface FormItemChildState {
  errors: string[]
  warnings: string[]
  validating: boolean
}

/** Lets `noStyle` items show their messages on the closest styled FormItem. */
export interface FormItemParentContext {
  report: (key: symbol, state: FormItemChildState) => void
  remove: (key: symbol) => void
}

export const formItemParentContextKey: InjectionKey<FormItemParentContext> = Symbol('AmFormItemParentContext')

export const defaultScrollOptions: FormScrollOptions = { behavior: 'smooth', block: 'center', focus: false }
