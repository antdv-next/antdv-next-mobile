import type { StepsItem } from '..'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import Steps from '..'
import ConfigProvider from '../../config-provider'

const items: StepsItem[] = [
  { title: 'First', content: 'First content' },
  { title: 'Second', subTitle: 'Sub', description: 'Legacy description' },
  { title: 'Third', icon: () => h('i', { class: 'custom-icon' }) },
  { title: 'Fourth', disabled: true },
]

describe('Steps', () => {
  it('renders items with status derived from current', () => {
    const wrapper = mount(Steps, { props: { items, current: 1 } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-steps', 'am-steps-horizontal', 'am-steps-title-vertical']))
    const els = wrapper.findAll('.am-steps-item')
    expect(els).toHaveLength(4)
    expect(els[0].classes()).toContain('am-steps-item-finish')
    expect(els[1].classes()).toEqual(expect.arrayContaining(['am-steps-item-process', 'am-steps-item-active']))
    expect(els[1].attributes('aria-current')).toBe('step')
    expect(els[2].classes()).toEqual(expect.arrayContaining(['am-steps-item-wait', 'am-steps-item-custom']))
    expect(els[0].find('.am-steps-item-icon .anticon').exists()).toBe(true)
    expect(els[1].find('.am-steps-item-icon').text()).toBe('2')
    expect(els[2].find('.custom-icon').exists()).toBe(true)
    expect(els[0].find('.am-steps-item-content').text()).toBe('First content')
    expect(els[1].find('.am-steps-item-content').text()).toBe('Legacy description')
    expect(els[1].find('.am-steps-item-subtitle').text()).toBe('Sub')
    expect(els[2].find('.am-steps-item-content').exists()).toBe(false)
    // no rail after the last item
    expect(wrapper.findAll('.am-steps-item-rail')).toHaveLength(3)
  })

  it('supports status, item status and initial', () => {
    const wrapper = mount(Steps, {
      props: { items: [{ title: 'a' }, { title: 'b' }, { title: 'c', status: 'finish' }], current: 2, initial: 1, status: 'error' },
    })
    const els = wrapper.findAll('.am-steps-item')
    expect(els[0].classes()).toContain('am-steps-item-finish')
    expect(els[1].classes()).toContain('am-steps-item-error')
    expect(els[1].find('.am-steps-item-icon .anticon').exists()).toBe(true)
    expect(els[2].classes()).toContain('am-steps-item-finish')
    expect(mount(Steps, { props: { items, initial: 3 } }).findAll('.am-steps-item-icon')[1].text()).toBe('5')
  })

  it('supports orientation, titlePlacement, type and size (with deprecated aliases)', async () => {
    const wrapper = mount(Steps, { props: { items, orientation: 'vertical', size: 'small', type: 'dot' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-steps-vertical', 'am-steps-title-horizontal', 'am-steps-dot', 'am-steps-sm']))
    expect(wrapper.findAll('.am-steps-item-dot')).toHaveLength(4)
    expect(wrapper.find('.custom-icon').exists()).toBe(false)
    const legacy = mount(Steps, { props: { items, direction: 'vertical', progressDot: true } })
    expect(legacy.classes()).toEqual(expect.arrayContaining(['am-steps-vertical', 'am-steps-dot']))
    const horizontal = mount(Steps, { props: { items, labelPlacement: 'horizontal' } })
    expect(horizontal.classes()).toContain('am-steps-title-horizontal')
    await horizontal.setProps({ titlePlacement: 'vertical' })
    expect(horizontal.classes()).toContain('am-steps-title-vertical')
    // dots always put the title below
    await horizontal.setProps({ titlePlacement: 'horizontal', type: 'dot' })
    expect(horizontal.classes()).toContain('am-steps-title-vertical')
  })

  it('is not clickable without a change listener', async () => {
    const wrapper = mount(Steps, { props: { items } })
    expect(wrapper.find('.am-steps-item-clickable').exists()).toBe(false)
    await wrapper.findAll('.am-steps-item')[1].trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('emits change when clickable (uncontrolled)', async () => {
    const onChange = vi.fn()
    const wrapper = mount(Steps, { props: { items, onChange } as any })
    const els = wrapper.findAll('.am-steps-item')
    expect(els[1].classes()).toContain('am-steps-item-clickable')
    expect(els[0].classes()).not.toContain('am-steps-item-clickable')
    expect(els[3].classes()).not.toContain('am-steps-item-clickable')
    await els[2].trigger('click')
    expect(onChange).toHaveBeenCalledWith(2)
    expect(els[2].classes()).toContain('am-steps-item-process')
    // current & disabled steps do nothing
    await els[2].trigger('click')
    await els[3].trigger('click')
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('works with v-model:current (controlled)', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(Steps, { props: { items, 'current': 0, 'onUpdate:current': onUpdate } as any })
    const els = wrapper.findAll('.am-steps-item')
    await els[1].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(1)
    expect(els[0].classes()).toContain('am-steps-item-process')
    await wrapper.setProps({ current: 1 })
    expect(els[1].classes()).toContain('am-steps-item-process')
  })

  it('iconRender slot takes priority', () => {
    const wrapper = mount(Steps, {
      props: { items, current: 1 },
      slots: { iconRender: ({ index, status, active }: any) => h('b', { class: 'slot-icon' }, `${index}-${status}-${active}`) },
    })
    expect(wrapper.findAll('.slot-icon').map(e => e.text())).toEqual(['0-finish-false', '1-process-true', '2-wait-false', '3-wait-false'])
    expect(wrapper.find('.custom-icon').exists()).toBe(false)
  })

  it('passes attrs, rootClass, classes, styles and ConfigProvider size', () => {
    const wrapper = mount(Steps, {
      props: {
        items,
        rootClass: 'root-cls',
        classes: { item: 'item-cls', itemIcon: 'icon-cls', itemTitle: 'title-cls', itemRail: 'rail-cls' },
        styles: { itemTitle: { color: 'red' } },
      },
      attrs: { 'class': 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-steps-item').classes()).toContain('item-cls')
    expect(wrapper.find('.am-steps-item-icon').classes()).toContain('icon-cls')
    expect(wrapper.find('.am-steps-item-title').classes()).toContain('title-cls')
    expect(wrapper.find('.am-steps-item-title').attributes('style')).toContain('color: red')
    expect(wrapper.find('.am-steps-item-rail').classes()).toContain('rail-cls')

    const sized = mount(ConfigProvider, {
      props: { componentSize: 'small' },
      slots: { default: () => h(Steps, { items }) },
    })
    expect(sized.find('.am-steps').classes()).toContain('am-steps-sm')
  })

  it('accepts the antdv-next size "medium" over ConfigProvider', () => {
    const sized = mount(ConfigProvider, {
      props: { componentSize: 'small' },
      slots: { default: () => h(Steps, { items, size: 'medium' }) },
    })
    expect(sized.find('.am-steps').classes()).not.toContain('am-steps-sm')
  })

  it('supports variant and ellipsis', async () => {
    const wrapper = mount(Steps, { props: { items } })
    expect(wrapper.classes()).toContain('am-steps-filled')
    expect(wrapper.classes()).not.toContain('am-steps-ellipsis')
    await wrapper.setProps({ variant: 'outlined', ellipsis: true })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-steps-outlined', 'am-steps-ellipsis']))
    expect(wrapper.classes()).not.toContain('am-steps-filled')
  })

  it('draws a progress ring around the step in process with percent', async () => {
    const wrapper = mount(Steps, { props: { items, current: 1, percent: 60 } })
    expect(wrapper.classes()).toContain('am-steps-with-progress')
    const rings = wrapper.findAll('.am-steps-item-progress-icon-svg')
    expect(rings).toHaveLength(1)
    const icon = wrapper.findAll('.am-steps-item-icon')[1]
    expect(icon.find('svg[role="progressbar"]').attributes('aria-valuenow')).toBe('60')
    expect(icon.text()).toBe('2')
    const dash = icon.find('.am-steps-item-progress-icon-circle-ptg').attributes('stroke-dasharray')!
    expect(Number.parseFloat(dash)).toBeCloseTo(2 * Math.PI * 47 * 0.6, 3)
    // clamped
    await wrapper.setProps({ percent: 180 })
    expect(wrapper.find('svg[role="progressbar"]').attributes('aria-valuenow')).toBe('100')
    // not for an error step, nor for dots
    await wrapper.setProps({ status: 'error' })
    expect(wrapper.find('.am-steps-item-progress-icon-svg').exists()).toBe(false)
    await wrapper.setProps({ status: 'process', type: 'dot' })
    expect(wrapper.find('.am-steps-item-progress-icon-svg').exists()).toBe(false)
    expect(wrapper.classes()).not.toContain('am-steps-with-progress')
  })

  describe('maxCount', () => {
    const many: StepsItem[] = Array.from({ length: 8 }, (_, i) => ({ title: `S${i + 1}` }))
    const titles = (wrapper: ReturnType<typeof mount>) =>
      wrapper.findAll('.am-steps-item').map(el => (el.classes().includes('am-steps-item-ellipsis') ? '...' : el.find('.am-steps-item-title').text()))

    it('collapses hidden ranges into ellipsis steps and keeps first, current and last', async () => {
      const wrapper = mount(Steps, { props: { items: many, current: 4, maxCount: 3 } })
      expect(wrapper.classes()).toContain('am-steps-max-count')
      expect(titles(wrapper)).toEqual(['S1', '...', 'S5', '...', 'S8'])
      const els = wrapper.findAll('.am-steps-item')
      // the ellipsis reflects the range it hides
      expect(els[1].classes()).toEqual(expect.arrayContaining(['am-steps-item-finish', 'am-steps-item-disabled']))
      expect(els[3].classes()).toContain('am-steps-item-wait')
      expect(els[1].find('.am-steps-item-section').exists()).toBe(false)
      expect(els[1].find('.anticon-ellipsis').exists()).toBe(true)
      // numbers are the original ones
      expect(els[2].find('.am-steps-item-icon').text()).toBe('5')
      expect(els[2].classes()).toContain('am-steps-item-active')
      expect(wrapper.findAll('.am-steps-item-rail')).toHaveLength(4)

      await wrapper.setProps({ maxCount: 5 })
      expect(titles(wrapper)).toEqual(['S1', '...', 'S4', 'S5', 'S6', '...', 'S8'])
      await wrapper.setProps({ current: 0 })
      expect(titles(wrapper)).toEqual(['S1', 'S2', 'S3', '...', 'S7', 'S8'])
    })

    it('marks a hidden error range', () => {
      const withError = many.map((item, i) => (i === 5 ? { ...item, status: 'error' as const } : item))
      const wrapper = mount(Steps, { props: { items: withError, current: 1, maxCount: 3 } })
      expect(titles(wrapper)).toEqual(['S1', 'S2', '...', 'S8'])
      expect(wrapper.findAll('.am-steps-item')[2].classes()).toContain('am-steps-item-error')
    })

    it('emits the original index and ignores taps on the ellipsis', async () => {
      const onChange = vi.fn()
      const wrapper = mount(Steps, { props: { items: many, current: 4, maxCount: 3, onChange } as any })
      const els = wrapper.findAll('.am-steps-item')
      expect(els[1].classes()).not.toContain('am-steps-item-clickable')
      await els[1].trigger('click')
      expect(onChange).not.toHaveBeenCalled()
      await els[4].trigger('click')
      expect(onChange).toHaveBeenCalledWith(7)
      await wrapper.setProps({ current: 7 })
      expect(titles(wrapper)).toEqual(['S1', '...', 'S7', 'S8'])
    })

    it('is ignored below 3 or when everything fits', () => {
      const small = mount(Steps, { props: { items: many, maxCount: 2 } })
      expect(small.findAll('.am-steps-item')).toHaveLength(8)
      expect(small.classes()).not.toContain('am-steps-max-count')
      const fits = mount(Steps, { props: { items, maxCount: 4 } })
      expect(fits.find('.am-steps-item-ellipsis').exists()).toBe(false)
    })

    it('does not call iconRender for an ellipsis step', () => {
      const iconRender = vi.fn(() => 'x')
      mount(Steps, { props: { items: many, current: 4, maxCount: 3, iconRender } })
      expect(iconRender).toHaveBeenCalledTimes(3)
    })
  })

  describe('iconRender', () => {
    it('renders through the prop with the antdv-next payload', () => {
      const iconRender = vi.fn(({ oriNode, info }: any) => h('b', { class: 'prop-icon', 'data-info': `${info.index}-${info.status}-${info.active}` }, [oriNode]))
      const wrapper = mount(Steps, { props: { items, current: 3, initial: 2, iconRender } })
      const icons = wrapper.findAll('.prop-icon')
      expect(icons.map(e => e.attributes('data-info'))).toEqual(['2-finish-false', '3-process-true', '4-wait-false', '5-wait-false'])
      // flat mobile keys stay zero based
      expect(iconRender.mock.calls.map(([ctx]: any) => ctx.index)).toEqual([0, 1, 2, 3])
      expect(iconRender.mock.calls[1][0].info.item).toEqual(items[1])
      // oriNode is the default icon and keeps its look inside the unstyled box
      expect(icons[0].find('.am-steps-item-ori-icon .anticon-check').exists()).toBe(true)
      expect(icons[1].find('.am-steps-item-ori-icon').text()).toBe('4')
      // an item icon is handed over as is
      expect(icons[2].find('.custom-icon').exists()).toBe(true)
      expect(icons[2].find('.am-steps-item-ori-icon').exists()).toBe(false)
      expect(wrapper.findAll('.am-steps-item').every(el => el.classes().includes('am-steps-item-custom'))).toBe(true)
    })

    it('slot wins over the prop and receives oriNode / info', () => {
      const iconRender = vi.fn(() => h('b', { class: 'prop-icon' }))
      const wrapper = mount(Steps, {
        props: { items, current: 1, type: 'dot', iconRender },
        slots: { iconRender: ({ oriNode, info }: any) => h('i', { class: 'slot-icon', 'data-index': info.index }, [oriNode]) },
      })
      expect(iconRender).not.toHaveBeenCalled()
      expect(wrapper.find('.prop-icon').exists()).toBe(false)
      const icons = wrapper.findAll('.slot-icon')
      expect(icons).toHaveLength(4)
      expect(icons[1].attributes('data-index')).toBe('1')
      expect(icons[1].find('.am-steps-item-dot').exists()).toBe(true)
    })

    it('does not wrap the default icon without a renderer', () => {
      const wrapper = mount(Steps, { props: { items } })
      expect(wrapper.find('.am-steps-item-ori-icon').exists()).toBe(false)
    })
  })

  describe('item onClick / classes / styles', () => {
    it('calls item.onClick without a change listener, also for the current step', async () => {
      const onClick = vi.fn()
      const disabledClick = vi.fn()
      const wrapper = mount(Steps, {
        props: { items: [{ title: 'a', onClick }, { title: 'b' }, { title: 'c', disabled: true, onClick: disabledClick }] },
      })
      const els = wrapper.findAll('.am-steps-item')
      expect(els[0].classes()).toContain('am-steps-item-clickable')
      expect(els[0].attributes('role')).toBe('button')
      expect(els[0].attributes('tabindex')).toBe('0')
      expect(els[1].classes()).not.toContain('am-steps-item-clickable')
      expect(els[1].attributes('role')).toBeUndefined()
      expect(els[2].classes()).not.toContain('am-steps-item-clickable')
      await els[0].trigger('click')
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent)
      expect(wrapper.emitted('change')).toBeUndefined()
      await els[0].trigger('keydown', { key: 'Enter' })
      expect(onClick).toHaveBeenCalledTimes(2)
      await els[0].trigger('keydown', { key: 'a' })
      expect(onClick).toHaveBeenCalledTimes(2)
      await els[2].trigger('click')
      expect(disabledClick).not.toHaveBeenCalled()
    })

    it('calls item.onClick before change', async () => {
      const calls: string[] = []
      const wrapper = mount(Steps, {
        props: {
          items: [{ title: 'a' }, { title: 'b', onClick: () => calls.push('click') }],
          onChange: (value: number) => calls.push(`change-${value}`),
        } as any,
      })
      await wrapper.findAll('.am-steps-item')[1].trigger('click')
      expect(calls).toEqual(['click', 'change-1'])
    })

    it('merges item classes and styles after the component ones', () => {
      const wrapper = mount(Steps, {
        props: {
          items: [
            {
              title: 'a',
              subTitle: 's',
              content: 'c',
              classes: { root: 'i-root', icon: 'i-icon', section: 'i-section', header: 'i-header', title: 'i-title', subtitle: 'i-subtitle', content: 'i-content', rail: 'i-rail' },
              styles: { root: { opacity: 0.5 }, title: { color: 'blue' } },
            },
            { title: 'b' },
          ],
          classes: { itemTitle: 'title-cls' },
          styles: { itemTitle: { color: 'red', fontWeight: 700 } },
        },
      })
      const [first, second] = wrapper.findAll('.am-steps-item')
      expect(first.classes()).toContain('i-root')
      expect(first.attributes('style')).toContain('opacity: 0.5')
      expect(first.find('.am-steps-item-icon').classes()).toContain('i-icon')
      expect(first.find('.am-steps-item-section').classes()).toContain('i-section')
      expect(first.find('.am-steps-item-header').classes()).toContain('i-header')
      expect(first.find('.am-steps-item-title').classes()).toEqual(expect.arrayContaining(['title-cls', 'i-title']))
      expect(first.find('.am-steps-item-title').attributes('style')).toContain('color: blue')
      expect(first.find('.am-steps-item-title').attributes('style')).toContain('font-weight: 700')
      expect(first.find('.am-steps-item-subtitle').classes()).toContain('i-subtitle')
      expect(first.find('.am-steps-item-content').classes()).toContain('i-content')
      expect(first.find('.am-steps-item-rail').classes()).toContain('i-rail')
      expect(second.find('.am-steps-item-title').classes()).not.toContain('i-title')
      expect(second.find('.am-steps-item-title').attributes('style')).toContain('color: red')
    })
  })

  it('activates with Space, but not from a nested control', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Steps, {
      props: { items: [{ title: 'a', content: () => h('button', { class: 'inner' }, 'more'), onClick }] },
    })
    const step = wrapper.find('.am-steps-item')
    await step.trigger('keydown', { key: ' ' })
    expect(onClick).toHaveBeenCalledTimes(1)
    await wrapper.find('.inner').trigger('keydown', { key: 'Enter' })
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('skips falsy items like antdv-next', () => {
    const show = false
    const wrapper = mount(Steps, {
      props: { items: [{ title: 'a' }, show && { title: 'hidden' }, null, { title: 'b' }] as any, current: 1 },
    })
    const els = wrapper.findAll('.am-steps-item')
    expect(els.map(el => el.find('.am-steps-item-title').text())).toEqual(['a', 'b'])
    expect(els[1].classes()).toContain('am-steps-item-active')
    expect(wrapper.findAll('.am-steps-item-rail')).toHaveLength(1)
  })

  it('is clickable with a .once update:current listener', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(Steps, { props: { items, 'onUpdate:currentOnce': onUpdate } as any })
    expect(wrapper.findAll('.am-steps-item')[1].classes()).toContain('am-steps-item-clickable')
  })

  it('is clickable with a .once change listener', async () => {
    const onChangeOnce = vi.fn()
    const wrapper = mount(Steps, { props: { items, onChangeOnce } as any })
    expect(wrapper.findAll('.am-steps-item')[1].classes()).toContain('am-steps-item-clickable')
    await wrapper.findAll('.am-steps-item')[1].trigger('click')
    expect(onChangeOnce).toHaveBeenCalledWith(1)
  })
})
