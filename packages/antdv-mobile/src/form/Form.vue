<script setup lang="ts">
import type {
  FormEmits,
  FormFieldData,
  FormFieldError,
  FormFilterFunc,
  FormGetFieldsValueConfig,
  FormInstance,
  FormInternalNamePath,
  FormNamePath,
  FormProps,
  FormScrollOptions,
  FormSlots,
  FormValidateErrorEntity,
  FormValidateOptions,
} from './interface'
import type { FormFieldEntity } from './internal'
import type { FormHookEntry } from './useForm'
import { computed, getCurrentInstance, inject, onBeforeUnmount, onMounted, provide, ref, toRaw, watch } from 'vue'
import { inBrowser } from '../_util'
import RenderNode from '../_util/RenderNode'
import { configContextKey, disabledContextKey, useConfig } from '../config-provider/context'
import { useLocale } from '../locale'
import { variantContextKey } from './context'
import { defaultScrollOptions, formInternalContextKey } from './internal'
import { formHookRegistryKey, formInstanceContextKey } from './useForm'
import { allPromiseFinish, clonePayloadValue, cloneValue, deleteValue, getNamePath, getValue, isEqualValue, isUnsafeNamePath, matchNamePath, mergeMessages, mergeModelValue, setValue } from './utils'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmForm', inheritAttrs: false })

const props = withDefaults(defineProps<FormProps>(), {
  layout: 'horizontal',
  colon: false,
  disabled: undefined,
  requiredMark: true,
  validateTrigger: undefined,
  scrollToFirstError: false,
  preserve: true,
  mode: 'default',
  header: undefined,
  footer: undefined,
})
const emit = defineEmits<FormEmits>()
defineSlots<FormSlots>()

const config = useConfig()
const locale = useLocale('Form')
const formRef = ref<HTMLFormElement>()

// ---------- contexts for the fields ----------
const parentDisabled = inject(disabledContextKey, undefined)
provide(disabledContextKey, computed(() => props.disabled ?? parentDisabled?.value))
provide(variantContextKey, computed(() => props.variant ?? 'borderless'))
// `useSize` reads the config context, so the Form size is provided through it.
provide(configContextKey, {
  ...config,
  componentSize: computed(() => props.size ?? config.componentSize.value),
})

const validateMessages = computed(() => mergeMessages(locale.value.defaultValidateMessages, props.validateMessages))

// ---------- fields ----------
// Plain bookkeeping, never rendered.
const fields: FormFieldEntity[] = []
let lastValidatePromise: Promise<any> | undefined

function addField(field: FormFieldEntity) {
  if (!fields.includes(field))
    fields.push(field)
}

function removeField(field: FormFieldEntity) {
  const index = fields.indexOf(field)
  if (index > -1)
    fields.splice(index, 1)
}

function getFieldEntities(nameList?: FormInternalNamePath[], partialMatch = false) {
  const named = fields.filter(field => field.namePath().length)
  if (!nameList)
    return named
  return named.filter(field => nameList.some(name => matchNamePath(field.namePath(), name, partialMatch)))
}

function toNameList(nameList?: FormNamePath[]) {
  return nameList?.length ? nameList.map(getNamePath) : undefined
}

function getFieldValue(name: FormNamePath) {
  return getValue(props.model, getNamePath(name))
}

function pickValues(nameList: FormInternalNamePath[]) {
  const values: Record<string, any> = {}
  nameList.forEach((namePath) => {
    setValue(values, namePath, cloneValue(getValue(props.model, namePath)))
  })
  return values
}

function getFieldsValue(nameList?: FormNamePath[] | true | FormGetFieldsValueConfig, filterFunc?: FormFilterFunc) {
  const hasNameList = nameList === true || Array.isArray(nameList)
  const filter = hasNameList ? filterFunc : nameList?.filter
  if (nameList === true && !filter)
    return cloneValue(props.model ?? {})

  const entities = getFieldEntities()
  const isMatched = (field: FormFieldEntity) => !filter || filter({ ...field.getMeta(), name: field.namePath() })
  const filtered: FormInternalNamePath[] = []

  if (Array.isArray(nameList)) {
    nameList.forEach((name) => {
      const namePath = getNamePath(name)
      // A parent path is narrowed to the registered fields below it.
      const matched = entities.filter(field => matchNamePath(field.namePath(), namePath, true))
      matched.forEach((field) => {
        if (isMatched(field))
          filtered.push(field.namePath())
      })
      if (!matched.length && (!filter || filter(null)))
        filtered.push(namePath)
    })
  }
  else {
    entities.forEach((field) => {
      if (isMatched(field))
        filtered.push(field.namePath())
    })
  }
  return pickValues(filtered)
}

function getFields(nameList?: FormInternalNamePath[]): FormFieldData[] {
  return getFieldEntities(nameList).map((field) => {
    const name = field.namePath()
    return { ...field.getMeta(), name, value: getValue(props.model, name) }
  })
}

function triggerFieldsChange(nameList?: FormInternalNamePath[]) {
  emit('fieldsChange', getFields(nameList), getFields())
}

function getFieldsError(nameList?: FormNamePath[]): FormFieldError[] {
  return getFieldEntities(toNameList(nameList)).map((field) => {
    const meta = field.getMeta()
    return { name: field.namePath(), errors: meta.errors, warnings: meta.warnings }
  })
}

function getFieldMeta(name: FormNamePath) {
  return getFieldEntities([getNamePath(name)])[0]?.getMeta()
}

function isFieldsTouched(nameList?: FormNamePath[] | boolean, allFieldsTouched?: boolean) {
  if (nameList === false)
    return false
  const all = typeof nameList === 'boolean' ? nameList : allFieldsTouched
  const entities = getFieldEntities(Array.isArray(nameList) ? nameList.map(getNamePath) : undefined)
  if (!entities.length)
    return false
  return all ? entities.every(field => field.getMeta().touched) : entities.some(field => field.getMeta().touched)
}

function resetFields(nameList?: FormNamePath[]) {
  getFieldEntities(toNameList(nameList)).forEach(field => field.resetField())
}

function clearValidate(nameList?: FormNamePath[]) {
  getFieldEntities(toNameList(nameList)).forEach(field => field.clearValidate())
}

function triggerValuesChange(namePath: FormInternalNamePath, value: any) {
  if (props.model) {
    const changedValues: Record<string, any> = {}
    setValue(changedValues, namePath, value)
    emit('valuesChange', changedValues, props.model)
  }
  triggerFieldsChange([namePath])
}

/**
 * A write through the instance is reported once, synchronously. Every field whose value it really
 * changed (the written path, the fields below it and the ones above it) also watches its value, so it
 * is told not to report the change again. Returns the paths of those fields.
 */
function writeModel(write: () => void, changedValues: Record<string, any>) {
  const model = props.model!
  const snapshots = getFieldEntities().map(field => [field, cloneValue(getValue(model, field.namePath()))] as const)
  write()
  const changed: FormInternalNamePath[] = []
  snapshots.forEach(([field, prev]) => {
    const next = getValue(model, field.namePath())
    if (isEqualValue(prev, next))
      return
    field.muteValuesChange(next)
    changed.push(field.namePath())
  })
  emit('valuesChange', changedValues, model)
  return changed
}

function setFieldValue(name: FormNamePath, value: any) {
  const namePath = getNamePath(name)
  if (!props.model || !namePath.length || isUnsafeNamePath(namePath))
    return
  const changedValues: Record<string, any> = {}
  setValue(changedValues, namePath, value)
  const changed = writeModel(() => setValue(props.model, namePath, value), changedValues)
  triggerFieldsChange([namePath, ...changed])
}

function setFieldsValue(values: Record<string, any>) {
  if (!props.model)
    return
  const changed = writeModel(() => mergeModelValue(props.model!, values), clonePayloadValue(values ?? {}))
  if (changed.length)
    triggerFieldsChange(changed)
}

/** Drops the value of an unmounted field once no other field owns the same path. */
function removeFieldValue(field: FormFieldEntity) {
  if (field.isPreserve() ?? props.preserve ?? true)
    return
  const namePath = field.namePath()
  if (!namePath.length || !props.model || getFieldEntities([namePath]).length)
    return
  deleteValue(props.model, namePath)
}

function setFields(data: FormFieldData[]) {
  const changedValues: Record<string, any> = {}
  const writes: (() => void)[] = []
  data.forEach((item) => {
    const namePath = getNamePath(item.name)
    const target = getFieldEntities([namePath])[0]
    if (target) {
      const meta = target.getMeta()
      target.setFieldState({
        errors: item.errors ?? [],
        warnings: item.warnings ?? [],
        touched: item.touched ?? meta.touched,
        validating: item.validating ?? meta.validating,
      })
    }
    if (Object.prototype.hasOwnProperty.call(item, 'value') && props.model && namePath.length && !isUnsafeNamePath(namePath)) {
      setValue(changedValues, namePath, item.value)
      writes.push(() => setValue(props.model, namePath, item.value))
    }
  })
  if (writes.length)
    writeModel(() => writes.forEach(write => write()), changedValues)
  triggerFieldsChange()
}

function validateFields(arg1?: FormNamePath[] | FormValidateOptions, arg2?: FormValidateOptions): Promise<Record<string, any>> {
  const nameList = Array.isArray(arg1) ? arg1 : undefined
  const options = (Array.isArray(arg1) ? arg2 : arg1) ?? {}
  const provideNameList = !!nameList?.length
  const requested = provideNameList ? nameList!.map(getNamePath) : undefined
  const entities = getFieldEntities(requested, options.recursive)
  const namePathList = requested ?? entities.map(field => field.namePath())
  const snapshot = pickValues(namePathList)
  const promiseList: Promise<FormFieldError>[] = []

  entities.forEach((field) => {
    if (!field.rules().length)
      return
    if (options.dirty) {
      const meta = field.getMeta()
      if (!meta.touched && !meta.validated)
        return
    }
    const name = field.namePath()
    promiseList.push(
      field
        .validateRules(options)
        .then((): FormFieldError => ({ name, errors: [], warnings: [] }))
        .catch((ruleErrors: any[]) => {
          const errors: string[] = []
          const warnings: string[] = []
          ruleErrors?.forEach?.(({ rule, errors: ruleErrorList }: any) => {
            if (rule?.warningOnly)
              warnings.push(...ruleErrorList)
            else
              errors.push(...ruleErrorList)
          })
          if (errors.length)
            // eslint-disable-next-line prefer-promise-reject-errors
            return Promise.reject<FormFieldError>({ name, errors, warnings })
          return { name, errors, warnings }
        }),
    )
  })

  const summaryPromise = allPromiseFinish(promiseList)
  lastValidatePromise = summaryPromise
  const isOutOfDate = () => lastValidatePromise !== summaryPromise || !isEqualValue(snapshot, pickValues(namePathList))

  const returnPromise = summaryPromise
    .then(() => {
      if (!isOutOfDate())
        return snapshot
      // eslint-disable-next-line prefer-promise-reject-errors
      return Promise.reject<Record<string, any>>([])
    })
    .catch((results: FormFieldError[]) => {
      const errorFields = results.filter(result => result && result.errors.length)
      const errorInfo: FormValidateErrorEntity = {
        message: errorFields[0]?.errors?.[0],
        values: getFieldsValue(namePathList),
        errorFields,
        outOfDate: isOutOfDate(),
      }

      return Promise.reject<Record<string, any>>(errorInfo)
    })

  // Avoid unhandled rejection logs, callers attach their own handlers.
  returnPromise.catch(e => e)
  return returnPromise
}

function focusField(name: FormNamePath) {
  if (!inBrowser)
    return
  const field = getFieldEntities([getNamePath(name)])[0]
  const id = field?.getId()
  const node = id ? document.getElementById(id) : null
  try {
    node?.focus({ preventScroll: true })
  }
  catch {
    // not focusable
  }
}

function scrollToField(name: FormNamePath, options: FormScrollOptions | boolean = {}) {
  const field = getFieldEntities([getNamePath(name)])[0]
  const el = field?.getElement()
  if (!el)
    return
  const merged = { ...defaultScrollOptions, ...(typeof options === 'object' ? options : undefined) }
  el.scrollIntoView?.({ behavior: merged.behavior, block: merged.block })
  if (merged.focus)
    focusField(name)
}

function handleFinishFailed(errorInfo: FormValidateErrorEntity) {
  emit('finishFailed', errorInfo)
  const first = errorInfo.errorFields?.[0]?.name
  if (first && props.scrollToFirstError)
    scrollToField(first, props.scrollToFirstError)
}

function handleSubmit(event: Event) {
  event.preventDefault()
  event.stopPropagation()
  emit('submit', event)
  if (!props.model)
    return
  validateFields()
    .then(values => emit('finish', values))
    .catch((errorInfo: FormValidateErrorEntity) => handleFinishFailed(errorInfo))
}

function handleReset(event: Event) {
  event.preventDefault()
  emit('reset', event)
  resetFields()
}

function submit() {
  handleSubmit(new Event('submit', { cancelable: true }))
}

provide(formInternalContextKey, {
  props,
  validateMessages,
  addField,
  removeField,
  onValidate: (name, status, errors) => emit('validate', name, status, errors),
  triggerValuesChange,
  triggerFieldsChange,
  removeFieldValue,
})

const classNames = computed(() => [
  'am-form',
  `am-form-${props.layout}`,
  {
    'am-form-card': props.mode === 'card',
    'am-form-disabled': props.disabled,
    'am-form-rtl': config.direction.value === 'rtl',
  },
  props.rootClass,
  props.classes?.root,
])

const instance: FormInstance = {
  getFieldValue,
  getFieldsValue,
  getFieldError: name => getFieldMeta(name)?.errors ?? [],
  getFieldsError,
  getFieldWarning: name => getFieldMeta(name)?.warnings ?? [],
  isFieldTouched: name => !!getFieldMeta(name)?.touched,
  isFieldsTouched,
  isFieldValidating: name => !!getFieldMeta(name)?.validating,
  isFieldsValidating: nameList => getFieldEntities(toNameList(nameList)).some(field => field.getMeta().validating),
  resetFields,
  clearValidate,
  setFields,
  setFieldValue,
  setFieldsValue,
  validateFields,
  validate: validateFields,
  submit,
  scrollToField,
  focusField,
  get nativeElement() {
    return formRef.value
  },
}

defineExpose(instance)
provide(formInstanceContextKey, instance)

// ---------- `useForm()` instances of the ancestors ----------
const hookRegistry = inject(formHookRegistryKey, null)
const vm = getCurrentInstance()
let boundEntry: FormHookEntry | undefined

onMounted(() => {
  if (!hookRegistry || !vm)
    return
  const entries = hookRegistry.entries
  // Template refs are set before `mounted`: an explicitly bound form does not consume another entry.
  if (entries.some(entry => !!entry.instanceRef.value && (entry.instanceRef.value === instance || (entry.instanceRef.value as any).$ === vm)))
    return
  const entry = (props.name ? entries.find(item => item.boundBy === undefined && item.name === props.name) : undefined)
    ?? entries.find(item => item.boundBy === undefined && item.name === undefined)
  if (entry) {
    entry.boundBy = vm.uid
    entry.instanceRef.value = instance
    boundEntry = entry
  }
})

onBeforeUnmount(() => {
  const model = props.model
  if (props.clearOnDestroy && model) {
    Object.keys(toRaw(model)).forEach((key) => {
      delete model[key]
    })
  }
  if (boundEntry && vm && boundEntry.boundBy === vm.uid) {
    boundEntry.boundBy = undefined
    boundEntry.instanceRef.value = undefined
    boundEntry = undefined
  }
})

watch(
  () => props.rules,
  () => {
    if (props.validateOnRuleChange)
      validateFields().catch(e => e)
  },
  { deep: true },
)
</script>

<template>
  <form
    ref="formRef"
    v-bind="$attrs"
    :class="classNames"
    :style="styles?.root"
    :name="name"
    :autocomplete="autocomplete"
    novalidate
    @submit="handleSubmit"
    @reset="handleReset"
  >
    <div
      v-if="$slots.header || (header !== undefined && header !== null && header !== false)"
      class="am-form-header"
      :class="classes?.header"
      :style="styles?.header"
    >
      <slot name="header">
        <RenderNode :node="header" />
      </slot>
    </div>
    <div class="am-form-body" :class="classes?.body" :style="styles?.body">
      <slot />
    </div>
    <div
      v-if="$slots.footer || (footer !== undefined && footer !== null && footer !== false)"
      class="am-form-footer"
      :class="classes?.footer"
      :style="styles?.footer"
    >
      <slot name="footer">
        <RenderNode :node="footer" />
      </slot>
    </div>
  </form>
</template>
