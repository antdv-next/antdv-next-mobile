import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import FloatButton, { BackTop, FloatButtonGroup } from '..'
import ConfigProvider from '../../config-provider'

const wait = (ms = 80) => new Promise(resolve => setTimeout(resolve, ms))

function touches(clientX: number, clientY: number) {
  return { touches: [{ clientX, clientY }], changedTouches: [{ clientX, clientY }] }
}

function mockRect(el: Element, rect: { left: number, top: number, width: number, height: number }) {
  el.getBoundingClientRect = () => ({
    ...rect,
    right: rect.left + rect.width,
    bottom: rect.top + rect.height,
    x: rect.left,
    y: rect.top,
    toJSON() {},
  })
}

describe('FloatButton', () => {
  it('exposes sub components as statics', () => {
    expect(FloatButton.Group).toBe(FloatButtonGroup)
    expect(FloatButton.BackTop).toBe(BackTop)
  })

  it('renders a circle default button with the fallback icon', () => {
    const wrapper = mount(FloatButton)
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button', 'am-float-button-default', 'am-float-button-circle']))
    expect(wrapper.find('.am-float-button-icon .anticon').exists()).toBe(true)
    expect(wrapper.find('.am-float-button-content').exists()).toBe(false)
  })

  it('supports type / shape / content / description / href', () => {
    const wrapper = mount(FloatButton, {
      props: { type: 'primary', shape: 'square', content: 'Help', href: 'https://example.com', target: '_blank' },
    })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('https://example.com')
    expect(wrapper.attributes('target')).toBe('_blank')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button-primary', 'am-float-button-square', 'am-float-button-with-content']))
    expect(wrapper.find('.am-float-button-content').text()).toBe('Help')
    // content only: no fallback icon
    expect(wrapper.find('.am-float-button-icon').exists()).toBe(false)

    const legacy = mount(FloatButton, { props: { description: 'Desc' } })
    expect(legacy.find('.am-float-button-content').text()).toBe('Desc')
  })

  it('icon / default slots win over props', () => {
    const wrapper = mount(FloatButton, {
      props: { icon: () => h('i', { class: 'prop-icon' }), content: 'prop' },
      slots: { icon: () => h('i', { class: 'slot-icon' }), default: 'slot' },
    })
    expect(wrapper.find('.slot-icon').exists()).toBe(true)
    expect(wrapper.find('.prop-icon').exists()).toBe(false)
    expect(wrapper.find('.am-float-button-content').text()).toBe('slot')
    const byProp = mount(FloatButton, { props: { icon: () => h('i', { class: 'prop-icon' }) } })
    expect(byProp.find('.prop-icon').exists()).toBe(true)
  })

  it('renders the badge', async () => {
    const wrapper = mount(FloatButton, { props: { badge: { count: 5 } } })
    expect(wrapper.find('.am-float-button-badge').text()).toBe('5')
    await wrapper.setProps({ badge: { count: 120, overflowCount: 99, color: 'blue' } })
    expect(wrapper.find('.am-float-button-badge').text()).toBe('99+')
    expect(wrapper.find('.am-float-button-badge').attributes('style')).toContain('background: blue')
    await wrapper.setProps({ badge: { dot: true } })
    expect(wrapper.find('.am-float-button-badge').classes()).toContain('am-float-button-badge-dot')
    expect(wrapper.find('.am-float-button-badge').text()).toBe('')
    await wrapper.setProps({ badge: { count: 0 } })
    expect(wrapper.find('.am-float-button-badge').exists()).toBe(false)
    await wrapper.setProps({ badge: { count: 0, showZero: true } })
    expect(wrapper.find('.am-float-button-badge').text()).toBe('0')
  })

  it('emits click and passes attrs, rootClass, classes and styles', async () => {
    const wrapper = mount(FloatButton, {
      props: {
        content: 'c',
        icon: 'i',
        ariaLabel: 'label',
        rootClass: 'root-cls',
        classes: { root: 'r', icon: 'ic', content: 'ct' },
        styles: { root: { position: 'absolute' }, content: { color: 'red' } },
      },
      attrs: { 'class': 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls', 'r']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.attributes('aria-label')).toBe('label')
    expect(wrapper.attributes('style')).toContain('position: absolute')
    expect(wrapper.find('.am-float-button-icon').classes()).toContain('ic')
    expect(wrapper.find('.am-float-button-content').classes()).toContain('ct')
    expect(wrapper.find('.am-float-button-content').attributes('style')).toContain('color: red')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('exposes nativeElement', () => {
    const wrapper = mount(FloatButton)
    expect((wrapper.vm as any).nativeElement).toBe(wrapper.element)
  })

  it('disabled blocks click and drag', async () => {
    const wrapper = mount(FloatButton, { props: { disabled: true, draggable: true }, attachTo: document.body })
    expect(wrapper.classes()).toContain('am-float-button-disabled')
    expect(wrapper.classes()).not.toContain('am-float-button-draggable')
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
    await wrapper.setProps({ disabled: false })
    expect(wrapper.classes()).not.toContain('am-float-button-disabled')
    expect(wrapper.attributes('disabled')).toBeUndefined()
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('a disabled link loses its href and swallows the click', async () => {
    const wrapper = mount(FloatButton, { props: { disabled: true, href: 'https://example.com', target: '_blank' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('target')).toBeUndefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    const event = new MouseEvent('click', { cancelable: true, bubbles: true })
    wrapper.element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('follows ConfigProvider componentDisabled, the prop wins', () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentDisabled: true },
      slots: { default: () => [h(FloatButton, { class: 'a' }), h(FloatButton, { class: 'b', disabled: false })] },
    })
    expect(wrapper.find('.a').classes()).toContain('am-float-button-disabled')
    expect(wrapper.find('.b').classes()).not.toContain('am-float-button-disabled')
  })

  describe('draggable', () => {
    it('follows the finger inside the viewport and emits the new offset', async () => {
      const wrapper = mount(FloatButton, { props: { draggable: true, gap: 10 }, attachTo: document.body })
      expect(wrapper.classes()).toContain('am-float-button-draggable')
      mockRect(wrapper.element, { left: 900, top: 600, width: 48, height: 48 })
      await wrapper.trigger('touchstart', touches(910, 610))
      expect(wrapper.classes()).toContain('am-float-button-dragging')
      await wrapper.trigger('touchmove', touches(810, 510))
      expect(wrapper.attributes('style')).toContain('translate3d(800px, 500px, 0)')
      // clamped to the viewport (1024 x 768 in jsdom) minus the gap
      await wrapper.trigger('touchmove', touches(2000, -500))
      expect(wrapper.attributes('style')).toContain('translate3d(966px, 10px, 0)')
      await wrapper.trigger('touchend')
      expect(wrapper.classes()).not.toContain('am-float-button-dragging')
      expect(wrapper.emitted('update:offset')![0]).toEqual([{ x: 966, y: 10 }])
      expect(wrapper.emitted('offsetChange')![0]).toEqual([{ x: 966, y: 10 }])

      // the click that follows a drag is swallowed, later clicks are not
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
      await wait(10)
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('a tap does not move the button', async () => {
      const wrapper = mount(FloatButton, { props: { draggable: true }, attachTo: document.body })
      mockRect(wrapper.element, { left: 900, top: 600, width: 48, height: 48 })
      await wrapper.trigger('touchstart', touches(910, 610))
      await wrapper.trigger('touchmove', touches(912, 611))
      await wrapper.trigger('touchend')
      expect(wrapper.emitted('update:offset')).toBeUndefined()
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('restricts to an axis and snaps to the nearest edge with magnetic', async () => {
      const wrapper = mount(FloatButton, { props: { draggable: true, axis: 'y', gap: 10 }, attachTo: document.body })
      mockRect(wrapper.element, { left: 900, top: 600, width: 48, height: 48 })
      await wrapper.trigger('touchstart', touches(910, 610))
      await wrapper.trigger('touchmove', touches(500, 310))
      await wrapper.trigger('touchend')
      expect(wrapper.emitted('update:offset')![0]).toEqual([{ x: 900, y: 300 }])

      await wrapper.setProps({ axis: 'xy', magnetic: 'x' })
      await wrapper.trigger('touchstart', touches(910, 310))
      await wrapper.trigger('touchmove', touches(210, 310))
      await wrapper.trigger('touchend')
      expect(wrapper.emitted('update:offset')![1]).toEqual([{ x: 10, y: 300 }])
      expect(wrapper.attributes('style')).toContain('translate3d(10px, 300px, 0)')
    })

    it('renders a controlled offset and ignores touches when not draggable', async () => {
      const wrapper = mount(FloatButton, { props: { offset: { x: 20, y: 30 } }, attachTo: document.body })
      expect(wrapper.attributes('style')).toContain('translate3d(20px, 30px, 0)')
      await wrapper.trigger('touchstart', touches(10, 10))
      await wrapper.trigger('touchmove', touches(100, 100))
      await wrapper.trigger('touchend')
      expect(wrapper.emitted('update:offset')).toBeUndefined()
      await wrapper.setProps({ offset: { x: 40, y: 50 } })
      expect(wrapper.attributes('style')).toContain('translate3d(40px, 50px, 0)')
    })
  })
})

describe('FloatButtonGroup', () => {
  const children = () => [h(FloatButton, { class: 'child-a' }), h(FloatButton, { class: 'child-b', shape: 'circle' })]

  it('renders its buttons in a list and hands down the shape', () => {
    const wrapper = mount(FloatButtonGroup, { props: { shape: 'square' }, slots: { default: children } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button-group', 'am-float-button-group-square', 'am-float-button-group-top']))
    expect(wrapper.classes()).not.toContain('am-float-button-group-menu')
    const buttons = wrapper.findAll('.am-float-button')
    expect(buttons).toHaveLength(2)
    buttons.forEach((button) => {
      expect(button.classes()).toEqual(expect.arrayContaining(['am-float-button-in-group', 'am-float-button-square']))
    })
  })

  it('menu mode toggles the list (uncontrolled)', async () => {
    const wrapper = mount(FloatButtonGroup, { props: { trigger: 'click', placement: 'left' }, slots: { default: children } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button-group-menu', 'am-float-button-group-left']))
    const list = wrapper.find('.am-float-button-group-list')
    expect((list.element as HTMLElement).style.display).toBe('none')
    const trigger = wrapper.find('.am-float-button-group-trigger')
    await trigger.trigger('click')
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(wrapper.emitted('update:open')![0]).toEqual([true])
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    expect((list.element as HTMLElement).style.display).not.toBe('none')
    expect(trigger.find('.anticon-close').exists()).toBe(true)
    await trigger.trigger('click')
    expect(wrapper.emitted('openChange')![1]).toEqual([false])
  })

  it('is controlled by open', async () => {
    const wrapper = mount(FloatButtonGroup, { props: { trigger: 'click', open: true }, slots: { default: children } })
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    await wrapper.find('.am-float-button-group-trigger').trigger('click')
    expect(wrapper.emitted('update:open')![0]).toEqual([false])
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    await wrapper.setProps({ open: false })
    expect(wrapper.classes()).not.toContain('am-float-button-group-open')
  })

  it('supports icon / closeIcon props and slots, type, attrs and classes', async () => {
    const wrapper = mount(FloatButtonGroup, {
      props: {
        trigger: 'click',
        type: 'primary',
        icon: () => h('i', { class: 'prop-icon' }),
        closeIcon: () => h('i', { class: 'prop-close' }),
        rootClass: 'root-cls',
        classes: { list: 'l', trigger: 't' },
      },
      attrs: { 'class': 'custom', 'data-id': 'x' },
      slots: { default: children, closeIcon: () => h('i', { class: 'slot-close' }) },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-float-button-group-list').classes()).toContain('l')
    const trigger = wrapper.find('.am-float-button-group-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['t', 'am-float-button-primary']))
    expect(trigger.find('.prop-icon').exists()).toBe(true)
    await trigger.trigger('click')
    expect(trigger.find('.slot-close').exists()).toBe(true)
    expect(trigger.find('.prop-close').exists()).toBe(false)
  })
})

describe('FloatButtonGroup parity', () => {
  const children = () => [h(FloatButton, { class: 'child-a', content: 'A', classes: { root: 'own' } })]

  it('exposes nativeElement', () => {
    const wrapper = mount(FloatButtonGroup, { slots: { default: children } })
    expect((wrapper.vm as any).nativeElement).toBe(wrapper.element)
  })

  it('hands item* semantics to the children and trigger* to the trigger', () => {
    const wrapper = mount(FloatButtonGroup, {
      props: {
        trigger: 'click',
        open: true,
        content: 'More',
        classes: { item: 'it', itemIcon: 'it-icon', itemContent: 'it-content', trigger: 'tr', triggerIcon: 'tr-icon', triggerContent: 'tr-content' },
        styles: { item: { color: 'red' }, itemContent: { color: 'blue' }, triggerIcon: { color: 'green' } },
      },
      slots: { default: () => [h(FloatButton, { class: 'child-a', icon: 'i', content: 'A', classes: { root: 'own' } })] },
    })
    const child = wrapper.find('.child-a')
    expect(child.classes()).toEqual(expect.arrayContaining(['it', 'own']))
    expect(child.attributes('style')).toContain('color: red')
    expect(child.find('.am-float-button-icon').classes()).toContain('it-icon')
    expect(child.find('.am-float-button-content').classes()).toContain('it-content')
    expect(child.find('.am-float-button-content').attributes('style')).toContain('color: blue')

    const trigger = wrapper.find('.am-float-button-group-trigger')
    expect(trigger.classes()).toContain('tr')
    expect(trigger.classes()).not.toContain('it')
    expect(trigger.find('.am-float-button-icon').classes()).toEqual(expect.arrayContaining(['tr-icon']))
    expect(trigger.find('.am-float-button-icon').classes()).not.toContain('it-icon')
    expect(trigger.find('.am-float-button-icon').attributes('style')).toContain('color: green')
  })

  it('item semantics also apply without a trigger', () => {
    const wrapper = mount(FloatButtonGroup, { props: { classes: { item: 'it' } }, slots: { default: children } })
    expect(wrapper.find('.child-a').classes()).toContain('it')
  })

  it('trigger content gets triggerContent', () => {
    const wrapper = mount(FloatButtonGroup, {
      props: { trigger: 'click', content: 'More', classes: { triggerContent: 'tr-content', itemContent: 'it-content' } },
      slots: { default: children },
    })
    const content = wrapper.find('.am-float-button-group-trigger .am-float-button-content')
    expect(content.classes()).toContain('tr-content')
    expect(content.classes()).not.toContain('it-content')
  })

  it('keeps aria-label on the root when there is no trigger', () => {
    const wrapper = mount(FloatButtonGroup, {
      attrs: { 'aria-label': 'Quick actions' },
      slots: { default: children },
    })
    expect(wrapper.attributes('aria-label')).toBe('Quick actions')

    const menu = mount(FloatButtonGroup, {
      props: { trigger: 'click' },
      attrs: { 'aria-label': 'More actions' },
      slots: { default: children },
    })
    expect(menu.attributes('aria-label')).toBeUndefined()
    expect(menu.find('.am-float-button-group-trigger').attributes('aria-label')).toBe('More actions')
  })

  it('labels and disables the trigger', async () => {
    const wrapper = mount(FloatButtonGroup, {
      props: { trigger: 'click', ariaLabel: 'More actions', disabled: true },
      slots: { default: children },
    })
    const trigger = wrapper.find('.am-float-button-group-trigger')
    expect(trigger.attributes('aria-label')).toBe('More actions')
    expect(trigger.classes()).toContain('am-float-button-disabled')
    await trigger.trigger('click')
    expect(wrapper.emitted('openChange')).toBeUndefined()
    expect(wrapper.emitted('click')).toBeUndefined()
    // children are not disabled by the group
    expect(wrapper.find('.child-a').classes()).not.toContain('am-float-button-disabled')
    await wrapper.setProps({ disabled: false })
    await trigger.trigger('click')
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
  })

  it('closes the menu on an outside tap', async () => {
    const wrapper = mount(FloatButtonGroup, { props: { trigger: 'click' }, slots: { default: children }, attachTo: document.body })
    document.body.click()
    expect(wrapper.emitted('openChange')).toBeUndefined()
    await wrapper.find('.am-float-button-group-trigger').trigger('click')
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    // inside taps keep it open
    await wrapper.find('.child-a').trigger('click')
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    document.body.click()
    await nextTick()
    expect(wrapper.emitted('openChange')![1]).toEqual([false])
    expect(wrapper.classes()).not.toContain('am-float-button-group-open')
  })

  it('a disabled group keeps its menu open on an outside tap', async () => {
    const wrapper = mount(FloatButtonGroup, {
      props: { trigger: 'click', defaultOpen: true, disabled: true },
      slots: { default: children },
      attachTo: document.body,
    })
    document.body.click()
    await nextTick()
    expect(wrapper.emitted('openChange')).toBeUndefined()
    expect(wrapper.classes()).toContain('am-float-button-group-open')
    await wrapper.setProps({ disabled: false })
    document.body.click()
    await nextTick()
    expect(wrapper.emitted('openChange')![0]).toEqual([false])
  })

  it('only emits on an outside tap when controlled', async () => {
    const wrapper = mount(FloatButtonGroup, {
      props: { trigger: 'click', open: true },
      slots: { default: children },
      attachTo: document.body,
    })
    document.body.click()
    await nextTick()
    expect(wrapper.emitted('update:open')![0]).toEqual([false])
    expect(wrapper.classes()).toContain('am-float-button-group-open')
  })

  it('follows ConfigProvider componentDisabled', () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentDisabled: true },
      slots: { default: () => h(FloatButtonGroup, { trigger: 'click' }, { default: children }) },
    })
    expect(wrapper.find('.am-float-button-group-trigger').classes()).toContain('am-float-button-disabled')
  })
})

describe('BackTop', () => {
  function createScroller() {
    const el = document.createElement('div')
    document.body.appendChild(el)
    return el
  }

  it('shows up after visibilityHeight and scrolls the target back to top', async () => {
    const scroller = createScroller()
    const wrapper = mount(BackTop, { props: { target: () => scroller, visibilityHeight: 100, duration: 0 }, attachTo: document.body })
    await nextTick()
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button', 'am-back-top']))
    expect((wrapper.element as HTMLElement).style.display).toBe('none')

    scroller.scrollTop = 150
    scroller.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect((wrapper.element as HTMLElement).style.display).not.toBe('none')

    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(scroller.scrollTop).toBe(0)
    scroller.dispatchEvent(new Event('scroll'))
    await wait()
    expect((wrapper.element as HTMLElement).style.display).toBe('none')
  })

  it('animates the scroll within duration', async () => {
    vi.useFakeTimers()
    const scroller = createScroller()
    const wrapper = mount(BackTop, { props: { target: () => scroller, visibilityHeight: 0, duration: 200 }, attachTo: document.body })
    await nextTick()
    scroller.scrollTop = 1000
    await wrapper.trigger('click')
    await vi.advanceTimersByTimeAsync(100)
    expect(scroller.scrollTop).toBeGreaterThan(0)
    expect(scroller.scrollTop).toBeLessThan(1000)
    await vi.advanceTimersByTimeAsync(200)
    expect(scroller.scrollTop).toBe(0)
    vi.useRealTimers()
  })

  it('listens on window by default and renders custom icon / content', async () => {
    const wrapper = mount(BackTop, {
      props: { visibilityHeight: 0, content: 'Top', type: 'primary', shape: 'square' },
      slots: { icon: () => h('i', { class: 'slot-icon' }) },
      attachTo: document.body,
    })
    await nextTick()
    expect((wrapper.element as HTMLElement).style.display).not.toBe('none')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-float-button-primary', 'am-float-button-square']))
    expect(wrapper.find('.slot-icon').exists()).toBe(true)
    expect(wrapper.find('.am-float-button-content').text()).toBe('Top')
  })

  it('exposes nativeElement and passes htmlType / disabled', async () => {
    const wrapper = mount(BackTop, { props: { visibilityHeight: 0, htmlType: 'submit', disabled: true }, attachTo: document.body })
    await nextTick()
    expect((wrapper.vm as any).nativeElement).toBe(wrapper.element)
    expect(wrapper.attributes('type')).toBe('submit')
    expect(wrapper.classes()).toContain('am-float-button-disabled')
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('accepts document as the target', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mount(BackTop, { props: { target: () => document, visibilityHeight: 100, duration: 0 }, attachTo: document.body })
    await nextTick()
    expect((wrapper.element as HTMLElement).style.display).toBe('none')
    Object.defineProperty(window, 'scrollY', { value: 150, configurable: true })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect((wrapper.element as HTMLElement).style.display).not.toBe('none')
    await wrapper.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith(expect.anything(), 0)
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
    scrollTo.mockRestore()
  })

  it('showProgress draws the scroll progress', async () => {
    const scroller = createScroller()
    Object.defineProperty(scroller, 'scrollHeight', { value: 1200, configurable: true })
    Object.defineProperty(scroller, 'clientHeight', { value: 200, configurable: true })
    const wrapper = mount(BackTop, { props: { target: () => scroller, visibilityHeight: 0 }, attachTo: document.body })
    await nextTick()
    expect(wrapper.classes()).not.toContain('am-float-button-progress')
    expect(wrapper.attributes('style') ?? '').not.toContain('--am-float-button-progress')

    scroller.scrollTop = 250
    await wrapper.setProps({ showProgress: true })
    expect(wrapper.classes()).toContain('am-float-button-progress')
    expect(wrapper.attributes('style')).toContain('--am-float-button-progress: 0.25turn')

    scroller.scrollTop = 5000
    scroller.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.attributes('style')).toContain('--am-float-button-progress: 1turn')

    // the scrollable distance follows the viewport
    scroller.scrollTop = 250
    Object.defineProperty(scroller, 'clientHeight', { value: 700, configurable: true })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(wrapper.attributes('style')).toContain('--am-float-button-progress: 0.5turn')
  })
})

describe('FloatButton glass', () => {
  it('turns glass on or off for a button and for BackTop', () => {
    expect(mount(FloatButton).classes()).not.toContain('am-theme-glass')
    expect(mount(FloatButton, { props: { glass: true } }).classes()).toContain('am-theme-glass')
    expect(mount(FloatButton, { props: { glass: false } }).classes()).toContain('am-theme-glass-off')
    const backTop = mount(BackTop, { props: { glass: true, visibilityHeight: 0 } })
    expect(backTop.find('.am-float-button').classes()).toContain('am-theme-glass')
  })

  it('the switch of a group sits on its root, a button inside can override it', () => {
    const wrapper = mount(FloatButtonGroup, {
      props: { glass: true, trigger: 'click' },
      slots: { default: () => [h(FloatButton), h(FloatButton, { glass: false })] },
    })
    // the buttons and the trigger inherit the switch from the root
    expect(wrapper.classes()).toContain('am-theme-glass')
    const [inherits, optOut] = wrapper.findAll('.am-float-button-group-list .am-float-button')
    expect(inherits!.classes()).not.toContain('am-theme-glass')
    expect(inherits!.classes()).not.toContain('am-theme-glass-off')
    expect(optOut!.classes()).toContain('am-theme-glass-off')
    expect(wrapper.find('.am-float-button-group-trigger').classes()).not.toContain('am-theme-glass-off')
  })
})
