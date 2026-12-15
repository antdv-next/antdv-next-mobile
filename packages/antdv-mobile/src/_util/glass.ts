const GLASS_CLASSES = ['am-theme-glass', 'am-theme-glass-off']

/**
 * Class of the `glass` prop of a component: the switch of `theme.token.glass` (tokens.css), scoped to the
 * root of that component. `undefined` follows the theme.
 */
export function glassClass(glass?: boolean): string | undefined {
  if (glass === undefined)
    return undefined
  return glass ? 'am-theme-glass' : 'am-theme-glass-off'
}

/**
 * Theme classes of a teleported root (`Portal` slot) with the `glass` prop of its component: the prop
 * replaces the switch of the ConfigProvider, both on one element would leave the order of the css to decide.
 */
export function withGlass(themeClass: string[] | undefined, glass?: boolean): string[] | undefined {
  if (glass === undefined)
    return themeClass
  return [...(themeClass ?? []).filter(name => !GLASS_CLASSES.includes(name)), glassClass(glass)!]
}
