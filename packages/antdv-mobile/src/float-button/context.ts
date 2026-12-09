import type { ComputedRef, InjectionKey } from 'vue'
import type { FloatButtonSemanticClassNames, FloatButtonSemanticStyles, FloatButtonShape } from './interface'

export interface FloatButtonGroupContext {
  shape: ComputedRef<FloatButtonShape | undefined>
  /** Semantic class names the group hands to the buttons it wraps (`item*` for the list, `trigger*` for the trigger) */
  classNames?: ComputedRef<FloatButtonSemanticClassNames | undefined>
  styles?: ComputedRef<FloatButtonSemanticStyles | undefined>
}

export const floatButtonGroupContextKey: InjectionKey<FloatButtonGroupContext> = Symbol('AmFloatButtonGroupContext')
