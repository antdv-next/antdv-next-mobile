import type { TabBarItem } from '..'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import TabBar from '..'

const items: TabBarItem[] = [
  { key: 'home', title: 'Home', icon: (active: boolean) => h('i', { class: active ? 'icon-on' : 'icon-off' }) },
  { key: 'todo', title: 'Todo', icon: () => h('i', { class: 'todo' }), badge: 5 },
  { key: 'msg', title: 'Message', icon: 'M', badge: true },
  { key: 'me', title: 'Me', disabled: true },
]

describe('TabBar', () => {
  it('renders items and activates the first one by default', () => {
    const wrapper = mount(TabBar, { props: { items } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-tab-bar', 'am-tab-bar-bordered', 'am-tab-bar-safe-area']))
    const tabs = wrapper.findAll('.am-tab-bar-item')
    expect(tabs).toHaveLength(4)
    expect(tabs[0].classes()).toContain('am-tab-bar-item-active')
    expect(tabs[0].attributes('aria-selected')).toBe('true')
    expect(tabs[0].find('.icon-on').exists()).toBe(true)
    expect(tabs[1].find('.icon-on').exists()).toBe(false)
    expect(tabs[3].find('.am-tab-bar-item-icon').exists()).toBe(false)
    expect(tabs[3].classes()).toContain('am-tab-bar-item-disabled')
  })

  it('renders number badge and dot badge', () => {
    const wrapper = mount(TabBar, { props: { items: [...items, { key: 'x', title: 'X', badge: 'new' }] } })
    const tabs = wrapper.findAll('.am-tab-bar-item')
    expect(tabs[0].find('.am-tab-bar-badge').exists()).toBe(false)
    expect(tabs[1].find('.am-tab-bar-badge').text()).toBe('5')
    expect(tabs[2].find('.am-tab-bar-badge').classes()).toContain('am-tab-bar-badge-dot')
    expect(tabs[2].find('.am-tab-bar-badge').text()).toBe('')
    // without an icon the badge is attached to the title
    expect(tabs[4].find('.am-tab-bar-item-title .am-tab-bar-badge').text()).toBe('new')
  })

  it('works uncontrolled with defaultActiveKey', async () => {
    const wrapper = mount(TabBar, { props: { items, defaultActiveKey: 'todo' } })
    const tabs = wrapper.findAll('.am-tab-bar-item')
    expect(tabs[1].classes()).toContain('am-tab-bar-item-active')
    await tabs[2].trigger('click')
    expect(tabs[2].classes()).toContain('am-tab-bar-item-active')
    expect(wrapper.emitted('change')![0]).toEqual(['msg'])
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['msg'])
    // same key / disabled do nothing
    await tabs[2].trigger('click')
    await tabs[3].trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('works controlled', async () => {
    const wrapper = mount(TabBar, { props: { items, activeKey: 'home' } })
    const tabs = wrapper.findAll('.am-tab-bar-item')
    await tabs[1].trigger('click')
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['todo'])
    expect(tabs[0].classes()).toContain('am-tab-bar-item-active')
    await wrapper.setProps({ activeKey: 'todo' })
    expect(tabs[1].classes()).toContain('am-tab-bar-item-active')
  })

  it('icon / title slots take priority and receive the item context', () => {
    const wrapper = mount(TabBar, {
      props: { items },
      slots: {
        icon: ({ item, active }: any) => h('b', { class: 'slot-icon' }, `${item.key}:${active}`),
        title: ({ item, index }: any) => `${index}-${item.key}`,
      },
    })
    const tabs = wrapper.findAll('.am-tab-bar-item')
    expect(tabs[0].find('.slot-icon').text()).toBe('home:true')
    expect(tabs[1].find('.slot-icon').text()).toBe('todo:false')
    expect(tabs[0].find('.icon-on').exists()).toBe(false)
    expect(tabs[1].find('.am-tab-bar-item-title').text()).toBe('1-todo')
  })

  it('supports fixed, placeholder, safeArea, bordered and zIndex', () => {
    const wrapper = mount(TabBar, { props: { items, fixed: true, placeholder: true, safeArea: false, bordered: false, zIndex: 7 } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-tab-bar-fixed', 'am-tab-bar-placeholder']))
    expect(wrapper.classes()).not.toContain('am-tab-bar-safe-area')
    expect(wrapper.classes()).not.toContain('am-tab-bar-bordered')
    expect(wrapper.find('.am-tab-bar-content').attributes('style')).toContain('z-index: 7')
  })

  it('passes attrs, rootClass, classes and styles', () => {
    const wrapper = mount(TabBar, {
      props: { items, rootClass: 'root-cls', classes: { item: 'item-cls', badge: 'badge-cls' }, styles: { item: { color: 'red' } } },
      attrs: { 'class': 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-tab-bar-item').classes()).toContain('item-cls')
    expect(wrapper.find('.am-tab-bar-item').attributes('style')).toContain('color: red')
    expect(wrapper.find('.am-tab-bar-badge').classes()).toContain('badge-cls')
  })

  it('glass turns the theme switch on or off for this bar only', () => {
    const cls = (glass?: boolean) => mount(TabBar, { props: { items, glass } }).classes()
    expect(cls()).not.toContain('am-theme-glass')
    expect(cls()).not.toContain('am-theme-glass-off')
    expect(cls(true)).toContain('am-theme-glass')
    expect(cls(false)).toContain('am-theme-glass-off')
    expect(cls(false)).not.toContain('am-theme-glass')
  })

  describe('floating', () => {
    const width = 100
    /** jsdom has no layout: lay the items out in a row, from the right in rtl */
    function layout(wrapper: ReturnType<typeof mount>, rtl = false) {
      const tabs = wrapper.findAll('.am-tab-bar-item')
      tabs.forEach((tab, index) => {
        const left = (rtl ? tabs.length - 1 - index : index) * width
        tab.element.getBoundingClientRect = () => ({ left, right: left + width, width, top: 0, bottom: 50, height: 50, x: left, y: 0 }) as DOMRect
      })
      return wrapper.find('.am-tab-bar-content')
    }
    const at = (clientX: number, clientY = 10) => ({ touches: [{ clientX, clientY }] })
    const offset = (wrapper: ReturnType<typeof mount>) =>
      (wrapper.find('.am-tab-bar-indicator').element as HTMLElement).style.getPropertyValue('--am-tab-bar-indicator-offset')

    it('renders the indicator behind the active item and no hairline', async () => {
      expect(mount(TabBar, { props: { items } }).find('.am-tab-bar-indicator').exists()).toBe(false)
      const wrapper = mount(TabBar, { props: { items, floating: true, classes: { indicator: 'pill' }, styles: { indicator: { color: 'red' } } } })
      expect(wrapper.classes()).toContain('am-tab-bar-floating')
      expect(wrapper.classes()).not.toContain('am-tab-bar-bordered')
      expect(wrapper.find('.am-tab-bar-indicator').classes()).toContain('pill')
      expect(wrapper.find('.am-tab-bar-indicator').attributes('style')).toContain('color: red')
      expect(offset(wrapper)).toBe('0')
      await wrapper.findAll('.am-tab-bar-item')[2].trigger('click')
      expect(offset(wrapper)).toBe('2')
      // nothing to sit behind
      await wrapper.setProps({ activeKey: 'unknown' })
      expect(wrapper.find('.am-tab-bar-indicator').exists()).toBe(false)
    })

    it('follows the finger and selects on release', async () => {
      const wrapper = mount(TabBar, { props: { items, floating: true } })
      const content = layout(wrapper)
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(170))
      expect(wrapper.classes()).toContain('am-tab-bar-dragging')
      expect(offset(wrapper)).toBe('1.2')
      const tabs = wrapper.findAll('.am-tab-bar-item')
      expect(tabs[1].classes()).toContain('am-tab-bar-item-active')
      expect(tabs[0].attributes('aria-selected')).toBe('true')
      expect(wrapper.emitted('change')).toBeUndefined()
      await content.trigger('touchend')
      expect(wrapper.emitted('change')).toEqual([['todo']])
      expect(wrapper.classes()).not.toContain('am-tab-bar-dragging')
      expect(offset(wrapper)).toBe('1')
    })

    it('keeps following when the touched icon is replaced by the drag', async () => {
      const icon = (active: boolean) => (active ? h('b', { class: 'on' }) : h('i', { class: 'off' }))
      const wrapper = mount(TabBar, { props: { items: [{ key: 'a', icon }, { key: 'b', icon }, { key: 'c', icon }], floating: true } })
      layout(wrapper)
      const touched = wrapper.find('.am-tab-bar-item .on')
      await touched.trigger('touchstart', at(50))
      await touched.trigger('touchmove', at(150))
      expect(touched.element.isConnected).toBe(false)
      // a detached node still receives the rest of the gesture
      const send = async (type: string, touches: any[]) => {
        touched.element.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { touches }))
        await nextTick()
      }
      await send('touchmove', at(250).touches)
      expect(offset(wrapper)).toBe('2')
      await send('touchend', [])
      expect(wrapper.emitted('change')).toEqual([['c']])
      expect(wrapper.classes()).not.toContain('am-tab-bar-dragging')
    })

    it('goes back when released on a disabled item, cancelled or not accepted', async () => {
      const wrapper = mount(TabBar, { props: { items, floating: true, activeKey: 'home' } })
      const content = layout(wrapper)
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(999))
      expect(offset(wrapper)).toBe('3')
      await content.trigger('touchend')
      expect(wrapper.emitted('change')).toBeUndefined()
      expect(offset(wrapper)).toBe('0')

      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(150))
      await content.trigger('touchcancel')
      expect(wrapper.emitted('change')).toBeUndefined()

      // controlled and the parent keeps the key
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(150))
      await content.trigger('touchend')
      expect(wrapper.emitted('change')).toEqual([['todo']])
      expect(offset(wrapper)).toBe('0')
    })

    it('ignores taps and vertical moves, and only drags when floating', async () => {
      const wrapper = mount(TabBar, { props: { items, floating: true } })
      const content = layout(wrapper)
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(53))
      expect(wrapper.classes()).not.toContain('am-tab-bar-dragging')
      await content.trigger('touchend')
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(60, 80))
      expect(wrapper.classes()).not.toContain('am-tab-bar-dragging')
      await wrapper.setProps({ floating: false })
      await content.trigger('touchstart', at(50))
      await content.trigger('touchmove', at(150))
      await content.trigger('touchend')
      expect(wrapper.emitted('change')).toBeUndefined()
    })

    it('counts from the right in rtl', async () => {
      const wrapper = mount(TabBar, { props: { items, floating: true } })
      const content = layout(wrapper, true)
      await content.trigger('touchstart', at(350))
      await content.trigger('touchmove', at(250))
      expect(offset(wrapper)).toBe('1')
    })
  })
})
