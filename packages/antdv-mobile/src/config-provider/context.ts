import type { AppContext, ComputedRef, InjectionKey, Ref, VNodeChild } from 'vue'
import type { DirectionType, SizeType, VueNode } from '../_util/type'
import type { Locale } from '../locale/interface'
import type { ResolvedTheme, ThemeConfig } from '../theme/interface'
import { computed, inject, shallowReactive } from 'vue'
import zhCN from '../locale/zh_CN'
import { resolveTheme } from '../theme/util'
import { globalDesignUnit, globalUnit } from './unit-state'

/** Same values as `Variant` of `form/context` (declared here to keep the import graph acyclic). */
export type ConfigProviderVariant = 'outlined' | 'filled' | 'borderless' | 'underlined'

/** PC spelling of the default size: `medium` is accepted everywhere `middle` is. */
export type ConfigProviderSizeType = SizeType | 'medium'

export interface ConfigProviderCSPConfig {
  /** Put on the `<style>` element that carries the `theme.components` tokens. */
  nonce?: string
}

export type ConfigProviderRenderEmpty = (componentName?: string) => VueNode

export interface ConfigProviderProps {
  /** Theme config, aligned with antdv-next: `{ algorithm, token, components }`. */
  theme?: ThemeConfig
  /** Language package, e.g. `import enUS from '@antdv-next/mobile/locale/en_US'`. */
  locale?: Locale
  /** Default size of all components. `medium` (PC spelling) is the same as `middle`. */
  componentSize?: ConfigProviderSizeType
  /** Disable all components. */
  componentDisabled?: boolean
  direction?: DirectionType
  /** Default mount node of popups (Popup / Modal / Picker ...). */
  getPopupContainer?: (triggerNode?: HTMLElement) => HTMLElement
  /** Default scroll container of Affix. */
  getTargetContainer?: () => HTMLElement | Window
  /** Default variant of data-entry components. */
  variant?: ConfigProviderVariant
  /** `false` turns virtual scrolling off for every list. */
  virtual?: boolean
  /** Empty state of data-driven components (`Select`, `Cascader`, `List` ...). */
  renderEmpty?: ConfigProviderRenderEmpty
  /** Content Security Policy config: `{ nonce }` for the injected `<style>` element. */
  csp?: ConfigProviderCSPConfig
}

export interface ConfigProviderSlots {
  default?: () => any
  /** Wins over the `renderEmpty` prop. */
  renderEmpty?: (componentName?: string) => any
}

export interface ConfigContext {
  locale: ComputedRef<Locale>
  direction: ComputedRef<DirectionType>
  componentSize: ComputedRef<SizeType>
  componentDisabled: ComputedRef<boolean | undefined>
  getPopupContainer: ComputedRef<((triggerNode?: HTMLElement) => HTMLElement) | undefined>
  getTargetContainer: ComputedRef<(() => HTMLElement | Window) | undefined>
  variant: ComputedRef<ConfigProviderVariant | undefined>
  /** Read it through `useVirtual()`. */
  virtual: ComputedRef<boolean | undefined>
  /** Slot or prop of the nearest ConfigProvider that has one. */
  renderEmpty: ComputedRef<ConfigProviderRenderEmpty | undefined>
  csp: ComputedRef<ConfigProviderCSPConfig | undefined>
  /** Merged (inherited) theme config. */
  themeConfig: ComputedRef<ThemeConfig | undefined>
  /** Class names + css variables to put on a theme scope element (e.g. teleported popup root). */
  theme: ComputedRef<ResolvedTheme>
  /** Real pixels of one unit (`--am-unit`) in this scope. Read it through `useUnit()`. */
  unit: Readonly<Ref<number>>
  /** Real pixels of one design unit (`--am-design-unit`) in this scope. Read it through `useUnit()`. */
  designUnit: Readonly<Ref<number>>
}

export const configContextKey: InjectionKey<ConfigContext> = Symbol('AmConfigContext')

export interface GlobalConfig {
  theme?: ThemeConfig
  locale?: Locale
  direction?: DirectionType
  /** Wraps the root of every static call (`message`, `Modal.confirm`, `Toast` ...), e.g. with more providers. */
  holderRender?: (children: VNodeChild) => VNodeChild
  /** App context shared with every static call that does not set its own. */
  appContext?: AppContext
}

/** Global config used by components rendered outside any ConfigProvider (incl. static APIs such as `Modal.confirm`). */
export const globalConfig = shallowReactive<GlobalConfig>({})

/** `ConfigProvider.config({ theme, locale })`: config for static methods (message / Modal.confirm / toast ...). */
export function setGlobalConfig(config: GlobalConfig) {
  Object.assign(globalConfig, config)
}

const defaultContext: ConfigContext = {
  locale: computed(() => globalConfig.locale ?? zhCN),
  direction: computed(() => globalConfig.direction),
  componentSize: computed(() => undefined),
  componentDisabled: computed(() => undefined),
  getPopupContainer: computed(() => undefined),
  getTargetContainer: computed(() => undefined),
  variant: computed(() => undefined),
  virtual: computed(() => undefined),
  renderEmpty: computed(() => undefined),
  csp: computed(() => undefined),
  themeConfig: computed(() => globalConfig.theme),
  theme: computed(() => {
    const resolved = resolveTheme(globalConfig.theme)
    // Without any provider the tokens of `:root` apply; only add a scope when a global theme exists.
    return globalConfig.theme ? resolved : { ...resolved, className: [] }
  }),
  unit: globalUnit,
  designUnit: globalDesignUnit,
}

export function useConfig(): ConfigContext {
  return inject(configContextKey, defaultContext)
}

/** `medium` is the PC spelling of `middle`; components only ever see `middle`. */
export function normalizeSize(size: ConfigProviderSizeType): SizeType {
  return size === 'medium' ? 'middle' : size
}

/** `props.size` > ConfigProvider `componentSize`. */
export function useSize(size: () => ConfigProviderSizeType): ComputedRef<SizeType> {
  const config = useConfig()
  return computed(() => normalizeSize(size()) ?? config.componentSize.value)
}

/** `props.virtual` > ConfigProvider `virtual` > `fallback` (the default of the component). */
export function useVirtual(virtual: () => boolean | undefined, fallback = true): ComputedRef<boolean> {
  const config = useConfig()
  return computed(() => virtual() ?? config.virtual.value ?? fallback)
}

/** Provided by Form (`disabled` prop) so every field inside follows it. */
export const disabledContextKey: InjectionKey<ComputedRef<boolean | undefined>> = Symbol('AmDisabledContext')

/** `props.disabled` > Form `disabled` > ConfigProvider `componentDisabled`. */
export function useDisabled(disabled: () => boolean | undefined): ComputedRef<boolean> {
  const config = useConfig()
  const formDisabled = inject(disabledContextKey, undefined)
  return computed(() => disabled() ?? formDisabled?.value ?? config.componentDisabled.value ?? false)
}

/** Class + style that a teleported root must carry so it keeps the theme of its ConfigProvider. */
export function usePopupTheme() {
  const config = useConfig()
  return computed(() => ({
    class: config.theme.value.className,
    style: config.theme.value.style,
    dir: config.direction.value,
  }))
}
