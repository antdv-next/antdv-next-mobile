import { describe, expect, it } from 'vitest'
import theme, { applyTheme, cssVar, tokenToCssVarName } from '..'
import { mergeTheme, resolveTheme, toKebab, tokenValue } from '../util'

describe('theme util', () => {
  it('converts token names to css variables', () => {
    expect(toKebab('fontSizeSM')).toBe('font-size-sm')
    expect(toKebab('fontSizeHeading1')).toBe('font-size-heading-1')
    expect(toKebab('paddingXXS')).toBe('padding-xxs')
    expect(toKebab('NavBar')).toBe('nav-bar')
    expect(tokenToCssVarName('colorPrimary')).toBe('--am-color-primary')
    expect(tokenToCssVarName('borderRadius', 'Button')).toBe('--am-button-border-radius')
    expect(cssVar('colorBgContainer')).toBe('var(--am-color-bg-container)')
  })

  it('adds px to numeric tokens except unitless ones', () => {
    expect(tokenValue('borderRadius', 8)).toBe('calc(8 * var(--am-design-unit))')
    expect(tokenValue('lineHeight', 1.5)).toBe('1.5')
    expect(tokenValue('zIndexPopupBase', 2000)).toBe('2000')
    expect(tokenValue('opacityDisabled', 0.4)).toBe('0.4')
    expect(tokenValue('colorPrimary', '#000')).toBe('#000')
  })

  it('resolves algorithms into class names', () => {
    expect(resolveTheme().className).toEqual(['am-theme'])
    expect(resolveTheme({ algorithm: theme.darkAlgorithm }).className).toEqual(['am-theme', 'am-theme-dark'])
    expect(resolveTheme({ algorithm: 'default' }).className).toEqual(['am-theme', 'am-theme-light'])
    const combined = resolveTheme({ algorithm: [theme.darkAlgorithm, theme.compactAlgorithm] })
    expect(combined.className).toEqual(['am-theme', 'am-theme-dark', 'am-theme-compact'])
    expect(combined.isDark).toBe(true)
  })

  it('resolves global tokens into inline variables and component tokens into a scoped stylesheet', () => {
    const config = {
      token: { colorPrimary: '#00b96b', borderRadius: 12, lineHeight: 1.4 },
      components: { Button: { height: 44 }, NavBar: { height: 50 } },
    }
    const resolved = resolveTheme(config, 'am-scope-x')
    expect(resolved.style).toEqual({
      '--am-color-primary': '#00b96b',
      '--am-border-radius': 'calc(12 * var(--am-design-unit))',
      '--am-line-height': '1.4',
    })
    expect(resolved.className).toContain('am-scope-x')
    expect(resolved.css).toContain('.am-button:where(.am-scope-x)')
    expect(resolved.css).toContain('.am-scope-x .am-theme-isolated:not(.am-scope-x)')
    expect(resolved.css).toContain('{--am-button-height:calc(44 * var(--am-design-unit));}')
    expect(resolved.css).toContain(':where(.am-scope-x) .am-nav-bar-root')
    expect(resolved.css).toContain('{--am-nav-bar-height:calc(50 * var(--am-design-unit));}')
    // without a scope there is nowhere to put component tokens
    expect(resolveTheme(config).css).toBe('')
  })

  it('glass is a switch on the scope, composes with algorithms and can be turned off again', () => {
    expect(resolveTheme({ token: { colorPrimary: 'red' } }).className.join(' ')).not.toContain('glass')
    const on = resolveTheme({ algorithm: 'dark', token: { glass: true } })
    expect(on.className).toEqual(['am-theme', 'am-theme-dark', 'am-theme-glass'])
    expect(on.style).toEqual({})

    const parent = { token: { glass: true } }
    expect(resolveTheme(mergeTheme(parent, { algorithm: 'dark' })).className).toContain('am-theme-glass')
    const off = resolveTheme(mergeTheme(parent, { token: { glass: false } })).className
    expect(off).toContain('am-theme-glass-off')
    expect(off).not.toContain('am-theme-glass')
    expect(resolveTheme(mergeTheme(parent, { inherit: false })).className).not.toContain('am-theme-glass')
  })
  it('carries a user line color past the glass switches', () => {
    const resolved = resolveTheme({ token: { colorBorder: '#f00', colorBorderSecondary: '#0f0', colorSplit: '#00f' } })
    expect(resolved.style).toMatchObject({
      '--am-color-border': '#f00',
      '--am-color-border-user': '#f00',
      '--am-color-border-secondary': '#0f0',
      '--am-color-border-secondary-user': '#0f0',
    })
    expect(resolved.style['--am-color-split-user']).toBeUndefined()
    // an isolated scope clears the carrier with the token
    const isolated = resolveTheme(mergeTheme({ token: { colorBorder: '#f00' } }, { inherit: false }), 'am-scope-y')
    expect(isolated.css).toContain('--am-color-border:initial;')
    expect(isolated.css).toContain('--am-color-border-user:initial;')
  })

  it('writes glass tokens with the unit css expects', () => {
    expect(resolveTheme({ token: { glassBlur: 24, glassSaturate: 1.5, glassOpacity: 0.07, glassOpacityElevated: '80%' } }).style).toEqual({
      '--am-glass-blur': 'calc(24 * var(--am-design-unit))',
      '--am-glass-saturate': '1.5',
      '--am-glass-opacity': '7%',
      '--am-glass-opacity-elevated': '80%',
    })
  })

  it('clamps numeric glass opacities to 0 to 1', () => {
    expect(resolveTheme({ token: { glassOpacity: 68, glassOpacityElevated: -0.5 } }).style).toEqual({
      '--am-glass-opacity': '100%',
      '--am-glass-opacity-elevated': '0%',
    })
  })

  it('keeps hairlines in px and treats the unit token as a real length', () => {
    const resolved = resolveTheme({ token: { lineWidth: 1, borderRadiusLG: 999, unit: 2 } })
    expect(resolved.style).toEqual({
      '--am-line-width': '1px',
      '--am-border-radius-lg': '999px',
      '--am-unit': '2px',
    })
    // size tokens are derived from the unit: the scope re-declares them
    expect(resolved.className).toContain('am-theme-unit')
    expect(resolveTheme({ token: { unit: 'calc(100vw / 375)' } }).style['--am-unit']).toBe('calc(100vw / 375)')
    expect(resolveTheme({ token: { borderRadius: 4 } }).className).not.toContain('am-theme-unit')
  })

  it('designWidth defines the length of the numbers given by the user', () => {
    const resolved = resolveTheme({ token: { designWidth: 750, borderRadius: 16 } })
    expect(resolved.style).toEqual({
      '--am-design-unit': 'calc(var(--am-unit) * 375 / 750)',
      '--am-border-radius': 'calc(16 * var(--am-design-unit))',
    })
    expect(resolveTheme({ token: { designWidth: 375 } }).style).toEqual({ '--am-design-unit': 'var(--am-unit)' })
    expect(resolveTheme({ token: { designWidth: 0 } }).style).toEqual({})
  })

  it('resolves the motion seeds like antdv-next', () => {
    const durations = (fast: string, mid: string, slow: string) => ({
      '--am-motion-duration-fast': fast,
      '--am-motion-duration-mid': mid,
      '--am-motion-duration-slow': slow,
    })
    // `motion: false` zeroes every duration, explicit ones included
    expect(resolveTheme({ token: { motion: false, motionDurationMid: '1s' } }).style).toEqual(durations('0s', '0s', '0s'))
    // base + unit * 1 | 2 | 3, and the seeds are not css variables of their own
    expect(resolveTheme({ token: { motionUnit: 0.2, motionBase: 0.1 } }).style).toEqual(durations('0.3s', '0.5s', '0.7s'))
    // an explicit duration wins over the seeds; a number is milliseconds
    expect(resolveTheme({ token: { motionUnit: 0.2, motionDurationMid: 250 } }).style).toEqual(durations('0.2s', '250ms', '0.6s'))
    // `motion: true` declares the defaults again through a class (reduced motion still applies to it),
    // so it turns motion back on below a provider that turned it off
    const restored = resolveTheme(mergeTheme({ token: { motion: false } }, { token: { motion: true } }))
    expect(restored.style).toEqual({})
    expect(restored.className).toContain('am-theme-motion')
    expect(resolveTheme({ token: { motion: false } }).className).not.toContain('am-theme-motion')
    expect(resolveTheme({ token: { motionEaseOut: 'linear' } }).style).toEqual({ '--am-motion-ease-out': 'linear' })
  })

  it('merges with the parent theme unless inherit is false', () => {
    const parent = { algorithm: 'dark' as const, token: { colorPrimary: 'red', borderRadius: 2 }, components: { Button: { height: 40 } } }
    const merged = mergeTheme(parent, { token: { borderRadius: 10 }, components: { Button: { fontSize: 18 } } })!
    expect(merged.algorithm).toBe('dark')
    expect(merged.token).toEqual({ colorPrimary: 'red', borderRadius: 10 })
    expect(merged.components!.Button).toEqual({ height: 40, fontSize: 18 })
    expect(mergeTheme(parent, { inherit: false, token: { borderRadius: 10 } })!.token).toEqual({ borderRadius: 10 })
    expect(resolveTheme({ inherit: false }).className).toContain('am-theme-isolated')
    expect(mergeTheme(parent, undefined)).toBe(parent)
  })

  it('clears custom properties on an isolated provider and its nested popup scopes', () => {
    const parent = { token: { brandAccent: 'red' }, components: { Button: { height: 80 } } }
    const isolated = mergeTheme(parent, { inherit: false })
    const nested = resolveTheme(mergeTheme(isolated, { inherit: true, token: { colorPrimary: 'blue' } }), 'nested')
    expect(nested.className).toContain('am-theme-isolated')
    expect(nested.css).toContain(':where(.nested){--am-brand-accent:initial;--am-button-height:initial;}')
    expect(nested.style['--am-color-primary']).toBe('blue')
  })

  it('applyTheme writes to <html> and can be reverted / replaced', () => {
    const root = document.documentElement
    const revert = applyTheme({ algorithm: 'dark', token: { colorPrimary: '#f00' } })
    expect(root.classList.contains('am-theme-dark')).toBe(true)
    expect(root.style.getPropertyValue('--am-color-primary')).toBe('#f00')

    applyTheme({ algorithm: 'compact', components: { Button: { height: 50 } } })
    expect(document.getElementById('am-theme-global')!.textContent).toContain('--am-button-height:calc(50 * var(--am-design-unit))')
    expect(root.classList.contains('am-theme-dark')).toBe(false)
    expect(root.classList.contains('am-theme-compact')).toBe(true)
    expect(root.style.getPropertyValue('--am-color-primary')).toBe('')

    revert()
    applyTheme()()
    expect(root.classList.contains('am-theme-compact')).toBe(false)
    expect(root.classList.contains('am-theme')).toBe(false)
    expect(document.getElementById('am-theme-global')).toBeNull()
  })
})
