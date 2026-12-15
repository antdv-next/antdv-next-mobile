import type { AliasToken, ResolvedTheme, ThemeAlgorithm, ThemeAlgorithmName, ThemeConfig } from './interface'
import { inBrowser } from '../_util'
import { BASE_DESIGN_WIDTH, DESIGN_UNIT_VAR, toDesignUnit, UNIT_VAR } from '../_util/unit'

export const CSS_VAR_PREFIX = 'am'

const unitlessReg = /^(?:lineHeight|opacity|zIndex|fontWeight|flex|order|glassSaturate)/

/** `fontSizeSM` -> `font-size-sm`, `fontSizeHeading1` -> `font-size-heading-1`, `NavBar` -> `nav-bar` */
export function toKebab(name: string) {
  return name
    .replace(/([a-z\d])([A-Z])/g, '$1-$2')
    .replace(/([a-z])(\d)/gi, '$1-$2')
    .toLowerCase()
}

/**
 * The lines are derived again on every glass switch (tokens.css), also on the root of a component with a `glass`
 * prop, which has no inline style: a value given by the user reaches them through `--am-color-border-user` ...
 */
const LINE_TOKENS = new Set(['colorBorder', 'colorBorderSecondary'])

function lineTokenCarrier(token: string) {
  return `${tokenToCssVarName(token)}-user`
}

/** `colorPrimary` -> `--am-color-primary`; with component: (`borderRadius`, `Button`) -> `--am-button-border-radius` */
export function tokenToCssVarName(token: string, component?: string) {
  return `--${CSS_VAR_PREFIX}-${component ? `${toKebab(component)}-` : ''}${toKebab(token)}`
}

/** `var(--am-color-primary)` helper for inline styles. */
export function cssVar(token: string, component?: string) {
  return `var(${tokenToCssVarName(token, component)})`
}

export function tokenValue(key: string, value: string | number) {
  // the unit itself is a real length, every other number is a length on the design of the user
  if (key === 'unit')
    return typeof value === 'number' ? `${value}px` : value
  if (typeof value === 'number' && key.startsWith('motionDuration'))
    return `${value}ms`
  // `color-mix()` only takes 0% to 100%, outside it the background drops out: `68` means `1`, not `6800%`.
  // Rounded, `0.07 * 100` is not `7`.
  if (typeof value === 'number' && key.startsWith('glassOpacity'))
    return `${Number((Math.min(Math.max(value, 0), 1) * 100).toFixed(2))}%`
  if (typeof value === 'number' && !unitlessReg.test(key))
    return toDesignUnit(value)
  return String(value)
}

const MOTION_DURATIONS = ['motionDurationFast', 'motionDurationMid', 'motionDurationSlow'] as const
/** Switches and seeds of the durations, not css variables of their own. */
const MOTION_SEEDS = new Set(['motion', 'motionUnit', 'motionBase'])

/**
 * Same rules as antdv-next: `motionBase + motionUnit * 1 | 2 | 3` seconds, an explicit
 * `motionDuration*` token wins over the seeds, and `motion: false` turns all of them to `0s`.
 * An explicit `motion: true` adds `am-theme-motion` (tokens.css), which declares the default
 * durations again: it turns motion back on below a provider that turned it off, and reduced
 * motion still zeroes it (motion.css), unlike durations written inline.
 */
function resolveMotion(token: AliasToken, style: Record<string, string>, className: string[]) {
  const unit = token.motionUnit
  const base = token.motionBase
  if (token.motion === true)
    className.push('am-theme-motion')
  if ((unit !== undefined && unit !== null) || (base !== undefined && base !== null)) {
    MOTION_DURATIONS.forEach((key, index) => {
      if (token[key] === undefined || token[key] === null)
        style[tokenToCssVarName(key)] = `${(Number(base ?? 0) + Number(unit ?? 0.1) * (index + 1)).toFixed(1)}s`
    })
  }
  if (token.motion === false)
    MOTION_DURATIONS.forEach(key => style[tokenToCssVarName(key)] = '0s')
}

function createAlgorithm(name: ThemeAlgorithmName): ThemeAlgorithm {
  const fn = (() => name) as ThemeAlgorithm
  fn.__amAlgorithm = name
  return fn
}

export const defaultAlgorithm = createAlgorithm('default')
export const darkAlgorithm = createAlgorithm('dark')
export const compactAlgorithm = createAlgorithm('compact')

export function normalizeAlgorithms(algorithm: ThemeConfig['algorithm']): ThemeAlgorithmName[] {
  if (!algorithm)
    return []
  const list = Array.isArray(algorithm) ? algorithm : [algorithm]
  const names = list
    .map(item => (typeof item === 'string' ? item : item?.__amAlgorithm))
    .filter(Boolean) as ThemeAlgorithmName[]
  return Array.from(new Set(names))
}

// Custom tokens have no declaration in tokens.css. Remember which inherited variables
// to clear on isolated providers and on their teleported roots.
const isolatedVariables = Symbol('isolatedThemeVariables')
type ScopedTheme = ThemeConfig & { [isolatedVariables]?: string[] }

export function mergeTheme(parent: ScopedTheme | undefined, theme: ScopedTheme | undefined): ScopedTheme | undefined {
  if (!theme)
    return parent
  if (!parent)
    return theme
  if (theme.inherit === false) {
    const variables = new Set(parent[isolatedVariables])
    Object.keys(parent.token ?? {}).forEach((key) => {
      variables.add(tokenToCssVarName(key))
      if (LINE_TOKENS.has(key))
        variables.add(lineTokenCarrier(key))
    })
    for (const [name, tokens] of Object.entries(parent.components ?? {}))
      Object.keys(tokens ?? {}).forEach(key => variables.add(tokenToCssVarName(key, name)))
    return { ...theme, [isolatedVariables]: [...variables] }
  }
  const components: Record<string, any> = { ...parent.components }
  Object.keys(theme.components ?? {}).forEach((name) => {
    components[name] = { ...components[name], ...theme.components![name] }
  })
  return {
    ...parent,
    ...theme,
    // A child inherits the already isolated theme, including when it teleports to body.
    inherit: parent.inherit === false ? false : theme.inherit ?? parent.inherit,
    algorithm: theme.algorithm ?? parent.algorithm,
    token: { ...parent.token, ...theme.token },
    components,
  }
}

/**
 * Turns a `ThemeConfig` into the class names + inline CSS variables of a theme scope element.
 * `scope` is a unique class name for that element; it is required for component tokens to apply.
 */
export function resolveTheme(theme?: ScopedTheme, scope?: string): ResolvedTheme {
  const algorithms = normalizeAlgorithms(theme?.algorithm)
  const className = ['am-theme']
  if (theme?.inherit === false)
    className.push('am-theme-isolated')
  const isDark = algorithms.includes('dark')
  if (isDark)
    className.push('am-theme-dark')
  else if (algorithms.includes('default'))
    className.push('am-theme-light')
  if (algorithms.includes('compact'))
    className.push('am-theme-compact')
  // a switch like `motion`: the values it turns on live in tokens.css
  if (theme?.token?.glass === true)
    className.push('am-theme-glass')
  else if (theme?.token?.glass === false)
    className.push('am-theme-glass-off')
  // size tokens are derived from the unit, so a scope that changes it re-declares them
  if (theme?.token?.unit !== undefined && theme.token.unit !== null)
    className.unshift('am-theme-unit')

  const style: Record<string, string> = {}
  const token: AliasToken = theme?.token ?? {}
  Object.keys(token).forEach((key) => {
    const value = token[key]
    if (value === undefined || value === null)
      return
    // not a css variable of its own: it defines the length of the numbers given by the user
    if (key === 'designWidth') {
      const width = Number(value)
      if (width > 0 && Number.isFinite(width))
        style[DESIGN_UNIT_VAR] = width === BASE_DESIGN_WIDTH ? `var(${UNIT_VAR})` : `calc(var(${UNIT_VAR}) * ${BASE_DESIGN_WIDTH} / ${width})`
      return
    }
    if (MOTION_SEEDS.has(key) || typeof value === 'boolean')
      return
    style[tokenToCssVarName(key)] = tokenValue(key, value)
    if (LINE_TOKENS.has(key))
      style[lineTokenCarrier(key)] = style[tokenToCssVarName(key)]
  })
  resolveMotion(token, style, className)

  let css = ''
  const components = theme?.components ?? {}
  if (scope) {
    if (theme?.[isolatedVariables]?.length) {
      // Zero specificity lets the library's seed and map declarations restore their
      // defaults. Any variable with no library default gets its initial (unset) value.
      const resets = theme[isolatedVariables].map(variable => `${variable}:initial;`).join('')
      css = `:where(.${scope}){${resets}}`
    }
    Object.keys(components).forEach((name) => {
      const componentToken = components[name] ?? {}
      const declarations = Object.keys(componentToken)
        .filter(key => componentToken[key] !== undefined && componentToken[key] !== null)
        .map(key => `${tokenToCssVarName(key, name)}:${tokenValue(key, componentToken[key]!)};`)
        .join('')
      if (!declarations)
        return
      const root = `.${CSS_VAR_PREFIX}-${toKebab(name)}`
      // `:where()` keeps the specificity of a single class: later in the document than the
      // library css, so it wins over the component defaults without `!important`.
      // The same scope can also be on a teleported root. Stop descendant rules at a
      // nested isolated scope, including a root that is itself the themed component.
      const boundary = `.${scope} .am-theme-isolated:not(.${scope})`
      const withinScope = `:not(:where(${boundary}, ${boundary} *))`
      const selector = [root, `${root}-root`]
        .flatMap(sel => [`:where(.${scope}) ${sel}${withinScope}`, `${sel}:where(.${scope})`])
        .join(',')
      css += `${selector}{${declarations}}`
    })
    if (css)
      className.push(scope)
  }
  return { className, style, css, algorithms, isDark, token }
}

const appliedKey = '__amAppliedTheme'
const GLOBAL_SCOPE = 'am-scope-global'
const GLOBAL_STYLE_ID = 'am-theme-global'

function setGlobalComponentCss(css: string) {
  let el = document.getElementById(GLOBAL_STYLE_ID)
  if (!css) {
    el?.parentNode?.removeChild(el)
    return
  }
  if (!el) {
    el = document.createElement('style')
    el.id = GLOBAL_STYLE_ID
    document.head.appendChild(el)
  }
  el.textContent = css
}

/**
 * Applies a theme to an element (default `<html>`), so the page background,
 * `body` and every popup follow it without wrapping the app in a ConfigProvider.
 * Returns a function that reverts it.
 */
export function applyTheme(theme?: ThemeConfig, target?: HTMLElement) {
  if (!inBrowser)
    return () => {}
  const el = target ?? document.documentElement
  const isRoot = el === document.documentElement
  const clear = (resolved: ResolvedTheme) => {
    resolved.className.forEach(c => el.classList.remove(c))
    Object.keys(resolved.style).forEach(k => el.style.removeProperty(k))
    if (isRoot)
      setGlobalComponentCss('')
  }
  const prev: ResolvedTheme | undefined = (el as any)[appliedKey]
  if (prev)
    clear(prev)
  // component tokens need a stylesheet, which is only managed for the document root
  const resolved = resolveTheme(theme, isRoot ? GLOBAL_SCOPE : undefined)
  resolved.className.forEach(c => el.classList.add(c))
  Object.keys(resolved.style).forEach(k => el.style.setProperty(k, resolved.style[k]))
  if (isRoot)
    setGlobalComponentCss(resolved.css)
  ;(el as any)[appliedKey] = resolved
  return () => {
    // a later applyTheme() call already replaced this one
    if ((el as any)[appliedKey] !== resolved)
      return
    clear(resolved)
    delete (el as any)[appliedKey]
  }
}
