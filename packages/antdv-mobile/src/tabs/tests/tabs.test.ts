import type { TabsItem } from '..'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Tabs from '..'
import ConfigProvider from '../../config-provider'

const items: TabsItem[] = [
  { key: '1', label: 'Tab 1', content: 'Content 1' },
  { key: '2', label: 'Tab 2', content: () => h('p', { class: 'c2' }, 'Content 2') },
  { key: '3', label: 'Tab 3', children: 'Content 3', disabled: true },
  { key: '4', label: 'Tab 4', content: 'Content 4', icon: () => h('i', { class: 'tab-icon' }) },
]

function swipe(wrapper: ReturnType<typeof mount>, from: number, to: number) {
  const body = wrapper.find('.am-tabs-body')
  return (async () => {
    await body.trigger('touchstart', { touches: [{ clientX: from, clientY: 0 }] })
    await body.trigger('touchmove', { touches: [{ clientX: (from + to) / 2, clientY: 0 }] })
    await body.trigger('touchmove', { touches: [{ clientX: to, clientY: 0 }] })
    await body.trigger('touchend')
  })()
}

describe('Tabs', () => {
  it('renders tabs, activates the first one and renders panes lazily', () => {
    const wrapper = mount(Tabs, { props: { items } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-tabs', 'am-tabs-top', 'am-tabs-line', 'am-tabs-stretch']))
    const tabs = wrapper.findAll('.am-tabs-tab')
    expect(tabs).toHaveLength(4)
    expect(tabs[0].classes()).toContain('am-tabs-tab-active')
    expect(tabs[2].classes()).toContain('am-tabs-tab-disabled')
    expect(tabs[3].find('.tab-icon').exists()).toBe(true)
    const panes = wrapper.findAll('.am-tabs-tabpane')
    expect(panes[0].text()).toBe('Content 1')
    expect(panes[0].classes()).toContain('am-tabs-tabpane-active')
    expect(panes[1].text()).toBe('')
    expect(wrapper.find('.am-tabs-ink-bar').exists()).toBe(true)
  })

  it('switches uncontrolled, keeps visited panes and emits events', async () => {
    const wrapper = mount(Tabs, { props: { items, defaultActiveKey: '2' } })
    const tabs = wrapper.findAll('.am-tabs-tab')
    const panes = wrapper.findAll('.am-tabs-tabpane')
    expect(panes[1].find('.c2').exists()).toBe(true)
    await tabs[3].trigger('click')
    expect(tabs[3].classes()).toContain('am-tabs-tab-active')
    expect(panes[3].text()).toBe('Content 4')
    expect(panes[1].find('.c2').exists()).toBe(true)
    expect(wrapper.emitted('change')![0]).toEqual(['4'])
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['4'])
    expect(wrapper.emitted('tabClick')![0][0]).toBe('4')
    // disabled: tabClick only
    await tabs[2].trigger('click')
    expect(wrapper.emitted('tabClick')).toHaveLength(2)
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('works controlled', async () => {
    const wrapper = mount(Tabs, { props: { items, activeKey: '1' } })
    const tabs = wrapper.findAll('.am-tabs-tab')
    await tabs[1].trigger('click')
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['2'])
    expect(tabs[0].classes()).toContain('am-tabs-tab-active')
    await wrapper.setProps({ activeKey: '2' })
    expect(tabs[1].classes()).toContain('am-tabs-tab-active')
  })

  it('supports destroyOnHidden and forceRender', async () => {
    const wrapper = mount(Tabs, {
      props: {
        destroyOnHidden: true,
        items: [
          { key: 'a', label: 'A', content: 'A content' },
          { key: 'b', label: 'B', content: 'B content', forceRender: true },
          { key: 'c', label: 'C', content: 'C content', destroyOnHidden: false },
        ],
      },
    })
    const tabs = wrapper.findAll('.am-tabs-tab')
    const panes = wrapper.findAll('.am-tabs-tabpane')
    expect(panes[1].text()).toBe('B content')
    expect(panes[2].text()).toBe('')
    await tabs[2].trigger('click')
    expect(panes[0].text()).toBe('')
    await tabs[0].trigger('click')
    expect(panes[2].text()).toBe('C content')
  })

  it('supports type, size, centered, stretch, placement and sticky', async () => {
    const wrapper = mount(Tabs, {
      props: { items, type: 'capsule', size: 'small', centered: true, tabPosition: 'bottom', sticky: true, offsetTop: 46 },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-tabs-capsule', 'am-tabs-sm', 'am-tabs-centered', 'am-tabs-bottom', 'am-tabs-sticky']))
    expect(wrapper.classes()).not.toContain('am-tabs-stretch')
    expect(wrapper.find('.am-tabs-ink-bar').exists()).toBe(false)
    expect(wrapper.find('.am-tabs-header').attributes('style')).toContain('top: calc(46 * var(--am-design-unit))')
    await wrapper.setProps({ tabPlacement: 'top', stretch: true, type: 'card' })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-tabs-top', 'am-tabs-stretch', 'am-tabs-card']))
    const many = mount(Tabs, { props: { items: Array.from({ length: 6 }, (_, i) => ({ key: i, label: `T${i}` })) } })
    expect(many.classes()).not.toContain('am-tabs-stretch')
  })

  it('renders labelRender / contentRender / default / extra slots', () => {
    const wrapper = mount(Tabs, {
      props: { items },
      slots: {
        labelRender: ({ item, index }: any) => `L${index}-${item.key}`,
        contentRender: ({ item }: any) => `slot-${item.key}`,
        leftExtra: 'left',
        rightExtra: 'right',
      },
    })
    expect(wrapper.findAll('.am-tabs-tab')[1].text()).toBe('L1-2')
    expect(wrapper.findAll('.am-tabs-tabpane')[0].text()).toBe('slot-1')
    expect(wrapper.findAll('.am-tabs-extra').map(e => e.text())).toEqual(['left', 'right'])

    const fallback = mount(Tabs, {
      props: { items: [{ key: 'x', label: 'X' }, { key: 'y', label: 'Y', content: 'own' }], defaultActiveKey: 'x' },
      slots: { default: ({ item }: any) => `default-${item.key}` },
    })
    expect(fallback.findAll('.am-tabs-tabpane')[0].text()).toBe('default-x')
  })

  it('animates panes on a track and follows the active index', async () => {
    const wrapper = mount(Tabs, { props: { items, animated: true } })
    const track = wrapper.find('.am-tabs-content')
    expect(track.classes()).toContain('am-tabs-content-track')
    expect(track.attributes('style')).toContain('translate3d(calc(0% + 0px), 0, 0)')
    await wrapper.findAll('.am-tabs-tab')[1].trigger('click')
    expect(track.attributes('style')).toContain('translate3d(calc(-100% + 0px), 0, 0)')
    const plain = mount(Tabs, { props: { items, animated: { inkBar: false } } })
    expect(plain.find('.am-tabs-content').classes()).not.toContain('am-tabs-content-track')
  })

  it('switches by swiping and skips disabled tabs', async () => {
    const wrapper = mount(Tabs, { props: { items, swipeable: true, defaultActiveKey: '2' } })
    const track = wrapper.find('.am-tabs-content')
    const body = wrapper.find('.am-tabs-body')
    await body.trigger('touchstart', { touches: [{ clientX: 200, clientY: 0 }] })
    await body.trigger('touchmove', { touches: [{ clientX: 150, clientY: 0 }] })
    expect(track.classes()).toContain('am-tabs-content-dragging')
    expect(track.attributes('style')).toContain('-50px')
    await body.trigger('touchmove', { touches: [{ clientX: 100, clientY: 0 }] })
    await body.trigger('touchend')
    expect(track.classes()).not.toContain('am-tabs-content-dragging')
    // tab 3 is disabled -> jumps to tab 4
    expect(wrapper.emitted('change')![0]).toEqual(['4'])
    // rubber band at the end, no change
    await swipe(wrapper, 200, 100)
    expect(wrapper.emitted('change')).toHaveLength(1)
    await swipe(wrapper, 100, 200)
    expect(wrapper.emitted('change')![1]).toEqual(['2'])
  })

  it('ignores vertical gestures and does nothing when not swipeable', async () => {
    const wrapper = mount(Tabs, { props: { items, swipeable: true } })
    const body = wrapper.find('.am-tabs-body')
    await body.trigger('touchstart', { touches: [{ clientX: 100, clientY: 0 }] })
    await body.trigger('touchmove', { touches: [{ clientX: 100, clientY: 80 }] })
    await body.trigger('touchend')
    expect(wrapper.emitted('change')).toBeUndefined()
    const fixed = mount(Tabs, { props: { items } })
    await swipe(fixed, 200, 50)
    expect(fixed.emitted('change')).toBeUndefined()
  })

  it('reverses the swipe direction in RTL', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { direction: 'rtl' },
      slots: { default: () => h(Tabs, { items, swipeable: true }) },
    })
    const tabs = wrapper.findComponent(Tabs)
    await swipe(tabs as any, 100, 200)
    expect(tabs.emitted('change')![0]).toEqual(['2'])
    await nextTick()
    expect(wrapper.find('.am-tabs-content').attributes('style')).toContain('calc(100% + 0px)')
  })

  it('passes attrs, rootClass, classes, styles and ConfigProvider size', () => {
    const wrapper = mount(Tabs, {
      props: {
        items,
        rootClass: 'root-cls',
        classes: { header: 'header-cls', item: 'item-cls', content: 'content-cls', indicator: 'ink-cls', body: 'body-cls' },
        styles: { item: { color: 'red' } },
      },
      attrs: { 'class': 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-tabs-header').classes()).toContain('header-cls')
    expect(wrapper.find('.am-tabs-tab').classes()).toContain('item-cls')
    expect(wrapper.find('.am-tabs-tab').attributes('style')).toContain('color: red')
    expect(wrapper.find('.am-tabs-tabpane').classes()).toContain('content-cls')
    expect(wrapper.find('.am-tabs-ink-bar').classes()).toContain('ink-cls')
    expect(wrapper.find('.am-tabs-body').classes()).toContain('body-cls')

    const sized = mount(ConfigProvider, {
      props: { componentSize: 'large' },
      slots: { default: () => h(Tabs, { items }) },
    })
    expect(sized.find('.am-tabs').classes()).toContain('am-tabs-lg')
  })

  it('applies item class / style to the pane, like antdv-next', () => {
    const wrapper = mount(Tabs, {
      props: { items: [{ key: 'a', label: 'A', content: 'A', class: 'pane-cls', style: { padding: '8px' } }] },
    })
    const pane = wrapper.find('.am-tabs-tabpane')
    expect(pane.classes()).toContain('pane-cls')
    expect(pane.attributes('style')).toContain('padding: 8px')
    expect(wrapper.find('.am-tabs-tab').classes()).not.toContain('pane-cls')
  })

  it('exposes nativeElement', () => {
    const wrapper = mount(Tabs, { props: { items } })
    expect((wrapper.vm as any).nativeElement).toBe(wrapper.element)
  })

  it('emits tabClick with the keyboard event on enter', async () => {
    const wrapper = mount(Tabs, { props: { items } })
    await wrapper.findAll('.am-tabs-tab')[1].trigger('keydown', { key: 'Enter' })
    const [key, event] = wrapper.emitted('tabClick')![0] as [string, KeyboardEvent]
    expect(key).toBe('2')
    expect(event.type).toBe('keydown')
    expect(wrapper.emitted('change')![0]).toEqual(['2'])
  })

  it('renders tabBarExtraContent and lets the slots win', () => {
    const plain = mount(Tabs, { props: { items, tabBarExtraContent: 'more' } })
    expect(plain.findAll('.am-tabs-extra').map(e => e.text())).toEqual(['more'])
    expect(plain.find('.am-tabs-header').element.lastElementChild!.textContent).toBe('more')

    const vnode = mount(Tabs, { props: { items, tabBarExtraContent: h('b', { class: 'extra-node' }, 'node') } })
    expect(vnode.find('.am-tabs-extra .extra-node').exists()).toBe(true)

    const both = mount(Tabs, {
      props: { items, tabBarExtraContent: { left: 'L', right: () => h('i', 'R') } },
      slots: { rightExtra: 'slot' },
    })
    expect(both.findAll('.am-tabs-extra').map(e => e.text())).toEqual(['L', 'slot'])

    expect(mount(Tabs, { props: { items, tabBarExtraContent: {} } }).find('.am-tabs-extra').exists()).toBe(false)
    expect(mount(Tabs, { props: { items } }).find('.am-tabs-extra').exists()).toBe(false)
  })

  describe('layout', () => {
    /** every tab is 100px wide, the tab bar shows 300px */
    function mockLayout(wrapper: ReturnType<typeof mount>) {
      const nav = wrapper.find('.am-tabs-nav').element as HTMLElement
      nav.getBoundingClientRect = () => ({ left: 0, right: 300, width: 300 }) as DOMRect
      wrapper.findAll('.am-tabs-tab').forEach((tab, index) => {
        const el = tab.element as HTMLElement
        Object.defineProperty(el, 'offsetLeft', { configurable: true, get: () => index * 100 })
        Object.defineProperty(el, 'offsetWidth', { configurable: true, get: () => 100 })
        el.getBoundingClientRect = () => {
          const left = index * 100 - nav.scrollLeft
          return { left, right: left + 100, width: 100 } as DOMRect
        }
      })
      return nav
    }
    const many: TabsItem[] = Array.from({ length: 10 }, (_, i) => ({ key: i, label: `T${i}` }))

    async function scrollTo(props: Record<string, any>, key: number, from = 0) {
      const wrapper = mount(Tabs, { props: { items: many, defaultActiveKey: 0, ...props } })
      const nav = mockLayout(wrapper)
      nav.scrollLeft = from
      nav.scrollTo = vi.fn()
      await wrapper.findAll('.am-tabs-tab')[key].trigger('click')
      await nextTick()
      await nextTick()
      return nav.scrollTo as ReturnType<typeof vi.fn>
    }

    it('scrolls the active tab to scrollPosition', async () => {
      expect((await scrollTo({}, 5)).mock.calls[0][0]).toEqual({ left: 400, behavior: 'smooth' })
      expect((await scrollTo({ scrollPosition: 'center' }, 5)).mock.calls[0][0].left).toBe(400)
      expect((await scrollTo({ scrollPosition: 'start' }, 5)).mock.calls[0][0].left).toBe(500)
      expect((await scrollTo({ scrollPosition: 'end' }, 5)).mock.calls[0][0].left).toBe(300)
      // a number is a ratio between start (0) and end (1), clamped
      expect((await scrollTo({ scrollPosition: 0.25 }, 5)).mock.calls[0][0].left).toBe(450)
      expect((await scrollTo({ scrollPosition: 0 }, 5)).mock.calls[0][0].left).toBe(500)
      expect((await scrollTo({ scrollPosition: 20 }, 5)).mock.calls[0][0].left).toBe(300)
      // NaN falls back to auto
      expect(await scrollTo({ scrollPosition: Number.NaN }, 2)).not.toHaveBeenCalled()
      // relative to the current scroll offset
      expect((await scrollTo({ scrollPosition: 'start' }, 5, 150)).mock.calls[0][0].left).toBe(500)
    })

    it('only scrolls hidden tabs with scrollPosition auto', async () => {
      expect(await scrollTo({ scrollPosition: 'auto' }, 2)).not.toHaveBeenCalled()
      expect((await scrollTo({ scrollPosition: 'auto' }, 5)).mock.calls[0][0].left).toBe(300)
      expect((await scrollTo({ scrollPosition: 'auto' }, 1, 250)).mock.calls[0][0].left).toBe(100)
    })

    it('mirrors start / end in RTL', async () => {
      const wrapper = mount(ConfigProvider, {
        props: { direction: 'rtl' },
        slots: { default: () => h(Tabs, { items: many, defaultActiveKey: 0, scrollPosition: 'start' }) },
      })
      const nav = mockLayout(wrapper as any)
      nav.scrollTo = vi.fn()
      await wrapper.findAll('.am-tabs-tab')[5].trigger('click')
      await nextTick()
      await nextTick()
      expect((nav.scrollTo as any).mock.calls[0][0].left).toBe(300)
    })

    it('sizes and aligns the ink bar with indicator', async () => {
      const wrapper = mount(Tabs, { props: { items: many, defaultActiveKey: 0 } })
      mockLayout(wrapper)
      const ink = () => wrapper.find('.am-tabs-ink-bar').attributes('style')!
      await wrapper.findAll('.am-tabs-tab')[2].trigger('click')
      await nextTick()
      await nextTick()
      expect(ink()).toContain('translate3d(250px, 0, 0) translateX(-50%)')
      expect(ink()).not.toContain('width')

      await wrapper.setProps({ indicator: { size: 40 } })
      expect(ink()).toContain('width: calc(40 * var(--am-design-unit))')

      await wrapper.setProps({ indicator: { size: (origin: number) => origin - 20, align: 'start' } })
      await nextTick()
      expect(ink()).toContain('width: 80px')
      expect(ink()).toContain('translate3d(200px, 0, 0) translateX(0)')

      await wrapper.setProps({ indicator: { align: 'end' } })
      await nextTick()
      expect(ink()).toContain('translate3d(300px, 0, 0) translateX(-100%)')
      expect(ink()).not.toContain('width')
    })
  })

  it('activates the tab at the same index when the active one is removed', async () => {
    const list: TabsItem[] = [
      { key: 'a', label: 'A', content: 'A' },
      { key: 'b', label: 'B', content: 'B' },
      { key: 'c', label: 'C', content: 'C', disabled: true },
      { key: 'd', label: 'D', content: 'D' },
    ]
    const wrapper = mount(Tabs, { props: { items: list, defaultActiveKey: 'b' } })
    // c takes the index of b but is disabled -> d
    await wrapper.setProps({ items: list.filter(item => item.key !== 'b') })
    expect(wrapper.emitted('change')![0]).toEqual(['d'])
    expect(wrapper.find('.am-tabs-tab-active').text()).toBe('D')
    expect(wrapper.find('.am-tabs-tabpane-active').text()).toBe('D')
    // last one removed -> falls back to the previous enabled tab
    await wrapper.setProps({ items: list.slice(0, 1) })
    expect(wrapper.emitted('change')![1]).toEqual(['a'])
    // nothing to select
    await wrapper.setProps({ items: [] })
    expect(wrapper.emitted('change')).toHaveLength(2)
  })

  it('selects the first enabled tab when items arrive later', async () => {
    const wrapper = mount(Tabs, { props: { items: [] as TabsItem[] } })
    await wrapper.setProps({ items })
    expect(wrapper.findAll('.am-tabs-tab')[0].classes()).toContain('am-tabs-tab-active')
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['1'])
  })

  it('asks a controlled parent for a new key only when the active tab was removed', async () => {
    const wrapper = mount(Tabs, { props: { items: [] as TabsItem[], activeKey: '2' } })
    // the key points to a tab that is not there yet: left alone
    await wrapper.setProps({ items })
    expect(wrapper.emitted('update:activeKey')).toBeUndefined()
    expect(wrapper.findAll('.am-tabs-tab')[1].classes()).toContain('am-tabs-tab-active')
    await wrapper.setProps({ items: items.filter(item => item.key !== '2') })
    expect(wrapper.emitted('update:activeKey')![0]).toEqual(['4'])
  })
})
