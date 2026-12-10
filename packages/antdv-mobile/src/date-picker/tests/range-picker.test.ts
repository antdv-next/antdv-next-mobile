import type { Dayjs } from 'dayjs'
import { mount } from '@vue/test-utils'
import dayjs from 'dayjs'
import { describe, expect, it, vi } from 'vitest'
import { computed, h, nextTick } from 'vue'
import DatePicker, { DateRangePicker } from '..'
import ConfigProvider from '../../config-provider'
import { formItemInputContextKey } from '../../form/context'
import enUS from '../../locale/en_US'

const minDate = dayjs('2020-01-01')
const maxDate = dayjs('2025-12-31')
const base = { virtual: false, minDate, maxDate }

const columnsOf = () => [...document.querySelectorAll('.am-picker-view-column')]
const labelsOf = (column: Element) => [...column.querySelectorAll('.am-picker-view-item')].map(el => el.textContent!.trim())
const selectedOf = () => [...document.querySelectorAll('.am-picker-view-item-selected')].map(el => el.textContent!.trim())
const tabsOf = () => [...document.querySelectorAll<HTMLElement>('.am-range-picker-tab')]
const tabValues = () => [...document.querySelectorAll('.am-range-picker-tab-value')].map(el => el.textContent!.trim())
const activeTab = () => tabsOf().findIndex(el => el.classList.contains('am-segmented-item-selected'))
function clickOption(column: number, text: string) {
  const el = [...columnsOf()[column].querySelectorAll<HTMLElement>('.am-picker-view-item')].find(item => item.textContent!.trim() === text)!
  el.click()
  return nextTick()
}
function clickTab(index: number) {
  tabsOf()[index].click()
  return nextTick()
}
function clickButton(type: 'confirm' | 'cancel') {
  document.querySelector<HTMLElement>(`.am-picker-popup-${type}`)!.click()
  return nextTick()
}
const range = (start: string, end: string): [Dayjs, Dayjs] => [dayjs(start), dayjs(end)]

describe('DatePicker.RangePicker', () => {
  it('requires selectable dates at both ends', async () => {
    const wrapper = mount(DateRangePicker, {
      props: {
        ...base,
        defaultOpen: true,
        valueFormat: 'YYYY-MM-DD',
        defaultValue: ['2025-01-10', '2025-02-10'],
        disabledDate: date => date.month() === 1,
      },
    })
    await clickButton('confirm')
    expect(wrapper.emitted('confirm')).toBeUndefined()
    await clickTab(1)
    await clickOption(1, '3月')
    await clickButton('confirm')
    expect(wrapper.emitted('change')![0][0]).toEqual(['2025-01-10', '2025-03-10'])
  })

  it('is exposed like antdv-next', () => {
    expect(DatePicker.RangePicker).toBe(DateRangePicker)
    expect(DateRangePicker.name).toBe('AmRangePicker')
  })

  it('renders the trigger with two placeholders and a separator', () => {
    const wrapper = mount(DateRangePicker, { props: base })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['am-range-picker', 'am-picker-trigger-outlined']))
    const inputs = wrapper.findAll('.am-range-picker-input')
    expect(inputs.map(input => input.text())).toEqual(['开始日期', '结束日期'])
    expect(inputs.every(input => input.classes().includes('am-range-picker-input-placeholder'))).toBe(true)
    expect(wrapper.find('.am-range-picker-separator .anticon').exists()).toBe(true)
    expect(document.querySelector('.am-picker-popup')).toBeNull()
  })

  it('renders the value, custom placeholder, separator prop and slot', async () => {
    const wrapper = mount(DateRangePicker, {
      props: { ...base, defaultValue: [dayjs('2024-05-01'), null], placeholder: ['From', 'To'], separator: '~', format: 'YYYY/MM/DD' },
    })
    const inputs = wrapper.findAll('.am-range-picker-input')
    expect(inputs[0].text()).toBe('2024/05/01')
    expect(inputs[0].classes()).not.toContain('am-range-picker-input-placeholder')
    expect(inputs[1].text()).toBe('To')
    expect(wrapper.find('.am-range-picker-separator').text()).toBe('~')

    const slotted = mount(DateRangePicker, { props: { ...base, separator: '~' }, slots: { separator: () => 'to' } })
    expect(slotted.find('.am-range-picker-separator').text()).toBe('to')
  })

  it('opens on the tapped half, commits both sides on confirm (uncontrolled)', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, defaultValue: range('2024-05-10', '2024-05-20') } })
    await wrapper.findAll('.am-range-picker-input')[1].trigger('click')
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(wrapper.emitted('update:open')![0]).toEqual([true])
    expect(activeTab()).toBe(1)
    expect(wrapper.findAll('.am-range-picker-input')[1].classes()).toContain('am-range-picker-input-active')
    expect(tabsOf().map(tab => tab.querySelector('.am-range-picker-tab-title')!.textContent)).toEqual(['开始', '结束'])
    expect(tabValues()).toEqual(['2024-05-10', '2024-05-20'])
    expect(selectedOf()).toEqual(['2024年', '5月', '20日'])

    await clickOption(2, '25日')
    const [dates, strings, info] = wrapper.emitted('calendarChange')![0] as [Dayjs[], string[], { range: string }]
    expect(dates.every(date => dayjs.isDayjs(date))).toBe(true)
    expect(strings).toEqual(['2024-05-10', '2024-05-25'])
    expect(info).toEqual({ range: 'end' })
    expect(wrapper.emitted('change')).toBeUndefined()

    await clickTab(0)
    expect(selectedOf()).toEqual(['2024年', '5月', '10日'])
    await clickOption(2, '12日')
    expect(tabValues()).toEqual(['2024-05-12', '2024-05-25'])

    await clickButton('confirm')
    expect(wrapper.emitted('change')).toHaveLength(1)
    const [value, dateStrings] = wrapper.emitted('change')![0] as [Dayjs[], string[]]
    expect(value.map(date => date.format('YYYY-MM-DD'))).toEqual(['2024-05-12', '2024-05-25'])
    expect(dateStrings).toEqual(['2024-05-12', '2024-05-25'])
    expect(wrapper.emitted('update:value')).toHaveLength(1)
    expect((wrapper.emitted('confirm')![0] as any)[1]).toEqual(['2024-05-12', '2024-05-25'])
    expect(wrapper.emitted('openChange')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.findAll('.am-range-picker-input').map(input => input.text())).toEqual(['2024-05-12', '2024-05-25'])
  })

  it('opens on the start tab from the start half and does not emit change when nothing changed', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, defaultValue: range('2024-05-10', '2024-05-20') } })
    await wrapper.findAll('.am-range-picker-input')[0].trigger('click')
    expect(activeTab()).toBe(0)
    await clickButton('confirm')
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('keeps the end >= start: the end wheel min follows the start', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, defaultValue: range('2024-05-10', '2024-05-20') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(2, '28日')
    // the end is pushed to the start
    expect(tabValues()).toEqual(['2024-05-28', '2024-05-28'])
    await clickTab(1)
    const columns = columnsOf()
    expect(labelsOf(columns[0])).toEqual(['2024年', '2025年'])
    expect(labelsOf(columns[1])[0]).toBe('5月')
    expect(labelsOf(columns[2])[0]).toBe('28日')
    await clickOption(2, '30日')
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toEqual(['2024-05-28', '2024-05-30'])
  })

  it('fills both sides from an empty value and discards on cancel', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, defaultPickerValue: dayjs('2023-03-03') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2023-03-03', '2023-03-03'])
    await clickOption(2, '8日')
    // an untouched end follows the start
    expect(tabValues()).toEqual(['2023-03-08', '2023-03-08'])
    await clickButton('cancel')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.findAll('.am-range-picker-input-placeholder')).toHaveLength(2)

    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2023-03-03', '2023-03-03'])
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toEqual(['2023-03-03', '2023-03-03'])
  })

  it('allowEmpty keeps a side that was never opened empty', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, allowEmpty: [false, true], defaultPickerValue: dayjs('2023-03-03') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2023-03-03', '结束日期'])
    await clickButton('confirm')
    const [value, strings] = wrapper.emitted('change')![0] as [(Dayjs | null)[], string[]]
    expect(value[1]).toBeNull()
    expect(strings).toEqual(['2023-03-03', ''])

    // opening the end tab picks its date
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickTab(1)
    expect(tabValues()).toEqual(['2023-03-03', '2023-03-03'])
    await clickButton('confirm')
    expect((wrapper.emitted('change')![1] as any)[1]).toEqual(['2023-03-03', '2023-03-03'])
  })

  it('works controlled with v-model:value and v-model:open', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, value: range('2024-01-01', '2024-01-05'), open: false } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.emitted('update:open')![0]).toEqual([true])
    expect(document.querySelector('.am-picker-popup')).toBeNull()
    await wrapper.setProps({ open: true })
    await nextTick()
    expect(activeTab()).toBe(0)
    await clickOption(2, '3日')
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toEqual(['2024-01-03', '2024-01-05'])
    // the prop still owns the value
    expect(wrapper.findAll('.am-range-picker-input')[0].text()).toBe('2024-01-01')
    await wrapper.setProps({ value: range('2024-01-03', '2024-01-05') })
    expect(wrapper.findAll('.am-range-picker-input')[0].text()).toBe('2024-01-03')
  })

  it('supports valueFormat', async () => {
    const wrapper = mount(DateRangePicker, {
      props: { virtual: false, valueFormat: 'YYYY/MM/DD', minDate: '2020/01/01', maxDate: '2025/12/31', defaultValue: ['2024/05/10', '2024/05/20'] },
    })
    expect(wrapper.findAll('.am-range-picker-input').map(input => input.text())).toEqual(['2024-05-10', '2024-05-20'])
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(2, '11日')
    await clickButton('confirm')
    expect(wrapper.emitted('update:value')![0]).toEqual([['2024/05/11', '2024/05/20']])
    expect(wrapper.emitted('change')![0]).toEqual([['2024/05/11', '2024/05/20'], ['2024-05-11', '2024-05-20']])
  })

  it('supports picker modes and showTime', async () => {
    const month = mount(DateRangePicker, { props: { ...base, picker: 'month', defaultValue: range('2024-03-15', '2024-06-15') } })
    expect(month.findAll('.am-range-picker-input').map(input => input.text())).toEqual(['2024-03', '2024-06'])
    await month.find('.am-picker-trigger').trigger('click')
    expect(columnsOf()).toHaveLength(2)
    await clickButton('cancel')
    month.unmount()
    document.body.innerHTML = ''

    const time = mount(DateRangePicker, {
      props: { ...base, showTime: { format: 'HH:mm' }, defaultValue: [dayjs('2024-03-15 08:30'), dayjs('2024-03-15 18:00')] },
    })
    expect(time.findAll('.am-range-picker-input')[1].text()).toBe('2024-03-15 18:00')
    await time.find('.am-picker-trigger').trigger('click')
    expect(columnsOf()).toHaveLength(5)
  })

  it('clears with allowClear', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, allowClear: true, defaultValue: range('2024-05-10', '2024-05-20') } })
    await wrapper.find('.am-picker-trigger-clear').trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([null, ['', '']])
    expect(wrapper.emitted('update:value')![0]).toEqual([null])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('openChange')).toBeUndefined()
    // nothing to clear any more
    expect(wrapper.find('.am-picker-trigger-clear').exists()).toBe(false)
  })

  it('disabled blocks the popup, a disabled side keeps its value', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, disabled: true } })
    expect(wrapper.find('.am-picker-trigger').classes()).toContain('am-picker-trigger-disabled')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.emitted('openChange')).toBeUndefined()

    const partial = mount(DateRangePicker, { props: { ...base, disabled: [true, false], defaultValue: range('2024-05-10', '2024-05-20') } })
    expect(partial.find('.am-picker-trigger').classes()).not.toContain('am-picker-trigger-disabled')
    expect(partial.findAll('.am-range-picker-input')[0].classes()).toContain('am-range-picker-input-disabled')
    await partial.findAll('.am-range-picker-input')[0].trigger('click')
    // the start is fixed: the popup lands on the end tab, bounded by the start
    expect(activeTab()).toBe(1)
    expect(tabsOf()[0].classList.contains('am-segmented-item-disabled')).toBe(true)
    expect(labelsOf(columnsOf()[2])[0]).toBe('10日')
    await clickOption(2, '15日')
    await clickButton('confirm')
    expect((partial.emitted('change')![0] as any)[1]).toEqual(['2024-05-10', '2024-05-15'])
  })

  it('passes attrs, rootClass, classes, size, status and variant to the trigger', () => {
    const wrapper = mount(DateRangePicker, {
      props: {
        ...base,
        size: 'large',
        status: 'error',
        variant: 'filled',
        rootClass: 'my-root',
        classes: { root: 'my-trigger', content: 'my-content', popup: 'my-popup' },
        defaultOpen: true,
      },
      attrs: { 'class': 'from-attrs', 'data-id': 'range' },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining([
      'from-attrs',
      'my-root',
      'my-trigger',
      'am-picker-trigger-lg',
      'am-picker-trigger-status-error',
      'am-picker-trigger-filled',
      'am-picker-trigger-open',
    ]))
    expect(trigger.attributes('data-id')).toBe('range')
    expect(wrapper.find('.am-picker-trigger-content').classes()).toEqual(expect.arrayContaining(['am-range-picker-content', 'my-content']))
    expect(document.querySelector('.am-picker-popup')!.classList.contains('my-popup')).toBe(true)
  })

  it('renders slots: custom trigger, title, header, footer, suffixIcon', async () => {
    const wrapper = mount(DateRangePicker, {
      props: { ...base, title: 'prop title', defaultValue: range('2024-05-10', '2024-05-20') },
      slots: {
        default: ({ label, labels, toggle }: any) => h('button', { class: 'custom', onClick: () => toggle(true, 'end') }, `${label}|${labels.length}`),
        title: () => 'slot title',
        header: () => h('div', { class: 'my-header' }),
        footer: () => h('div', { class: 'my-footer' }),
      },
    })
    expect(wrapper.find('.am-picker-trigger').exists()).toBe(false)
    expect(wrapper.find('.custom').text()).toBe('2024-05-10 ~ 2024-05-20|2')
    await wrapper.find('.custom').trigger('click')
    expect(activeTab()).toBe(1)
    expect(document.querySelector('.am-picker-popup-title')!.textContent).toBe('slot title')
    expect(document.querySelector('.my-header')).not.toBeNull()
    expect(document.querySelector('.my-footer')).not.toBeNull()

    const icon = mount(DateRangePicker, { props: { ...base, suffixIcon: 'prop' }, slots: { suffixIcon: () => 'slot' } })
    expect(icon.find('.am-picker-trigger-suffix').text()).toBe('slot')
  })

  it('exposes toggle and supports trigger=false', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, trigger: false } })
    expect(wrapper.find('.am-picker-trigger').exists()).toBe(false)
    ;(wrapper.vm as any).toggle(true, 'end')
    await nextTick()
    expect(document.querySelector('.am-picker-popup')).not.toBeNull()
    expect(activeTab()).toBe(1)
    ;(wrapper.vm as any).toggle()
    await nextTick()
    expect(wrapper.emitted('openChange')!.map(args => args[0])).toEqual([true, false])
  })

  it('follows ConfigProvider size, disabled and locale', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentSize: 'small', componentDisabled: true, locale: enUS },
      slots: { default: () => h(DateRangePicker, base) },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['am-picker-trigger-sm', 'am-picker-trigger-disabled']))
    expect(wrapper.findAll('.am-range-picker-input').map(input => input.text())).toEqual(['Start date', 'End date'])

    const enabled = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: { default: () => h(DateRangePicker, { ...base, picker: 'time', defaultOpen: true }) },
    })
    expect(enabled.findAll('.am-range-picker-input').map(input => input.text())).toEqual(['Start', 'End'])
    expect(tabsOf().map(tab => tab.querySelector('.am-range-picker-tab-title')!.textContent)).toEqual(['Start', 'End'])
  })

  it('reports to the form item', async () => {
    const onFieldChange = vi.fn()
    const onFieldBlur = vi.fn()
    const wrapper = mount(DateRangePicker, {
      props: base,
      global: {
        provide: {
          [formItemInputContextKey as symbol]: {
            status: computed(() => 'error'),
            id: computed(() => 'range'),
            onFieldChange,
            onFieldBlur,
            isFormItemInput: true,
          },
        },
      },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toContain('am-picker-trigger-status-error')
    expect(trigger.attributes('id')).toBe('range')
    await trigger.trigger('click')
    await clickButton('confirm')
    await nextTick()
    expect(onFieldChange).toHaveBeenCalledTimes(1)
    expect(onFieldBlur).toHaveBeenCalledTimes(1)
  })

  it('emits ok with confirm (PC name)', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, valueFormat: 'YYYY-MM-DD', defaultValue: ['2024-05-10', '2024-05-20'] } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickButton('confirm')
    expect(wrapper.emitted('ok')![0]).toEqual([['2024-05-10', '2024-05-20']])
    expect(wrapper.emitted('confirm')![0]).toEqual([['2024-05-10', '2024-05-20'], ['2024-05-10', '2024-05-20']])
  })

  it('renders prefix, suffix and the object form of allowClear', async () => {
    const wrapper = mount(DateRangePicker, {
      props: { ...base, prefix: 'P', suffix: 'S', suffixIcon: 'old', allowClear: { clearIcon: 'x' } },
      slots: { prefix: () => 'slot prefix' },
    })
    expect(wrapper.find('.am-picker-trigger-prefix').text()).toBe('slot prefix')
    // no value: nothing to clear, the suffix shows
    expect(wrapper.find('.am-picker-trigger-clear').exists()).toBe(false)
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('S')

    const valued = mount(DateRangePicker, { props: { ...base, defaultValue: range('2024-05-10', '2024-05-20'), allowClear: { clearIcon: 'x' } } })
    expect(valued.find('.am-picker-trigger-clear').text()).toBe('x')
    const off = mount(DateRangePicker, { props: { ...base, defaultValue: range('2024-05-10', '2024-05-20'), allowClear: { disabled: true } } })
    expect(off.find('.am-picker-trigger-clear').exists()).toBe(false)
    const slot = mount(DateRangePicker, { props: base, slots: { suffix: ({ open }: any) => `open ${open}` } })
    expect(slot.find('.am-picker-trigger-suffix').text()).toBe('open false')
  })

  it('exposes focus, blur and nativeElement', () => {
    const wrapper = mount(DateRangePicker, { props: base, attachTo: document.body })
    const vm = wrapper.vm as any
    const el = wrapper.find('.am-picker-trigger').element
    expect(vm.nativeElement).toBe(el)
    vm.focus()
    expect(document.activeElement).toBe(el)
    vm.blur()
    expect(document.activeElement).not.toBe(el)
  })

  it('disabledDate gets info.from on the end side', async () => {
    // at most 7 days after the start
    const disabledDate = vi.fn((current: Dayjs, info: { type: string, from?: Dayjs }) => !!info.from && current.diff(info.from, 'day') > 6)
    const wrapper = mount(DateRangePicker, { props: { ...base, disabledDate, defaultValue: range('2024-05-10', '2024-05-12') } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    // start side: free
    expect(disabledDate.mock.calls.every(([, info]) => info.type === 'date')).toBe(true)
    expect(document.querySelectorAll('.am-picker-view-item-disabled')).toHaveLength(0)
    await clickTab(1)
    const from = disabledDate.mock.calls.slice(-1)[0][1].from!
    expect(from.format('YYYY-MM-DD')).toBe('2024-05-10')
    const disabled = [...columnsOf()[2].querySelectorAll('.am-picker-view-item-disabled')].map(el => el.textContent!.trim())
    expect(disabled[0]).toBe('17日')
    // moving the start pulls an end that is now too far back into the allowed window
    await clickTab(0)
    await clickOption(2, '1日')
    await clickOption(2, '20日')
    await clickOption(2, '1日')
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toEqual(['2024-05-01', '2024-05-07'])
  })

  it('disabledTime gets the side and info.from', async () => {
    const disabledTime = vi.fn((_date: Dayjs, side: string, _info: { from?: Dayjs }) => ({ disabledHours: () => (side === 'end' ? [0, 1, 2] : []) }))
    const wrapper = mount(DateRangePicker, {
      props: { ...base, showTime: { format: 'HH:mm' }, disabledTime, hideDisabledOptions: true, defaultValue: [dayjs('2024-03-15 08:30'), dayjs('2024-03-16 18:00')] },
    })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(labelsOf(columnsOf()[3])[0]).toBe('00时')
    expect(disabledTime.mock.calls.slice(-1)[0][1]).toBe('start')
    expect(disabledTime.mock.calls.slice(-1)[0][2].from).toBeUndefined()
    await clickTab(1)
    expect(labelsOf(columnsOf()[3])[0]).toBe('03时')
    expect(disabledTime.mock.calls.slice(-1)[0][1]).toBe('end')
    expect(disabledTime.mock.calls.slice(-1)[0][2].from!.format('YYYY-MM-DD HH:mm')).toBe('2024-03-15 08:30')
  })

  it('accepts a [start, end] defaultPickerValue and showTime.defaultOpenValue', async () => {
    const wrapper = mount(DateRangePicker, { props: { ...base, defaultPickerValue: [dayjs('2024-03-01'), dayjs('2024-04-15')] } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2024-03-01', '2024-04-15'])
    // the end has a default of its own: it does not follow the start
    await clickOption(2, '5日')
    expect(tabValues()).toEqual(['2024-03-05', '2024-04-15'])
    wrapper.unmount()
    document.body.innerHTML = ''

    const single = mount(DateRangePicker, { props: { ...base, defaultPickerValue: dayjs('2024-03-01') } })
    await single.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2024-03-01', '2024-03-01'])
    single.unmount()
    document.body.innerHTML = ''

    const time = mount(DateRangePicker, {
      props: { ...base, showTime: { defaultOpenValue: ['00:00:00', '23:59:59'] }, defaultPickerValue: dayjs('2024-03-01 10:00:00') },
    })
    await time.find('.am-picker-trigger').trigger('click')
    expect(tabValues()).toEqual(['2024-03-01 00:00:00', '2024-03-01 23:59:59'])
    // the end keeps following the start, with its own time
    await clickOption(2, '5日')
    expect(tabValues()).toEqual(['2024-03-05 00:00:00', '2024-03-05 23:59:59'])
  })

  it('presets move both wheels and commit on confirm', async () => {
    const wrapper = mount(DateRangePicker, {
      props: {
        ...base,
        presets: [
          { label: 'May', value: [dayjs('2024-05-01'), dayjs('2024-05-31')] },
          { label: 'Fn', value: () => [dayjs('2024-06-10'), dayjs('2024-06-01')] },
        ],
      },
    })
    await wrapper.find('.am-picker-trigger').trigger('click')
    const chips = [...document.querySelectorAll<HTMLElement>('.am-date-picker-presets .am-button')]
    expect(chips.map(chip => chip.textContent!.trim())).toEqual(['May', 'Fn'])
    chips[0].click()
    await nextTick()
    expect(tabValues()).toEqual(['2024-05-01', '2024-05-31'])
    expect(selectedOf()).toEqual(['2024年', '5月', '1日'])
    expect(wrapper.emitted('calendarChange')!.slice(-1)[0][1]).toEqual(['2024-05-01', '2024-05-31'])
    expect(wrapper.emitted('change')).toBeUndefined()
    // the end can never be before the start
    chips[1].click()
    await nextTick()
    expect(tabValues()).toEqual(['2024-06-10', '2024-06-10'])
    chips[0].click()
    await nextTick()
    await clickButton('confirm')
    expect((wrapper.emitted('change')![0] as any)[1]).toEqual(['2024-05-01', '2024-05-31'])
  })

  it('renders renderExtraFooter and the popup semantic parts', async () => {
    mount(DateRangePicker, {
      props: { ...base, defaultOpen: true, renderExtraFooter: (mode: string) => `extra ${mode}`, classes: { popup: { root: 'my-popup', content: 'my-content', footer: 'my-footer' } } },
    })
    await nextTick()
    const footer = document.querySelector('.am-picker-popup-footer')!
    expect(footer.textContent).toBe('extra date')
    expect(footer.classList.contains('my-footer')).toBe(true)
    expect(document.querySelector('.am-picker-popup')!.classList.contains('my-popup')).toBe(true)
    expect(document.querySelector('.am-date-picker-view')!.classList.contains('my-content')).toBe(true)
  })
})
