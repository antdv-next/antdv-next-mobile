import type { Ref } from 'vue'
import type { SizeType } from '../_util/type'
import type { Variant } from '../form/context'
import type { InputCountConfig, InputCountInfo, InputFocusOptions, InputShowCountConfig, InputStatus, InputValueModifiers } from './interface'
import { computed, nextTick, ref, watch } from 'vue'
import { useCompactItemContext } from '../_base/compact'
import { focusInput } from '../_util/focus'
import { useControlled } from '../_util/hooks'
import { useDisabled, useSize } from '../config-provider/context'
import { useFormItemInputContext, useMergedStatus, useVariant } from '../form/context'

interface UseInputProps {
  value?: string | number | null
  defaultValue?: string | number
  disabled?: boolean
  readOnly?: boolean
  readonly?: boolean
  size?: SizeType
  status?: InputStatus
  variant?: Variant
  id?: string
  maxlength?: number
  showCount?: boolean | InputShowCountConfig
  count?: InputCountConfig
  changeOnComposing?: boolean
  valueModifiers?: InputValueModifiers
}

type InputElement = HTMLInputElement | HTMLTextAreaElement

const toText = (value: unknown) => (value === undefined || value === null ? '' : String(value))

/** Same as Vue's `looseToNumber`: the string is kept when it is not a number. */
function looseToNumber(text: string): string | number {
  const n = Number.parseFloat(text)
  return Number.isNaN(n) ? text : n
}

export type InputSelectionDirection = 'forward' | 'backward' | 'none'

/** A synthetic event whose `target` is the native control, used when the value changes without a native event. */
export function resolveEvent<E extends Event>(event: E, target: InputElement): E {
  return Object.create(event, {
    target: { value: target },
    currentTarget: { value: target },
  })
}

/**
 * Shared logic of Input / TextArea: controlled value, IME composition, focus state,
 * clear, and the FormItem contract.
 */
export function useInput(props: UseInputProps, emit: (event: any, ...args: any[]) => void, elRef: Ref<InputElement | undefined>) {
  const formItem = useFormItemInputContext()
  const disabled = useDisabled(() => props.disabled)
  const compact = useCompactItemContext()
  const size = useSize(() => props.size ?? compact.size.value)
  const status = useMergedStatus(() => props.status)
  const variant = useVariant(() => props.variant)
  const readOnly = computed(() => !!(props.readOnly || props.readonly))
  const fieldId = computed(() => props.id ?? formItem.id.value)

  const [rawValue, setRawValue] = useControlled<UseInputProps, 'value', string | number | null>(props, 'value', {
    defaultValue: () => props.defaultValue ?? '',
    // `string`, or a `number` with `v-model:value.number`
    onChange: value => emit('update:value', value ?? ''),
  })
  const value = computed(() => toText(rawValue.value))

  const focused = ref(false)
  // `lazy`: the control holds text that is not committed yet. A value set from outside drops it
  // (same as Vue's own `v-model.lazy`), e.g. a chat field that is emptied after sending.
  let lazyDraft = false
  watch(value, () => {
    lazyDraft = false
  }, { flush: 'sync' })

  /** `v-model:value.trim` / `.number`: what the text of the control stands for. */
  function applyModifiers(text: string): string | number {
    const modifiers = props.valueModifiers
    let next: string | number = text
    if (modifiers?.trim)
      next = text.trim()
    if (modifiers?.number)
      next = looseToNumber(next as string)
    return next
  }

  /**
   * While the field is focused its text may differ from the value on purpose:
   * a trailing space (`trim`), `1.` (`number`) or a draft that is not committed yet (`lazy`).
   */
  function isDraftOf(text: string) {
    const modifiers = props.valueModifiers
    if (!focused.value || !modifiers)
      return false
    if (modifiers.lazy && lazyDraft)
      return true
    return (!!modifiers.trim || !!modifiers.number) && toText(applyModifiers(text)) === value.value
  }

  /** The text bound to the native control. */
  function getNativeValue() {
    const el = elRef.value
    return el && isDraftOf(el.value) ? el.value : value.value
  }
  let composing = false
  // Some browsers fire a trailing `input` right after `compositionend`; it must not be reported twice.
  let justComposed = false

  /** A controlled input whose parent ignored the update must show the prop value again. */
  function syncElement() {
    nextTick(() => {
      const el = elRef.value
      if (el && !composing && el.value !== value.value && !isDraftOf(el.value))
        el.value = value.value
    })
  }

  /** `count.exceedFormatter` cuts a text that is longer than `count.max`. */
  function cutExceeded(text: string) {
    const config = props.count
    if (!config?.exceedFormatter || !config.max || composing)
      return text
    const length = config.strategy ? config.strategy(text) : countText(text)
    return length > config.max ? config.exceedFormatter(text, { max: config.max }) : text
  }

  function setValue(text: string) {
    const el = elRef.value
    const cut = cutExceeded(text)
    if (el && cut !== text)
      el.value = cut
    const next = applyModifiers(cut)
    if (toText(next) !== value.value || (typeof next === 'number' && typeof rawValue.value !== 'number'))
      setRawValue(next)
  }

  function commit(next: string, event: Event) {
    setValue(next)
    emit('input', event)
    emit('change', event)
    formItem.onFieldChange()
    syncElement()
  }

  function handleInput(event: Event) {
    const text = (event.target as InputElement).value
    // While an IME composes, the text is not final yet; the value is committed on `compositionend`
    // (unless `changeOnComposing` asks for the intermediate values).
    if ((composing || (event as InputEvent).isComposing) && !props.changeOnComposing)
      return
    if (justComposed && text === value.value)
      return
    // `v-model:value.lazy`: the value is committed by the native `change` event (blur; Input also on enter).
    if (props.valueModifiers?.lazy) {
      lazyDraft = true
      emit('input', event)
      return
    }
    commit(text, event)
  }

  /** Native `change`: commits the draft of a `lazy` field. */
  function handleNativeChange(event: Event) {
    const el = elRef.value
    if (!props.valueModifiers?.lazy || !el)
      return
    lazyDraft = false
    // nothing left to commit (already flushed by the enter key)
    if (toText(applyModifiers(cutExceeded(el.value))) === value.value)
      return
    setValue(el.value)
    emit('change', event)
    formItem.onFieldChange()
    syncElement()
  }

  function handleCompositionStart(event: CompositionEvent) {
    composing = true
    emit('compositionstart', event)
  }

  function handleCompositionEnd(event: CompositionEvent) {
    composing = false
    emit('compositionend', event)
    const text = (event.target as InputElement).value
    if (props.valueModifiers?.lazy) {
      lazyDraft = true
      emit('input', event)
    }
    // with `changeOnComposing` the last `input` already reported this text
    else if (!props.changeOnComposing || text !== value.value || cutExceeded(text) !== text) {
      commit(text, event)
    }
    justComposed = true
    setTimeout(() => {
      justComposed = false
    })
  }

  function handleFocus(event: FocusEvent) {
    focused.value = true
    emit('focus', event)
  }

  function handleBlur(event: FocusEvent) {
    focused.value = false
    composing = false
    emit('blur', event)
    formItem.onFieldBlur()
    // drop what the modifiers ignored (`'a '` -> `'a'`, `'1.'` -> `'1'`)
    if (props.valueModifiers)
      syncElement()
  }

  function handleClear(event: Event) {
    const el = elRef.value
    if (el)
      el.value = ''
    lazyDraft = false
    if (value.value !== '')
      setRawValue('')
    emit('clear')
    if (el) {
      const synthetic = resolveEvent(event, el)
      emit('input', synthetic)
      emit('change', synthetic)
    }
    formItem.onFieldChange()
    syncElement()
    el?.focus()
  }

  function focus(options?: InputFocusOptions) {
    focusInput(elRef.value, options)
  }

  const blur = () => elRef.value?.blur()
  const select = () => elRef.value?.select()
  function setSelectionRange(start: number, end: number, direction?: InputSelectionDirection) {
    elRef.value?.setSelectionRange(start, end, direction)
  }

  // ---------- count ----------
  const count = computed(() => (props.count?.strategy ? props.count.strategy(value.value) : countText(value.value)))
  /** `count.max` is a soft limit (the field turns out of range), `maxlength` the native hard one. */
  const countMax = computed(() => props.count?.max ?? props.maxlength)
  // like PC, a value set by code that is longer than `maxlength` is out of range too
  const outOfRange = computed(() => !!countMax.value && count.value > countMax.value)
  const countShow = computed(() => props.count?.show ?? props.showCount)
  const countVisible = computed(() => !!countShow.value)
  const countFormatter = computed(() => {
    const show = countShow.value
    if (typeof show === 'function')
      return show
    return typeof show === 'object' ? show?.formatter : undefined
  })
  const countInfo = computed<InputCountInfo>(() => ({ value: value.value, count: count.value, maxLength: countMax.value }))
  const countLabel = computed(() => (countMax.value !== undefined ? `${count.value} / ${countMax.value}` : `${count.value}`))

  return {
    value,
    focused,
    disabled,
    size,
    /** classes that make the field part of a Space.Compact group */
    compactClasses: compact.classes,
    status,
    variant,
    readOnly,
    fieldId,
    getNativeValue,
    count,
    countVisible,
    countFormatter,
    countInfo,
    countLabel,
    outOfRange,
    handleInput,
    handleNativeChange,
    handleCompositionStart,
    handleCompositionEnd,
    handleFocus,
    handleBlur,
    handleClear,
    focus,
    blur,
    select,
    setSelectionRange,
  }
}

/** Counts user-perceived characters (an emoji is one). */
export function countText(text: string) {
  return Array.from(text).length
}
