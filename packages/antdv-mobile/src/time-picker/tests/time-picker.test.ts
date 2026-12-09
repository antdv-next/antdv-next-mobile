import { mount } from '@vue/test-utils'
import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import TimePicker, { TimeRangePicker } from '..'
import ConfigProvider from '../../config-provider'
import enUS from '../../locale/en_US'

const columnsOf = () => [...document.querySelectorAll('.am-picker-view-column')]
const labelsOf = (column: Element) => [...column.querySelectorAll('.am-picker-view-item')].map(el => el.textContent!.trim())
const selectedOf = () => [...document.querySelectorAll('.am-picker-view-item-selected')].map(el => el.textContent!.trim())
function clickOption(column: number, text: string) {
  const el = [...columnsOf()[column].querySelectorAll<HTMLElement>('.am-picker-view-item')].find(item => item.textContent!.trim() === text)!
  el.click()
  return nextTick()
}
function clickButton(type: 'confirm' | 'cancel') {
  document.querySelector<HTMLElement>(`.am-picker-popup-${type}`)!.click()
  return nextTick()
}

describe('TimePicker', () => {
  it('renders the trigger with the TimePicker placeholder and three wheels', async () => {
    const wrapper = mount(TimePicker, { props: { defaultOpenValue: dayjs('2024-05-06 08:09:10'), virtual: false } })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['am-time-picker', 'am-date-picker']))
    expect(trigger.text()).toBe('请选择时间')
    await trigger.trigger('click')
    expect(document.querySelector('.am-time-picker-root')).not.toBeNull()
    expect(columnsOf()).toHaveLength(3)
    expect(labelsOf(columnsOf()[0])).toHaveLength(24)
    expect(selectedOf()).toEqual(['08时', '09分', '10秒'])
  })

  it('commits a dayjs value on confirm (uncontrolled)', async () => {
    const wrapper = mount(TimePicker, { props: { defaultValue: dayjs('2024-05-06 08:09:10') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(0, '12时')
    expect((wrapper.emitted('select')![0] as any)[1]).toBe('12:09:10')
    await clickButton('confirm')
    const [time, text] = wrapper.emitted('change')![0] as [dayjs.Dayjs, string]
    expect(dayjs.isDayjs(time)).toBe(true)
    expect(text).toBe('12:09:10')
    expect((wrapper.emitted('confirm')![0] as any)[1]).toBe('12:09:10')
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('12:09:10')
  })

  it('format decides the columns; valueFormat binds strings (controlled)', async () => {
    const wrapper = mount(TimePicker, { props: { value: '08:30', format: 'HH:mm', valueFormat: 'HH:mm', minuteStep: 10 } })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('08:30')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(columnsOf()).toHaveLength(2)
    expect(labelsOf(columnsOf()[1])).toEqual(['00分', '10分', '20分', '30分', '40分', '50分'])
    await clickOption(1, '50分')
    await clickButton('confirm')
    expect(wrapper.emitted('update:value')![0]).toEqual(['08:50'])
    expect(wrapper.emitted('change')![0]).toEqual(['08:50', '08:50'])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('08:30')
    await wrapper.setProps({ value: '08:50' })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('08:50')
  })

  it('cancel keeps the value', async () => {
    const wrapper = mount(TimePicker, { props: { defaultValue: dayjs('2024-05-06 08:09:10') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(0, '12时')
    await clickButton('cancel')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.find('.am-picker-trigger').text()).toBe('08:09:10')
  })

  it('supports use12Hours', async () => {
    const wrapper = mount(TimePicker, { props: { defaultValue: dayjs('2024-05-06 15:09:10'), use12Hours: true } })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('3:09:10 pm')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(columnsOf()).toHaveLength(4)
    expect(labelsOf(columnsOf()[0])[0]).toBe('12时')
    expect(selectedOf()).toEqual(['03时', '09分', '10秒', '下午'])
    await clickOption(3, '上午')
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toBe('3:09:10 am')
  })

  it('supports showSecond=false and disabledTime', async () => {
    const wrapper = mount(TimePicker, {
      props: {
        defaultValue: dayjs('2024-05-06 01:30:00'),
        showSecond: false,
        disabledTime: () => ({ disabledHours: () => [0, 1, 2, 3] }),
      },
    })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('01:30')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(columnsOf()).toHaveLength(2)
    expect(columnsOf()[0].querySelectorAll('.am-picker-view-item-disabled')).toHaveLength(4)
    // the disabled hour is skipped
    expect(selectedOf()).toEqual(['04时', '30分'])
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toBe('04:30')
  })

  it('clears, respects disabled and passes attrs', async () => {
    const wrapper = mount(TimePicker, {
      props: { defaultValue: dayjs('2024-05-06 08:09:10'), allowClear: true, variant: 'filled' },
      attrs: { 'data-id': 'x' },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.attributes('data-id')).toBe('x')
    expect(trigger.classes()).toContain('am-picker-trigger-filled')
    await wrapper.find('.am-picker-trigger-clear').trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([null, ''])
    expect(wrapper.emitted('clear')).toHaveLength(1)

    const disabled = mount(TimePicker, { props: { disabled: true } })
    await disabled.find('.am-picker-trigger').trigger('click')
    expect(disabled.emitted('update:open')).toBeUndefined()
  })

  it('forwards the default slot and follows the locale', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: {
        default: () => [
          h(TimePicker, { class: 'plain' }),
          h(TimePicker, { defaultValue: dayjs('2024-05-06 08:09:10'), defaultOpen: true }, {
            default: ({ label, open }: any) => h('span', { class: 'custom' }, `${label}|${open}`),
          }),
        ],
      },
    })
    expect(wrapper.find('.plain').text()).toBe('Select time')
    expect(wrapper.find('.custom').text()).toBe('08:09:10|true')
    await nextTick()
    expect(selectedOf()).toEqual(['08', '09', '10'])
    expect(document.querySelector('.am-picker-popup-confirm')!.textContent!.trim()).toBe('OK')
  })

  it('emits the PC events ok and calendarChange next to confirm and select', async () => {
    const wrapper = mount(TimePicker, { props: { defaultValue: dayjs('2024-05-06 08:09:10') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(0, '12时')
    const [time, text, info] = wrapper.emitted('calendarChange')![0] as [dayjs.Dayjs, string, object]
    expect(time.format('HH:mm:ss')).toBe('12:09:10')
    expect(text).toBe('12:09:10')
    expect(info).toEqual({})
    expect(wrapper.emitted('select')).toHaveLength(1)
    await clickButton('confirm')
    expect(wrapper.emitted('ok')).toHaveLength(1)
    const [ok] = wrapper.emitted('ok')![0] as [dayjs.Dayjs]
    expect(ok.format('HH:mm:ss')).toBe('12:09:10')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('hideDisabledOptions removes the disabled options, filter runs after it', async () => {
    const seen: number[] = []
    const wrapper = mount(TimePicker, {
      props: {
        defaultValue: dayjs('2024-05-06 01:30:00'),
        format: 'HH:mm',
        hideDisabledOptions: true,
        virtual: false,
        disabledTime: () => ({ disabledHours: () => [0, 1, 2, 3], disabledMinutes: () => [0] }),
        filter: (type, options) => {
          if (type === 'hour')
            seen.push(options.length)
          return type === 'hour' ? options.slice(0, 3) : options
        },
      },
    })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(labelsOf(columnsOf()[0])).toEqual(['04时', '05时', '06时'])
    expect(seen[0]).toBe(20)
    expect(labelsOf(columnsOf()[1])).toHaveLength(59)
    expect(document.querySelectorAll('.am-picker-view-item-disabled')).toHaveLength(0)
    expect(selectedOf()).toEqual(['04时', '30分'])
  })

  it('renders renderExtraFooter in the popup footer, the slot wins; footer stays below the wheels', async () => {
    const modes: string[] = []
    const byProp = mount(TimePicker, {
      props: {
        defaultOpen: true,
        classes: { popup: { footer: 'my-footer' } },
        renderExtraFooter: (mode) => {
          modes.push(mode)
          return h('i', { class: 'by-prop' }, mode)
        },
      },
    })
    await nextTick()
    const footer = document.querySelector('.am-picker-popup-footer')!
    expect(footer.classList.contains('my-footer')).toBe(true)
    expect(footer.querySelector('.by-prop')!.textContent).toBe('time')
    expect(modes).toContain('time')
    byProp.unmount()

    const bySlot = mount(TimePicker, {
      props: { defaultOpen: true, renderExtraFooter: 'prop' },
      slots: {
        renderExtraFooter: ({ mode }: any) => h('i', { class: 'by-slot' }, mode),
        footer: () => h('i', { class: 'by-footer' }),
      },
    })
    await nextTick()
    expect(document.querySelector('.am-picker-popup-footer .by-slot')!.textContent).toBe('time')
    expect(document.querySelector('.am-picker-popup-footer')!.textContent).not.toContain('prop')
    expect(document.querySelector('.by-footer')).not.toBeNull()
    expect(document.querySelector('.am-picker-popup-footer .by-footer')).toBeNull()
    bySlot.unmount()

    mount(TimePicker, { props: { defaultOpen: true } })
    await nextTick()
    expect(document.querySelector('.am-picker-popup-footer')).toBeNull()
  })

  it('supports prefix and suffix (prop and slot), suffixIcon stays as an alias', async () => {
    const wrapper = mount(TimePicker, {
      props: { prefix: 'Start', suffix: 'S', suffixIcon: 'old', classes: { prefix: 'my-prefix' } },
    })
    expect(wrapper.find('.am-picker-trigger-prefix').text()).toBe('Start')
    expect(wrapper.find('.am-picker-trigger-prefix').classes()).toContain('my-prefix')
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('S')
    await wrapper.setProps({ suffix: undefined })
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('old')
    await wrapper.setProps({ suffix: null, suffixIcon: undefined })
    expect(wrapper.find('.am-picker-trigger-suffix').exists()).toBe(false)

    const plain = mount(TimePicker)
    expect(plain.find('.am-picker-trigger-prefix').exists()).toBe(false)
    expect(plain.find('.am-picker-trigger-suffix').exists()).toBe(true)

    const slotted = mount(TimePicker, {
      props: { prefix: 'prop', suffix: 'prop' },
      slots: {
        prefix: () => h('b', 'P'),
        suffix: ({ open }: any) => h('b', `open:${open}`),
      },
    })
    expect(slotted.find('.am-picker-trigger-prefix').text()).toBe('P')
    expect(slotted.find('.am-picker-trigger-suffix').text()).toBe('open:false')
    await slotted.find('.am-picker-trigger').trigger('click')
    expect(slotted.find('.am-picker-trigger-suffix').text()).toBe('open:true')

    const legacy = mount(TimePicker, { slots: { suffixIcon: () => h('b', 'legacy') } })
    expect(legacy.find('.am-picker-trigger-suffix').text()).toBe('legacy')
  })

  it('accepts the object form of allowClear', async () => {
    const wrapper = mount(TimePicker, {
      props: {
        defaultValue: dayjs('2024-05-06 08:09:10'),
        allowClear: { clearIcon: h('i', { class: 'my-clear' }), label: 'Reset' },
      },
    })
    const clear = wrapper.find('.am-picker-trigger-clear')
    expect(clear.find('.my-clear').exists()).toBe(true)
    expect(clear.attributes('aria-label')).toBe('Reset')
    await clear.trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([null, ''])

    const off = mount(TimePicker, {
      props: { defaultValue: dayjs('2024-05-06 08:09:10'), allowClear: { disabled: true } },
    })
    expect(off.find('.am-picker-trigger-clear').exists()).toBe(false)
  })

  it('exposes toggle, focus, blur and nativeElement', async () => {
    const wrapper = mount(TimePicker, { attachTo: document.body })
    const vm = wrapper.vm as any
    const trigger = wrapper.find('.am-picker-trigger').element
    expect(vm.nativeElement).toBe(trigger)
    vm.focus()
    expect(document.activeElement).toBe(trigger)
    vm.blur()
    expect(document.activeElement).not.toBe(trigger)
    vm.toggle(true)
    await nextTick()
    expect(wrapper.emitted('openChange')![0]).toEqual([true])

    const custom = mount(TimePicker, { slots: { default: () => h('span', 'custom') } })
    expect((custom.vm as any).nativeElement).toBeNull()
    expect(() => (custom.vm as any).focus()).not.toThrow()
  })

  it('applies the semantic parts of the popup', async () => {
    mount(TimePicker, {
      props: {
        defaultOpen: true,
        virtual: false,
        classes: { popup: { root: 'my-popup', header: 'my-header', content: 'my-wheels', item: 'my-item' } },
        styles: { popup: { header: { paddingTop: '1px' } } },
      },
    })
    await nextTick()
    expect(document.querySelector('.my-popup')).not.toBeNull()
    const header = document.querySelector<HTMLElement>('.am-picker-popup-header')!
    expect(header.classList.contains('my-header')).toBe(true)
    expect(header.style.paddingTop).toBe('1px')
    expect(document.querySelector('.am-picker-view')!.classList.contains('my-wheels')).toBe(true)
    expect(document.querySelectorAll('.am-picker-view-item.my-item')).toHaveLength(24 + 60 + 60)
  })
})

describe('TimeRangePicker', () => {
  const tabs = () => [...document.querySelectorAll<HTMLElement>('.am-range-picker-tab')]

  it('is TimePicker.RangePicker and registers <am-time-range-picker>', () => {
    expect(TimePicker.RangePicker).toBe(TimeRangePicker)
    const app = createApp({ render: () => null })
    app.use(TimePicker)
    expect(app.component('AmTimeRangePicker')).toBe(TimeRangePicker)
    expect(app.component('AmTimePicker')).toBe(TimePicker)
  })

  it('renders both sides with the time placeholders and time wheels only', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: { defaultOpenValue: dayjs('2024-05-06 08:09:10'), rootClass: 'my-root' },
      attrs: { 'data-id': 'x' },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['am-time-picker', 'am-time-range-picker', 'am-range-picker', 'my-root']))
    expect(trigger.attributes('data-id')).toBe('x')
    expect(wrapper.findAll('.am-range-picker-input').map(el => el.text())).toEqual(['开始', '结束'])
    await trigger.trigger('click')
    expect(document.querySelector('.am-time-picker-root')).not.toBeNull()
    expect(tabs()).toHaveLength(2)
    expect(columnsOf()).toHaveLength(3)
    expect(selectedOf()).toEqual(['08时', '09分', '10秒'])
  })

  it('commits [start, end] with change, ok and confirm (uncontrolled)', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: { defaultValue: [dayjs('2024-05-06 08:00'), dayjs('2024-05-06 10:00')], format: 'HH:mm', virtual: false },
    })
    expect(wrapper.findAll('.am-range-picker-input').map(el => el.text())).toEqual(['08:00', '10:00'])
    await wrapper.find('[data-range="end"]').trigger('click')
    await nextTick()
    expect(columnsOf()).toHaveLength(2)
    await clickOption(0, '18时')
    const [, strings, info] = wrapper.emitted('calendarChange')![0] as [unknown, [string, string], { range: string }]
    expect(strings).toEqual(['08:00', '18:00'])
    expect(info).toEqual({ range: 'end' })
    await clickButton('confirm')
    const [times, texts] = wrapper.emitted('change')![0] as [dayjs.Dayjs[], [string, string]]
    expect(times.map(time => time.format('HH:mm'))).toEqual(['08:00', '18:00'])
    expect(texts).toEqual(['08:00', '18:00'])
    expect((wrapper.emitted('ok')![0] as any)[0]).toHaveLength(2)
    expect((wrapper.emitted('confirm')![0] as any)[1]).toEqual(['08:00', '18:00'])
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.findAll('.am-range-picker-input').map(el => el.text())).toEqual(['08:00', '18:00'])
  })

  it('binds strings with valueFormat (controlled), use12Hours and showSecond decide the columns', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: { value: ['08:30', '09:30'], valueFormat: 'HH:mm', showSecond: false, minuteStep: 30, virtual: false },
    })
    expect(wrapper.findAll('.am-range-picker-input').map(el => el.text())).toEqual(['08:30', '09:30'])
    await wrapper.find('[data-range="start"]').trigger('click')
    await nextTick()
    expect(columnsOf()).toHaveLength(2)
    expect(labelsOf(columnsOf()[1])).toEqual(['00分', '30分'])
    await clickOption(1, '00分')
    await clickButton('confirm')
    expect(wrapper.emitted('update:value')![0]).toEqual([['08:00', '09:30']])
    expect(wrapper.findAll('.am-range-picker-input')[0].text()).toBe('08:30')

    const twelve = mount(TimeRangePicker, { props: { defaultValue: [dayjs('2024-05-06 15:00:00'), null], use12Hours: true } })
    expect(twelve.findAll('.am-range-picker-input')[0].text()).toBe('3:00:00 pm')
  })

  it('defaultOpenValue takes one time per side', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: { defaultOpenValue: [dayjs('2024-05-06 08:00:00'), dayjs('2024-05-06 18:30:00')] },
    })
    await wrapper.find('[data-range="start"]').trigger('click')
    await nextTick()
    expect(selectedOf()).toEqual(['08时', '00分', '00秒'])
    tabs()[1].click()
    await nextTick()
    await nextTick()
    expect(selectedOf()).toEqual(['18时', '30分', '00秒'])
  })

  it('passes the side to disabledTime and hides the disabled options', async () => {
    const sides: unknown[] = []
    const froms: unknown[] = []
    const wrapper = mount(TimeRangePicker, {
      props: {
        defaultValue: [dayjs('2024-05-06 09:00'), dayjs('2024-05-06 10:00')],
        format: 'HH:mm',
        hideDisabledOptions: true,
        virtual: false,
        disabledTime: (_date, range, info) => {
          sides.push(range)
          if (range === 'end')
            froms.push(info.from?.format('HH:mm'))
          return { disabledHours: () => (range === 'start' ? [0, 1, 2] : [22, 23]) }
        },
      },
    })
    await wrapper.find('[data-range="start"]').trigger('click')
    await nextTick()
    expect(labelsOf(columnsOf()[0])[0]).toBe('03时')
    expect(labelsOf(columnsOf()[0])).toContain('23时')
    tabs()[1].click()
    await nextTick()
    await nextTick()
    expect(labelsOf(columnsOf()[0])).not.toContain('23时')
    expect(sides).toEqual(expect.arrayContaining(['start', 'end']))
    expect(froms).toContain('09:00')
    expect(document.querySelectorAll('.am-picker-view-item-disabled')).toHaveLength(0)
  })

  it('forwards prefix, suffix, separator, footer and the clear icon', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: {
        defaultValue: [dayjs('2024-05-06 09:00'), dayjs('2024-05-06 10:00')],
        allowClear: true,
        prefix: 'Open',
        defaultOpen: true,
        renderExtraFooter: mode => h('i', { class: 'extra' }, mode),
      },
      slots: { separator: () => 'to', suffix: () => h('b', 'S') },
    })
    await nextTick()
    expect(wrapper.find('.am-picker-trigger-prefix').text()).toBe('Open')
    expect(wrapper.find('.am-range-picker-separator').text()).toBe('to')
    expect(document.querySelector('.am-picker-popup-footer .extra')!.textContent).toBe('time')
    await clickButton('cancel')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    await wrapper.find('.am-picker-trigger-clear').trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([null, ['', '']])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    await nextTick()
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('S')
  })

  it('forwards the custom trigger, title, header, footer and renderExtraFooter slots (slot over prop)', async () => {
    const wrapper = mount(TimeRangePicker, {
      props: {
        defaultValue: [dayjs('2024-05-06 09:00'), dayjs('2024-05-06 10:00')],
        format: 'HH:mm',
        title: 'prop',
        renderExtraFooter: 'prop',
      },
      slots: {
        default: ({ labels, toggle }: any) => h('button', { class: 'custom', onClick: () => toggle(true, 'end') }, labels.join('|')),
        title: () => h('b', { class: 'by-title' }, 'T'),
        header: () => h('i', { class: 'by-header' }),
        footer: () => h('i', { class: 'by-footer' }),
        renderExtraFooter: ({ mode }: any) => h('i', { class: 'by-extra' }, mode),
      },
    })
    expect(wrapper.find('.am-picker-trigger').exists()).toBe(false)
    expect(wrapper.find('.custom').text()).toBe('09:00|10:00')
    await wrapper.find('.custom').trigger('click')
    await nextTick()
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(tabs()[1].className).toContain('selected')
    expect(document.querySelector('.am-picker-popup-title .by-title')).not.toBeNull()
    expect(document.querySelector('.by-header')).not.toBeNull()
    expect(document.querySelector('.by-footer')).not.toBeNull()
    const footer = document.querySelector('.am-picker-popup-footer')!
    expect(footer.querySelector('.by-extra')!.textContent).toBe('time')
    expect(footer.textContent).not.toContain('prop')
    expect((wrapper.vm as any).nativeElement).toBeNull()
  })

  it('exposes toggle(open, range), focus, blur and nativeElement; follows the locale and disabled', async () => {
    const wrapper = mount(TimeRangePicker, { attachTo: document.body })
    const vm = wrapper.vm as any
    const trigger = wrapper.find('.am-picker-trigger').element
    expect(vm.nativeElement).toBe(trigger)
    vm.focus()
    expect(document.activeElement).toBe(trigger)
    vm.blur()
    expect(document.activeElement).not.toBe(trigger)
    vm.toggle(true, 'end')
    await nextTick()
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(wrapper.find('[data-range="end"]').classes()).toContain('am-range-picker-input-active')

    const disabled = mount(TimeRangePicker, { props: { disabled: true } })
    await disabled.find('.am-picker-trigger').trigger('click')
    expect(disabled.emitted('update:open')).toBeUndefined()

    const english = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: { default: () => h(TimeRangePicker, { placeholder: ['From', 'To'] }) },
    })
    expect(english.findAll('.am-range-picker-input').map(el => el.text())).toEqual(['From', 'To'])
  })
})

describe('TimePicker in ConfigProvider', () => {
  it('virtual: own prop > ConfigProvider > on', async () => {
    const minutes = () => columnsOf()[1].querySelectorAll('.am-picker-view-item')
    mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(TimePicker, { defaultOpen: true }) },
    })
    await nextTick()
    expect(minutes()).toHaveLength(60)

    document.body.innerHTML = ''
    mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(TimePicker, { defaultOpen: true, virtual: true }) },
    })
    await nextTick()
    expect(minutes().length).toBeLessThan(30)
  })
})
