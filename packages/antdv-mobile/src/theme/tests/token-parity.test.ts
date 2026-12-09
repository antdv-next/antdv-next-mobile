import type { AliasToken } from '..'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { tokenToCssVarName } from '..'
import { resolveTheme, tokenValue } from '../util'
import { componentTokenAliases } from './aliases'

const src = join(__dirname, '../..')
const tokensCss = readFileSync(join(src, 'style/tokens.css'), 'utf-8')

function componentCss(dir: string) {
  const style = join(src, dir, 'style')
  return readdirSync(style)
    .filter(file => file.endsWith('.css'))
    .map(file => readFileSync(join(style, file), 'utf-8'))
    .join('\n')
}

/** every `property: value` of a stylesheet, comments removed */
function allDeclarations(css: string) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  return Array.from(clean.matchAll(/([\w-]+):([^;{}]+)[;}]/g), match => ({
    prop: match[1],
    value: match[2].replace(/\s+/g, ' ').trim(),
  }))
}

/** every value a variable is declared with */
function declarations(css: string, variable: string) {
  return allDeclarations(css).filter(item => item.prop === variable).map(item => item.value)
}

// global tokens added for antdv-next parity, typed against the public interface
const addedGlobalTokens: Array<keyof AliasToken & string> = [
  'colorPrimaryTextActive',
  'colorSuccessTextActive',
  'colorWarningTextActive',
  'colorWarningAffix',
  'colorErrorBgActive',
  'colorErrorTextActive',
  'colorErrorAffix',
  'colorInfoActive',
  'colorInfoTextActive',
  'colorLinkActive',
  'colorHighlight',
  'colorBgSolid',
  'colorBgSolidActive',
  'colorBorderBg',
  'colorBorderDisabled',
  'controlItemBgActive',
  'controlItemBgActiveDisabled',
  'controlInteractiveSize',
  'controlPaddingHorizontal',
  'controlPaddingHorizontalSM',
  'fontSizeIcon',
  'sizeXXS',
  'sizeXS',
  'sizeSM',
  'size',
  'sizeMS',
  'sizeMD',
  'sizeLG',
  'sizeXL',
  'sizeXXL',
  'marginXXL',
  'paddingContentHorizontalSM',
  'paddingContentHorizontal',
  'paddingContentHorizontalLG',
  'paddingContentVerticalSM',
  'paddingContentVertical',
  'paddingContentVerticalLG',
  'lineWidthBold',
  'borderRadiusOuter',
  'lineHeightHeading1',
  'lineHeightHeading2',
  'lineHeightHeading3',
  'lineHeightHeading4',
  'lineHeightHeading5',
  'linkDecoration',
  'motionEaseInOutCirc',
  'motionEaseOutBack',
  'motionEaseInBack',
  'motionEaseInQuint',
  'motionEaseOutQuint',
  'boxShadowTertiary',
  'opacityLoading',
  'opacityImage',
]

describe('global token parity with antdv-next', () => {
  it.each(addedGlobalTokens)('declares %s in tokens.css', (token) => {
    expect(declarations(tokensCss, tokenToCssVarName(token)).length).toBeGreaterThan(0)
  })

  it('only references variables that tokens.css declares', () => {
    const declared = new Set(Array.from(tokensCss.matchAll(/(--am-[a-z\d-]+)\s*:/g), match => match[1]))
    const used = new Set(Array.from(tokensCss.matchAll(/var\((--am-[a-z\d-]+)/g), match => match[1]))
    expect([...used].filter(name => !declared.has(name))).toEqual([])
  })

  it('keeps the size scale on the padding scale, so the compact algorithm applies', () => {
    expect(declarations(tokensCss, '--am-size')).toEqual(['var(--am-padding)'])
    expect(declarations(tokensCss, '--am-size-xxs')).toEqual(['var(--am-padding-xxs)'])
    expect(declarations(tokensCss, '--am-size-xl')).toEqual(['var(--am-padding-xl)'])
  })

  it('writes the new global tokens as css variables', () => {
    const resolved = resolveTheme({
      token: { sizeLG: 20, lineWidthBold: 3, lineHeightHeading1: 1.2, opacityLoading: 0.5, colorBgSolid: '#111', motionEaseOutBack: 'ease' },
    })
    expect(resolved.style).toEqual({
      '--am-size-lg': 'calc(20 * var(--am-design-unit))',
      '--am-line-width-bold': 'calc(3 * var(--am-design-unit))',
      '--am-line-height-heading-1': '1.2',
      '--am-opacity-loading': '0.5',
      '--am-color-bg-solid': '#111',
      '--am-motion-ease-out-back': 'ease',
    })
  })
})

describe('component token parity with antdv-next', () => {
  it('keeps unitless component tokens unitless', () => {
    expect(tokenValue('textFontWeight', 600)).toBe('600')
    expect(tokenValue('optionSelectedFontWeight', 600)).toBe('600')
    expect(tokenValue('indicatorZIndex', 10)).toBe('10')
    expect(tokenValue('zIndexPopup', 1050)).toBe('1050')
    expect(tokenValue('handleOpacity', 0.5)).toBe('0.5')
    // lengths that merely contain one of the words
    expect(tokenValue('titleLineHeight', 22)).toBe('calc(22 * var(--am-design-unit))')
    expect(tokenValue('borderRadius', 8)).toBe('calc(8 * var(--am-design-unit))')
    expect(tokenValue('borderColor', 2)).toBe('calc(2 * var(--am-design-unit))')
  })

  it('writes an antdv-next named component token on the component root', () => {
    const { css } = resolveTheme({ components: { Avatar: { containerSize: 48 }, Badge: { textFontWeight: 600 } } }, 'am-scope-x')
    expect(css).toContain('{--am-avatar-container-size:calc(48 * var(--am-design-unit));}')
    expect(css).toContain('{--am-badge-text-font-weight:600;}')
  })

  it('reaches the parts that declare their tokens outside the component root', () => {
    const { css } = resolveTheme({ components: { Select: { optionHeight: 52 }, Radio: { buttonBg: 'red' } } }, 'am-scope-x')
    expect(css).toContain(':where(.am-scope-x) .am-select-panel:not(')
    expect(css).toContain('.am-select-panel:where(.am-scope-x)')
    expect(css).toContain(':where(.am-scope-x) .am-radio-button:not(')
    expect(componentCss('select')).toMatch(/\.am-select-panel\s*\{\s*--am-select-/)
    expect(componentCss('radio')).toMatch(/\.am-radio-button\s*\{\s*--am-radio-button-/)
    expect(componentCss('cascader')).toMatch(/\.am-cascader-view\s*\{/)
    expect(componentCss('dropdown')).toMatch(/\.am-dropdown-layer\s*\{/)
    expect(componentCss('space')).toMatch(/\.am-space-addon\s*\{/)
  })

  // The old variable stays the one the css reads; its default reads the antdv-next name first.
  // So `theme.components.X.<pcName>` works, and an existing override of the old variable still wins.
  it.each(componentTokenAliases)('$component: $old falls back to $pc', ({ component, dir, pc, old }) => {
    const name = tokenToCssVarName(pc, component)
    const css = componentCss(dir)
    // either the default of the old variable reads the new one, or (shorthands, variables read
    // outside the theme root) one consumer reads both
    const linked = allDeclarations(css).filter(item => item.value.includes(`var(${name},`))
    expect(linked.some(item => item.prop === old || item.value.includes(`var(${old}`))).toBe(true)
    // the antdv-next name is never declared by the library, otherwise the fallback would be dead
    expect(declarations(css, name)).toEqual([])
  })

  it('covers every renamed token once', () => {
    const keys = componentTokenAliases.map(item => `${item.component}.${item.pc}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys.length).toBeGreaterThan(0)
  })
})
