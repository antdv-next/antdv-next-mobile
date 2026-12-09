import type { InjectionKey, ShallowRef } from 'vue'
import type { FormHookInstance, FormInstance } from './interface'
import { getCurrentInstance, inject, provide, shallowRef } from 'vue'

export interface FormHookEntry {
  name?: string
  instanceRef: ShallowRef<FormInstance | undefined>
  /** Current owner of this entry: the uid of a Form, or `'explicit'` for a template ref binding */
  boundBy?: number | 'explicit'
}

export interface FormHookRegistry {
  entries: FormHookEntry[]
}

export const formHookRegistryKey: InjectionKey<FormHookRegistry> = Symbol('AmFormHookRegistry')

export const formInstanceContextKey: InjectionKey<FormInstance> = Symbol('AmFormInstance')

// `provide` with the same key overrides the previous value, so every `useForm()` call of one
// component shares a single registry.
const registryMap = new WeakMap<object, FormHookRegistry>()

function useFormHookRegistry(): FormHookRegistry {
  const vm = getCurrentInstance()
  // Outside of setup only the explicit template ref binding works.
  if (!vm)
    return { entries: [] }
  let registry = registryMap.get(vm)
  if (!registry) {
    registry = { entries: [] }
    registryMap.set(vm, registry)
    provide(formHookRegistryKey, registry)
  }
  return registry
}

/**
 * Creates a form instance before the Form is mounted. Binding, by priority:
 * 1. template ref: `<am-form :ref="form">`;
 * 2. name: `useForm('login')` connects to `<am-form name="login">`;
 * 3. unnamed instances connect to the descendant Forms in declaration order.
 *
 * Do not destructure the result: it is a lazy proxy that resolves every method on access.
 */
export function useForm(name?: string): FormHookInstance {
  const instanceRef = shallowRef<FormInstance>()
  const entry: FormHookEntry = { name, instanceRef }
  useFormHookRegistry().entries.push(entry)

  const bindTemplateRef = (exposed: any) => {
    if (exposed) {
      entry.boundBy = 'explicit'
      instanceRef.value = exposed
    }
    else if (entry.boundBy === 'explicit') {
      entry.boundBy = undefined
      instanceRef.value = undefined
    }
  }

  return new Proxy(bindTemplateRef, {
    get(_target, key) {
      // Framework / promise probing of the proxy itself
      if (typeof key === 'symbol' || key === 'then' || key.startsWith('__v_'))
        return undefined
      const instance = instanceRef.value as any
      // Not connected (yet): methods are no-ops.
      if (!instance)
        return key === 'nativeElement' ? undefined : () => undefined
      const value = instance[key]
      return typeof value === 'function' ? value.bind(instance) : value
    },
  }) as unknown as FormHookInstance
}

/** The instance of the closest Form. Only usable below a Form. */
export function useFormInstance(): FormInstance {
  return inject(formInstanceContextKey, undefined as unknown as FormInstance)
}
