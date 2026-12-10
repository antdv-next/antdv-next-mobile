import type { CSSProperties } from 'vue'
import type {
  PickerFieldExpose,
  PickerFieldPopupSemanticClassNames,
  PickerFieldPopupSemanticStyles,
  PickerTriggerExpose,
} from './interface'
import { shallowRef, watch } from 'vue'
import { isObject } from '../_util'
import { useControlled } from '../_util/hooks'
import { useDisabled } from '../config-provider/context'
import { useFormItemInputContext } from '../form/context'

export interface PickerFieldStateProps {
  open?: boolean
  defaultOpen?: boolean
  disabled?: boolean
}

/**
 * `classes.popup` is a class for the popup body or an object with one class per part.
 * Returns the object form (`'foo'` -> `{ root: 'foo' }`). Pass your own type for extra parts
 * (`normalizePopupClasses<SelectPopupSemanticClassNames>(props.classes?.popup)`).
 */
export function normalizePopupClasses<T extends { root?: string } = PickerFieldPopupSemanticClassNames>(popup?: string | NoInfer<T> | null): T {
  if (!popup)
    return {} as T
  return typeof popup === 'string' ? { root: popup } as T : popup
}

/**
 * `styles.popup` is the style of the popup body or an object with one style per part.
 * Returns the object form: a value with a nested object (`{ header: { ... } }`) is the semantic form,
 * anything else is a plain `CSSProperties` and becomes `{ root }`.
 */
export function normalizePopupStyles<T extends { root?: CSSProperties } = PickerFieldPopupSemanticStyles>(popup?: CSSProperties | NoInfer<T> | null): T {
  if (!popup)
    return {} as T
  return Object.values(popup).some(isObject) ? popup as T : { root: popup } as T
}

/**
 * Open state + form-item wiring + imperative handle shared by every picker field.
 *
 * - `open` / `defaultOpen` controlled & uncontrolled, `onOpenChange` emits `update:open` + `openChange`.
 * - `commit()` notifies the wrapping FormItem that the value changed.
 * - closing the popup counts as the field's blur.
 * - `setTriggerRef` goes on `<PickerTrigger :ref="setTriggerRef">`, `expose` into `defineExpose(expose)`:
 *   `toggle()`, `focus()`, `blur()`, `nativeElement` (no-ops / `null` without the built-in trigger).
 */
export function usePickerField(props: PickerFieldStateProps, onOpenChange: (open: boolean) => void) {
  const disabled = useDisabled(() => props.disabled)
  const formItem = useFormItemInputContext()
  const triggerRef = shallowRef<PickerTriggerExpose | null>()

  const [open, setOpenState] = useControlled<PickerFieldStateProps, 'open', boolean>(props, 'open', {
    defaultValue: () => !!props.defaultOpen,
    onChange: onOpenChange,
  })

  function setOpen(next: boolean) {
    if (next === open.value || (next && disabled.value))
      return
    setOpenState(next)
  }

  function toggle(next?: boolean) {
    setOpen(typeof next === 'boolean' ? next : !open.value)
  }

  /** function ref of the built-in trigger */
  function setTriggerRef(instance: unknown) {
    triggerRef.value = instance as PickerTriggerExpose | null
  }

  function focus(options?: FocusOptions) {
    triggerRef.value?.focus(options)
  }

  function blur() {
    triggerRef.value?.blur()
  }

  watch(open, (value, prev) => {
    if (!value && prev)
      formItem.onFieldBlur()
  })

  const expose: PickerFieldExpose = {
    toggle,
    focus,
    blur,
    get nativeElement() {
      return triggerRef.value?.nativeElement ?? null
    },
  }

  return {
    open,
    setOpen,
    toggle,
    disabled,
    /** call after the committed value changed */
    commit: () => formItem.onFieldChange(),
    /** function ref for the built-in trigger: `<PickerTrigger :ref="setTriggerRef" />` */
    setTriggerRef,
    /** the trigger instance (`focus`, `blur`, `nativeElement`), `null` without the built-in trigger */
    triggerRef,
    focus,
    blur,
    /** `defineExpose(expose)`; add methods with `Object.assign(expose, { ... })` (a spread would freeze `nativeElement`) */
    expose,
  }
}
