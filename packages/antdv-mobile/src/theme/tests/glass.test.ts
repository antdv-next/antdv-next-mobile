import type { Component } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { glassClass, withGlass } from '../../_util'
import {
  ActionSheet,
  BackTop,
  Calendar,
  Card,
  Cascader,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  DateRangePicker,
  Drawer,
  FloatButton,
  FloatButtonGroup,
  Modal,
  NavBar,
  Picker,
  Popover,
  Popup,
  Select,
  ShareSheet,
  TabBar,
  TimePicker,
  TimeRangePicker,
} from '../../components'

describe('glass prop helpers', () => {
  it('glassClass maps the prop to the switch of the theme', () => {
    expect(glassClass()).toBeUndefined()
    expect(glassClass(true)).toBe('am-theme-glass')
    expect(glassClass(false)).toBe('am-theme-glass-off')
  })

  it('withGlass replaces the switch of the provider on a teleported root', () => {
    const theme = ['am-theme', 'am-theme-light', 'am-theme-glass']
    expect(withGlass(theme)).toBe(theme)
    expect(withGlass(theme, false)).toEqual(['am-theme', 'am-theme-light', 'am-theme-glass-off'])
    expect(withGlass(['am-theme', 'am-theme-glass-off'], true)).toEqual(['am-theme', 'am-theme-glass'])
    expect(withGlass(undefined, true)).toEqual(['am-theme-glass'])
  })
})

/** Mounts `component` inside a provider with `theme.token.glass` and returns the classes of `root`. */
async function rootClasses(component: Component, props: Record<string, unknown>, root: string, providerGlass?: boolean) {
  const wrapper = mount(ConfigProvider, {
    props: { theme: { token: { glass: providerGlass } } },
    slots: { default: () => h(component, props, { default: () => h('span', 'trigger') }) },
    attachTo: document.body,
  })
  await nextTick()
  await nextTick()
  const el = document.querySelector(root) ?? wrapper.element.querySelector(root)
  expect(el, root).not.toBeNull()
  return [...el!.classList]
}

const inPage: [string, Component, Record<string, unknown>, string][] = [
  ['NavBar', NavBar, { title: 'Title' }, '.am-nav-bar'],
  ['TabBar', TabBar, { items: [{ key: 'a', title: 'A' }] }, '.am-tab-bar'],
  ['Card', Card, { title: 'Title' }, '.am-card'],
  ['FloatButton', FloatButton, {}, '.am-float-button'],
  ['FloatButtonGroup', FloatButtonGroup, {}, '.am-float-button-group'],
  ['BackTop', BackTop, { visibilityHeight: 0 }, '.am-back-top'],
]

const layers: [string, Component, Record<string, unknown>, string][] = [
  ['Popup', Popup, { open: true }, '.am-popup-root'],
  ['Modal', Modal, { open: true, title: 'Title' }, '.am-modal-root'],
  ['ActionSheet', ActionSheet, { open: true, actions: [{ key: 'a', text: 'A' }] }, '.am-action-sheet-root'],
  ['ShareSheet', ShareSheet, { open: true, options: [] }, '.am-share-sheet-root'],
  ['Drawer', Drawer, { open: true }, '.am-drawer-root'],
  ['Popover', Popover, { open: true, content: 'Content' }, '.am-popover'],
  ['Calendar', Calendar, { poppable: true, open: true }, '.am-calendar-popup-root'],
  ['Picker', Picker, { open: true, columns: [] }, '.am-picker-popup-root'],
  ['Select', Select, { open: true, options: [] }, '.am-picker-popup-root'],
  ['Cascader', Cascader, { open: true, options: [] }, '.am-picker-popup-root'],
  ['DatePicker', DatePicker, { open: true }, '.am-picker-popup-root'],
  ['DateRangePicker', DateRangePicker, { open: true }, '.am-picker-popup-root'],
  ['TimePicker', TimePicker, { open: true }, '.am-picker-popup-root'],
  ['TimeRangePicker', TimeRangePicker, { open: true }, '.am-picker-popup-root'],
  ['ColorPicker', ColorPicker, { open: true }, '.am-picker-popup-root'],
]

describe('glass prop on every glass surface', () => {
  it.each([...inPage, ...layers])('%s follows the theme without the prop', async (_, component, props, root) => {
    const classes = await rootClasses(component, props, root)
    expect(classes).not.toContain('am-theme-glass-off')
    // a layer carries the switch of its provider, a component in the page inherits it from the provider
    expect(classes.filter(name => name === 'am-theme-glass')).toHaveLength(0)
  })

  it.each([...inPage, ...layers])('%s turns glass on by itself', async (_, component, props, root) => {
    const classes = await rootClasses(component, { ...props, glass: true }, root)
    expect(classes).toContain('am-theme-glass')
    expect(classes).not.toContain('am-theme-glass-off')
  })

  it.each([...inPage, ...layers])('%s stays opaque under a glass provider', async (_, component, props, root) => {
    const classes = await rootClasses(component, { ...props, glass: false }, root, true)
    expect(classes).toContain('am-theme-glass-off')
    expect(classes).not.toContain('am-theme-glass')
  })

  it('a teleported layer keeps the switch of its provider without the prop', async () => {
    expect(await rootClasses(Modal, { open: true, title: 'Title' }, '.am-modal-root', true)).toContain('am-theme-glass')
  })

  it('Modal.confirm passes glass to the dialog', async () => {
    const { destroy } = Modal.confirm({ title: 'Title', glass: true })
    await nextTick()
    await nextTick()
    expect(document.querySelector('.am-modal-root')?.classList).toContain('am-theme-glass')
    destroy()
  })
})
