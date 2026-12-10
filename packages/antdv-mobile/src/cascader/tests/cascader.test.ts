import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { computed, h, nextTick, reactive } from 'vue'
import Cascader, { CascaderView } from '..'
import ConfigProvider from '../../config-provider'
import { formItemInputContextKey } from '../../form/context'
import enUS from '../../locale/en_US'

const options = [
  {
    label: '浙江',
    value: 'zj',
    children: [
      { label: '杭州', value: 'hz', children: [{ label: '西湖', value: 'xh' }, { label: '余杭', value: 'yh' }] },
      { label: '宁波', value: 'nb', disabled: true },
    ],
  },
  { label: '江苏', value: 'js', children: [{ label: '南京', value: 'nj' }] },
  { label: '海南', value: 'hn' },
]

const tabsOf = (root: ParentNode = document) => [...root.querySelectorAll('.am-cascader-view-tab')].map(el => el.textContent!.trim())
const optionsOf = (root: ParentNode = document) => [...root.querySelectorAll('.am-cascader-view-option')].map(el => el.textContent!.trim())
function clickOption(text: string, root: ParentNode = document) {
  const el = [...root.querySelectorAll<HTMLElement>('.am-cascader-view-option')].find(item => item.textContent!.trim() === text)!
  el.click()
  return nextTick()
}

describe('CascaderView', () => {
  it.each(['throw', 'reject'])('allows retry after loadData fails (%s)', async (failure) => {
    const data = reactive([{ label: 'Province', value: 'p', isLeaf: false, children: [] as typeof options }])
    const loadData = vi.fn(() => {
      if (loadData.mock.calls.length === 1) {
        if (failure === 'throw')
          throw new Error('offline')
        return Promise.reject(new Error('offline'))
      }
      data[0].children = [{ label: 'City', value: 'c' }]
    })
    const wrapper = mount(Cascader, { props: { defaultOpen: true, options: data, loadData } })
    await clickOption('Province')
    await nextTick()
    expect(wrapper.emitted('confirm')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(document.querySelector('.am-cascader-view-option .am-spin-icon')).toBeNull()
    await clickOption('Province')
    await clickOption('City')
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['p', 'c'])
  })

  it('renders a placeholder tab and the first level', () => {
    const wrapper = mount(CascaderView, { props: { options } })
    expect(wrapper.classes()).toContain('am-cascader-view')
    expect(tabsOf(wrapper.element)).toEqual(['请选择'])
    expect(wrapper.find('.am-cascader-view-tab').classes()).toEqual(expect.arrayContaining(['am-cascader-view-tab-active', 'am-cascader-view-tab-placeholder']))
    expect(optionsOf(wrapper.element)).toEqual(['浙江', '江苏', '海南'])
  })

  it('advances level by level and emits change only on a leaf', async () => {
    const wrapper = mount(CascaderView, { props: { options } })
    await clickOption('浙江', wrapper.element)
    expect(tabsOf(wrapper.element)).toEqual(['浙江', '请选择'])
    expect(optionsOf(wrapper.element)).toEqual(['杭州', '宁波'])
    expect(wrapper.emitted('tabChange')![0]).toEqual([1])
    expect(wrapper.emitted('change')).toBeUndefined()
    await clickOption('杭州', wrapper.element)
    await clickOption('余杭', wrapper.element)
    expect(wrapper.emitted('update:value')![0]).toEqual([['zj', 'hz', 'yh']])
    const [value, selected] = wrapper.emitted('change')![0] as any
    expect(value).toEqual(['zj', 'hz', 'yh'])
    expect(selected.map((option: any) => option.label)).toEqual(['浙江', '杭州', '余杭'])
    expect(wrapper.emitted('finish')![0][0]).toEqual(['zj', 'hz', 'yh'])
    expect(wrapper.find('.am-cascader-view-option-selected').text()).toBe('余杭')
    expect(wrapper.emitted('select')).toHaveLength(3)
  })

  it('shows the path of a controlled value and lets tabs go back', async () => {
    const wrapper = mount(CascaderView, { props: { options, value: ['zj', 'hz', 'xh'] } })
    expect(tabsOf(wrapper.element)).toEqual(['浙江', '杭州', '西湖'])
    expect(wrapper.find('.am-cascader-view-option-selected').text()).toBe('西湖')
    await wrapper.findAll('.am-cascader-view-tab')[0].trigger('click')
    expect(optionsOf(wrapper.element)).toEqual(['浙江', '江苏', '海南'])
    expect(wrapper.find('.am-cascader-view-option-selected').text()).toBe('浙江')
    // picking another branch drops the deeper levels
    await clickOption('江苏', wrapper.element)
    expect(tabsOf(wrapper.element)).toEqual(['江苏', '请选择'])
    await wrapper.setProps({ value: ['hn'] })
    expect(tabsOf(wrapper.element)).toEqual(['海南'])
  })

  it('changeOnSelect emits on every level', async () => {
    const wrapper = mount(CascaderView, { props: { options, changeOnSelect: true } })
    await clickOption('浙江', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['zj'])
    expect(wrapper.emitted('finish')).toBeUndefined()
    await clickOption('杭州', wrapper.element)
    expect(wrapper.emitted('change')![1][0]).toEqual(['zj', 'hz'])
  })

  it('ignores disabled options', async () => {
    const wrapper = mount(CascaderView, { props: { options, defaultValue: ['zj'] } })
    expect(wrapper.findAll('.am-cascader-view-option')[1].classes()).toContain('am-cascader-view-option-disabled')
    await clickOption('宁波', wrapper.element)
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('supports fieldNames', async () => {
    const wrapper = mount(CascaderView, {
      props: {
        options: [{ name: 'A', code: 1, items: [{ name: 'A-1', code: 11 }] }],
        fieldNames: { label: 'name', value: 'code', children: 'items' },
      },
    })
    await clickOption('A', wrapper.element)
    await clickOption('A-1', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual([1, 11])
  })

  it('lazy loads children with a promise and shows the loading state', async () => {
    const data = reactive<any[]>([{ label: '广东', value: 'gd', isLeaf: false }])
    let resolve!: () => void
    const loadData = vi.fn((selected: any[]) => new Promise<void>((done) => {
      resolve = () => {
        selected[selected.length - 1].children = [{ label: '深圳', value: 'sz' }]
        done()
      }
    }))
    const wrapper = mount(CascaderView, { props: { options: data, loadData } })
    await clickOption('广东', wrapper.element)
    expect(loadData).toHaveBeenCalledTimes(1)
    expect(loadData.mock.calls[0][0].map((option: any) => option.value)).toEqual(['gd'])
    expect(wrapper.find('.am-cascader-view-option .am-spin-icon').exists()).toBe(true)
    expect(wrapper.emitted('change')).toBeUndefined()
    // taps are ignored while loading
    await clickOption('广东', wrapper.element)
    expect(loadData).toHaveBeenCalledTimes(1)
    resolve()
    await nextTick()
    await nextTick()
    expect(wrapper.find('.am-spin-icon').exists()).toBe(false)
    expect(tabsOf(wrapper.element)).toEqual(['广东', '请选择'])
    expect(optionsOf(wrapper.element)).toEqual(['深圳'])
    await clickOption('深圳', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['gd', 'sz'])
  })

  it('lazy loads PC-style (no promise, children assigned later) and treats empty results as a leaf', async () => {
    const data = reactive<any[]>([{ label: '广东', value: 'gd', isLeaf: false }, { label: '澳门', value: 'mo', isLeaf: false }])
    const wrapper = mount(CascaderView, { props: { options: data, loadData: () => {} } })
    await clickOption('广东', wrapper.element)
    expect(wrapper.find('.am-spin-icon').exists()).toBe(true)
    data[0].children = [{ label: '深圳', value: 'sz' }]
    await nextTick()
    await nextTick()
    expect(optionsOf(wrapper.element)).toEqual(['深圳'])

    await wrapper.findAll('.am-cascader-view-tab')[0].trigger('click')
    await clickOption('澳门', wrapper.element)
    data[1].isLeaf = true
    await nextTick()
    await nextTick()
    expect(wrapper.emitted('change')![0][0]).toEqual(['mo'])
    expect(wrapper.emitted('finish')![0][0]).toEqual(['mo'])
  })

  it('option slot wins over optionRender; empty content', () => {
    const optionRender = ({ option }: any) => h('i', { class: 'by-prop' }, option.label)
    const byProp = mount(CascaderView, { props: { options, optionRender } })
    expect(byProp.findAll('.by-prop')).toHaveLength(3)
    const bySlot = mount(CascaderView, { props: { options, optionRender }, slots: { option: ({ option }: any) => h('b', { class: 'by-slot' }, option.label) } })
    expect(bySlot.find('.by-prop').exists()).toBe(false)
    expect(bySlot.findAll('.by-slot')).toHaveLength(3)
    const empty = mount(CascaderView, { props: { options: [] } })
    expect(empty.find('.am-cascader-view-empty').text()).toBe('暂无数据')
    const custom = mount(CascaderView, { props: { options: [], notFoundContent: 'nothing' } })
    expect(custom.find('.am-cascader-view-empty').text()).toBe('nothing')
  })

  it('passes attrs, rootClass and classes', () => {
    const wrapper = mount(CascaderView, {
      props: { options, rootClass: 'root-cls', classes: { tab: 'tab-cls', option: 'option-cls', list: 'list-cls' } },
      attrs: { class: 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['root-cls', 'custom']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-cascader-view-tab').classes()).toContain('tab-cls')
    expect(wrapper.find('.am-cascader-view-option').classes()).toContain('option-cls')
    expect(wrapper.find('.am-cascader-view-list').classes()).toContain('list-cls')
  })
})

describe('Cascader', () => {
  it('renders the trigger and auto-confirms on a leaf', async () => {
    const wrapper = mount(Cascader, { props: { options, title: '选择地区' } })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toContain('am-cascader')
    expect(trigger.text()).toBe('请选择')
    await trigger.trigger('click')
    const popup = document.querySelector('.am-picker-popup')!
    expect(popup.closest('.am-popup-root')!.parentElement).toBe(document.body)
    expect(document.querySelector('.am-picker-popup-title')!.textContent).toBe('选择地区')
    // no confirm button: a leaf completes the selection
    expect(document.querySelector('.am-picker-popup-confirm')).toBeNull()
    await clickOption('浙江')
    await clickOption('杭州')
    expect(wrapper.emitted('change')).toBeUndefined()
    await clickOption('西湖')
    expect(wrapper.emitted('update:value')![0]).toEqual([['zj', 'hz', 'xh']])
    const [value, selected] = wrapper.emitted('change')![0] as any
    expect(value).toEqual(['zj', 'hz', 'xh'])
    expect(selected.map((option: any) => option.label)).toEqual(['浙江', '杭州', '西湖'])
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['zj', 'hz', 'xh'])
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.emitted('tabChange')).toHaveLength(2)
    expect(wrapper.find('.am-picker-trigger').text()).toBe('浙江 / 杭州 / 西湖')
  })

  it('cancel keeps the value and resets the browsed path', async () => {
    const wrapper = mount(Cascader, { props: { options, defaultValue: ['js', 'nj'] } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabsOf()).toEqual(['江苏', '南京'])
    document.querySelectorAll<HTMLElement>('.am-cascader-view-tab')[0].click()
    await nextTick()
    await clickOption('浙江')
    document.querySelector<HTMLElement>('.am-picker-popup-cancel')!.click()
    await nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.find('.am-picker-trigger').text()).toBe('江苏 / 南京')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(tabsOf()).toEqual(['江苏', '南京'])
  })

  it('changeOnSelect needs an explicit confirm', async () => {
    const wrapper = mount(Cascader, { props: { options, changeOnSelect: true } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    const confirm = document.querySelector<HTMLButtonElement>('.am-picker-popup-confirm')!
    expect(confirm.disabled).toBe(true)
    await clickOption('浙江')
    expect(confirm.disabled).toBe(false)
    expect(wrapper.emitted('change')).toBeUndefined()
    confirm.click()
    await nextTick()
    expect(wrapper.emitted('change')![0][0]).toEqual(['zj'])
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['zj'])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('浙江')
  })

  it('works controlled and with displayRender (slot wins)', async () => {
    const displayRender = (labels: string[]) => labels.join('-')
    const wrapper = mount(Cascader, { props: { options, value: ['zj', 'hz', 'xh'], displayRender } })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('浙江-杭州-西湖')
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption('余杭')
    expect(wrapper.emitted('update:value')![0]).toEqual([['zj', 'hz', 'yh']])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('浙江-杭州-西湖')
    await wrapper.setProps({ value: ['zj', 'hz', 'yh'] })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('浙江-杭州-余杭')

    const bySlot = mount(Cascader, {
      props: { options, value: ['hn'], displayRender },
      slots: { displayRender: ({ labels }: any) => h('b', { class: 'by-slot' }, labels[0]) },
    })
    expect(bySlot.find('.by-slot').text()).toBe('海南')
  })

  it('falls back to raw values for options that are not loaded', () => {
    const wrapper = mount(Cascader, { props: { options: [], value: ['a', 'b'] } })
    expect(wrapper.find('.am-picker-trigger').text()).toBe('a / b')
  })

  it('lazy loads inside the popup', async () => {
    const data = reactive<any[]>([{ label: '广东', value: 'gd', isLeaf: false }])
    const loadData = (selected: any[]) => Promise.resolve().then(() => {
      selected[0].children = [{ label: '深圳', value: 'sz' }]
    })
    const wrapper = mount(Cascader, { props: { options: data, loadData } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption('广东')
    expect(document.querySelector('.am-cascader-view-option .am-spin-icon')).not.toBeNull()
    await nextTick()
    await nextTick()
    await nextTick()
    expect(optionsOf()).toEqual(['深圳'])
    await clickOption('深圳')
    expect(wrapper.emitted('change')![0][0]).toEqual(['gd', 'sz'])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('广东 / 深圳')
  })

  it('clears, respects disabled, default slot and trigger=false', async () => {
    const wrapper = mount(Cascader, { props: { options, defaultValue: ['hn'], allowClear: true } })
    await wrapper.find('.am-picker-trigger-clear').trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([[], []])
    expect(wrapper.emitted('clear')).toHaveLength(1)

    const disabled = mount(Cascader, { props: { options, disabled: true } })
    await disabled.find('.am-picker-trigger').trigger('click')
    expect(disabled.emitted('update:open')).toBeUndefined()

    const custom = mount(Cascader, {
      props: { options, defaultValue: ['hn'] },
      slots: { default: ({ label, toggle }: any) => h('button', { class: 'custom', onClick: () => toggle() }, label) },
    })
    expect(custom.find('.custom').text()).toBe('海南')
    await custom.find('.custom').trigger('click')
    expect(custom.emitted('update:open')![0]).toEqual([true])

    const hidden = mount(Cascader, { props: { options, trigger: false, open: true } })
    await nextTick()
    expect(hidden.find('.am-picker-trigger').exists()).toBe(false)
    expect(document.querySelectorAll('.am-cascader-view').length).toBeGreaterThan(0)
  })

  it('exposes Cascader.View, follows locale and notifies the form item', async () => {
    expect(Cascader.View).toBe(CascaderView)
    const onFieldChange = vi.fn()
    const onFieldBlur = vi.fn()
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: { default: () => h(Cascader, { options }) },
      global: {
        provide: {
          [formItemInputContextKey as symbol]: {
            status: computed(() => 'error'),
            id: computed(() => 'area'),
            onFieldChange,
            onFieldBlur,
            isFormItemInput: true,
          },
        },
      },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.text()).toBe('Please select')
    expect(trigger.classes()).toContain('am-picker-trigger-status-error')
    expect(trigger.attributes('id')).toBe('area')
    await trigger.trigger('click')
    expect(tabsOf()).toEqual(['Select'])
    await clickOption('海南')
    await nextTick()
    expect(onFieldChange).toHaveBeenCalledTimes(1)
    expect(onFieldBlur).toHaveBeenCalledTimes(1)
  })
})

describe('Cascader virtual', () => {
  const cities = Array.from({ length: 3000 }, (_, i) => ({ label: `City ${i}`, value: `c${i}`, children: [{ label: `Area ${i}-a`, value: `a${i}` }] }))
  const big = [{ label: 'Province', value: 'p', children: cities }, { label: 'Other', value: 'o' }]
  const listOf = (root: ParentNode = document) => root.querySelector<HTMLElement>('.am-cascader-view-list')!

  it('mounts only a window of a 3,000-option level', async () => {
    const wrapper = mount(CascaderView, { props: { options: big } })
    expect(listOf(wrapper.element).classList.contains('am-virtual-list')).toBe(true)
    expect(listOf(wrapper.element).getAttribute('role')).toBe('listbox')
    await clickOption('Province', wrapper.element)
    await nextTick()
    const rendered = optionsOf(wrapper.element)
    expect(rendered.length).toBeGreaterThan(5)
    expect(rendered.length).toBeLessThan(30)
    expect(rendered[0]).toBe('City 0')
    expect(wrapper.find('.am-virtual-list-holder').attributes('style')).toContain(`height: ${3000 * 48}px`)

    const list = listOf(wrapper.element)
    list.scrollTop = 48 * 2000
    await wrapper.find('.am-cascader-view-list').trigger('scroll')
    expect(optionsOf(wrapper.element)).toContain('City 2000')
    expect(optionsOf(wrapper.element)).not.toContain('City 0')
    await clickOption('City 2001', wrapper.element)
    await clickOption('Area 2001-a', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['p', 'c2001', 'a2001'])
  })

  it('scrolls the selected option of a level into view when its tab is activated', async () => {
    const wrapper = mount(CascaderView, { props: { options: big, defaultValue: ['p', 'c2500', 'a2500'] } })
    await nextTick()
    await nextTick()
    expect(optionsOf(wrapper.element)).toEqual(['Area 2500-a'])
    await wrapper.findAll('.am-cascader-view-tab')[1].trigger('click')
    await nextTick()
    await nextTick()
    await nextTick()
    // jsdom has no layout (viewport 0): the centre of the row is at the top
    expect(listOf(wrapper.element).scrollTop).toBe(48 * 2500 + 24)
    expect(wrapper.find('.am-cascader-view-option-selected').text()).toBe('City 2500')
    expect(optionsOf(wrapper.element).length).toBeLessThan(30)
    // a level without a selection starts at the top
    await clickOption('City 2501', wrapper.element)
    await nextTick()
    expect(listOf(wrapper.element).scrollTop).toBe(0)
  })

  it('virtual: false renders every option; listHeight / listItemHeight size the list', async () => {
    const wrapper = mount(CascaderView, { props: { options: big, defaultValue: ['p'], virtual: false, listHeight: 240, listItemHeight: 40 } })
    await nextTick()
    expect(optionsOf(wrapper.element)).toHaveLength(3000)
    expect(wrapper.attributes('style')).toContain('--am-cascader-view-option-height: calc(40 * var(--am-design-unit))')
    expect(wrapper.attributes('style')).toContain('height: auto')
    expect(listOf(wrapper.element).style.height).toBe('calc(240 * var(--am-design-unit))')
    expect(wrapper.find('.am-virtual-list-item').attributes('style')).toContain('height: 40px')
  })

  it('popup: passes the virtual props and re-centres the selection on open', async () => {
    const wrapper = mount(Cascader, { props: { options: big, defaultValue: ['p', 'c1200'], changeOnSelect: true, listItemHeight: 50 } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await nextTick()
    await nextTick()
    await nextTick()
    // last reachable level: the areas of City 1200
    expect(optionsOf()).toEqual(['Area 1200-a'])
    ;(document.querySelectorAll('.am-cascader-view-tab')[1] as HTMLElement).click()
    await nextTick()
    await nextTick()
    await nextTick()
    expect(listOf().scrollTop).toBe(50 * 1200 + 25)
    expect(document.querySelectorAll('.am-cascader-view-option').length).toBeLessThan(30)
  })
})

describe('Cascader PC parity', () => {
  async function typeSearch(text: string, root: ParentNode = document) {
    const input = root.querySelector<HTMLInputElement>('.am-cascader-view-search-input')!
    input.value = text
    input.dispatchEvent(new Event('input'))
    await nextTick()
  }

  it('view: optionRender slot wins over the deprecated option slot and the prop', () => {
    const optionRender = ({ option }: any) => h('i', { class: 'by-prop' }, option.label)
    const wrapper = mount(CascaderView, {
      props: { options, optionRender },
      slots: {
        optionRender: ({ option, level, selected }: any) => h('b', { class: 'by-pc-slot' }, `${option.label}-${level}-${selected}`),
        option: () => h('b', { class: 'by-old-slot' }),
      },
    })
    expect(wrapper.find('.by-prop').exists()).toBe(false)
    expect(wrapper.find('.by-old-slot').exists()).toBe(false)
    expect(wrapper.findAll('.by-pc-slot').map(item => item.text())).toEqual(['浙江-0-false', '江苏-0-false', '海南-0-false'])
  })

  it('view: disabled by prop and by ConfigProvider, tabs stay switchable', async () => {
    const wrapper = mount(CascaderView, { props: { options, defaultValue: ['zj', 'hz'], disabled: true } })
    expect(wrapper.classes()).toContain('am-cascader-view-disabled')
    await clickOption('余杭', wrapper.element)
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    await wrapper.findAll('.am-cascader-view-tab')[0].trigger('click')
    expect(optionsOf(wrapper.element)).toEqual(['浙江', '江苏', '海南'])

    const byConfig = mount(ConfigProvider, {
      props: { componentDisabled: true },
      slots: { default: () => h(CascaderView, { options }) },
    })
    expect(byConfig.find('.am-cascader-view').classes()).toContain('am-cascader-view-disabled')
    const enabled = mount(ConfigProvider, {
      props: { componentDisabled: true },
      slots: { default: () => h(CascaderView, { options, disabled: false }) },
    })
    expect(enabled.find('.am-cascader-view').classes()).not.toContain('am-cascader-view-disabled')
  })

  it('view: loading shows a spinner instead of the options and the empty text', async () => {
    const wrapper = mount(CascaderView, { props: { options: [], loading: true } })
    expect(wrapper.find('.am-cascader-view-loading .am-spin-icon').exists()).toBe(true)
    expect(wrapper.find('.am-cascader-view-empty').exists()).toBe(false)
    expect(wrapper.attributes('aria-busy')).toBe('true')
    await wrapper.setProps({ options, loading: false })
    expect(wrapper.find('.am-cascader-view-loading').exists()).toBe(false)
    expect(optionsOf(wrapper.element)).toEqual(['浙江', '江苏', '海南'])
    await wrapper.setProps({ loading: true })
    expect(optionsOf(wrapper.element)).toEqual([])
  })

  it('view: listItem semantic key (option stays as an alias) and search key', () => {
    const wrapper = mount(CascaderView, {
      props: {
        options,
        showSearch: true,
        classes: { listItem: 'item-cls', option: 'old-cls', search: 'search-cls' },
        styles: { listItem: { color: 'red' } },
      },
    })
    const option = wrapper.find('.am-cascader-view-option')
    expect(option.classes()).toEqual(expect.arrayContaining(['item-cls', 'old-cls']))
    expect(option.attributes('style')).toContain('color: red')
    expect(wrapper.find('.am-cascader-view-search').classes()).toContain('search-cls')
  })

  it('view: showSearch lists the matching leaf paths and selects one', async () => {
    const wrapper = mount(CascaderView, { props: { options, showSearch: true } })
    expect(wrapper.find('.am-cascader-view-search-input').attributes('placeholder')).toBe('搜索')
    await typeSearch('杭', wrapper.element)
    expect(wrapper.emitted('search')![0]).toEqual(['杭'])
    expect(wrapper.find('.am-cascader-view-tabs').exists()).toBe(false)
    expect(optionsOf(wrapper.element)).toEqual(['浙江 / 杭州 / 西湖', '浙江 / 杭州 / 余杭'])
    expect(wrapper.findAll('.am-cascader-view-keyword').map(item => item.text())).toEqual(['杭', '杭', '杭'])
    await clickOption('浙江 / 杭州 / 余杭', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['zj', 'hz', 'yh'])
    expect(wrapper.emitted('finish')![0][0]).toEqual(['zj', 'hz', 'yh'])
    expect((wrapper.emitted('select')![0][0] as any).value).toBe('yh')
    // back to the tabs with an empty search
    expect(wrapper.emitted('search')!.slice(-1)[0]).toEqual([''])
    expect(tabsOf(wrapper.element)).toEqual(['浙江', '杭州', '余杭'])
    expect(wrapper.find('.am-cascader-view-option-selected').text()).toBe('余杭')

    // a path with a disabled option cannot be selected, no match shows the empty text
    await typeSearch('宁', wrapper.element)
    expect(wrapper.find('.am-cascader-view-option').classes()).toContain('am-cascader-view-option-disabled')
    await clickOption('浙江 / 宁波', wrapper.element)
    expect(wrapper.emitted('change')).toHaveLength(1)
    await typeSearch('nothing', wrapper.element)
    expect(wrapper.find('.am-cascader-view-empty').text()).toBe('暂无数据')
    wrapper.vm.clearSearch()
    await nextTick()
    expect(wrapper.find('.am-cascader-view-tabs').exists()).toBe(true)
  })

  it('view: showSearch config (filter, sort, limit, render, onSearch, searchValue) and changeOnSelect', async () => {
    const onSearch = vi.fn()
    const wrapper = mount(CascaderView, {
      props: {
        options,
        changeOnSelect: true,
        showSearch: {
          placeholder: 'Find',
          filter: (input: string, path: any[], names: any) => path[path.length - 1][names.value].startsWith(input),
          sort: (a: any[], b: any[]) => b.length - a.length,
          limit: 2,
          render: (input: string, path: any[], prefixCls: string, names: any) => h('em', { class: 'by-render', 'data-prefix': prefixCls }, `${input}:${path.map(option => option[names.value]).join('>')}`),
          onSearch,
        },
      },
    })
    expect(wrapper.find('.am-cascader-view-search-input').attributes('placeholder')).toBe('Find')
    await typeSearch('h', wrapper.element)
    expect(onSearch).toHaveBeenCalledWith('h')
    // hz (2 levels) sorts before hn (1 level); every level is selectable with changeOnSelect
    expect(wrapper.findAll('.by-render').map(item => item.text())).toEqual(['h:zj>hz', 'h:hn'])
    // same arguments as PC: (inputValue, path, prefixCls, fieldNames)
    expect(wrapper.find('.by-render').attributes('data-prefix')).toBe('am-cascader-view')
    await clickOption('h:zj>hz', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['zj', 'hz'])
    expect(wrapper.emitted('finish')).toBeUndefined()
    expect(tabsOf(wrapper.element)).toEqual(['浙江', '杭州', '请选择'])

    const limited = mount(CascaderView, { props: { options, showSearch: { limit: 1, searchValue: '江' } } })
    expect(optionsOf(limited.element)).toEqual(['浙江 / 杭州 / 西湖'])
    await limited.setProps({ showSearch: { limit: false, searchValue: '江' } })
    expect(optionsOf(limited.element)).toEqual(['浙江 / 杭州 / 西湖', '浙江 / 杭州 / 余杭', '浙江 / 宁波', '江苏 / 南京'])
    // PC (@v-c/cascader): only a positive limit truncates, 0 / negative mean no limit
    for (const limit of [0, -1]) {
      await limited.setProps({ showSearch: { limit, searchValue: '江' } })
      expect(optionsOf(limited.element)).toEqual(['浙江 / 杭州 / 西湖', '浙江 / 杭州 / 余杭', '浙江 / 宁波', '江苏 / 南京'])
      await limited.setProps({ showSearch: { limit, searchValue: '江', sort: (x: any[], y: any[]) => x.length - y.length } })
      expect(optionsOf(limited.element)).toHaveLength(4)
    }
  })

  it('forwards prefix / suffix (slot wins), the allowClear object and loading to the trigger', async () => {
    const wrapper = mount(Cascader, {
      props: { options, prefix: 'P', suffix: ({ open }: any) => (open ? 'opened' : 'closed') },
    })
    expect(wrapper.find('.am-picker-trigger-prefix').text()).toBe('P')
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('closed')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('opened')

    const bySlot = mount(Cascader, {
      props: { options, prefix: 'P', suffix: 'S', suffixIcon: 'old' },
      slots: { prefix: () => 'slot-prefix', suffix: ({ loading }: any) => `slot-suffix-${loading}` },
    })
    expect(bySlot.find('.am-picker-trigger-prefix').text()).toBe('slot-prefix')
    expect(bySlot.find('.am-picker-trigger-suffix').text()).toBe('slot-suffix-false')

    // defaults: no prefix, the arrow is kept; `suffix: null` hides it; the deprecated suffixIcon still works
    const plain = mount(Cascader, { props: { options } })
    expect(plain.find('.am-picker-trigger-prefix').exists()).toBe(false)
    expect(plain.find('.am-picker-trigger-suffix svg').exists()).toBe(true)
    expect(mount(Cascader, { props: { options, suffix: null } }).find('.am-picker-trigger-suffix').exists()).toBe(false)
    expect(mount(Cascader, { props: { options, suffixIcon: 'old' } }).find('.am-picker-trigger-suffix').text()).toBe('old')

    const clear = mount(Cascader, {
      props: { options, defaultValue: ['hn'], allowClear: { clearIcon: h('i', { class: 'my-clear' }), label: 'Reset' } },
    })
    expect(clear.find('.am-picker-trigger-clear .my-clear').exists()).toBe(true)
    expect(clear.find('.am-picker-trigger-clear').attributes('aria-label')).toBe('Reset')

    const loading = mount(Cascader, { props: { options, loading: true, changeOnSelect: true, defaultValue: ['hn'] } })
    expect(loading.find('.am-picker-trigger').classes()).toContain('am-picker-trigger-loading')
    expect(loading.find('.am-picker-trigger-suffix .am-spin-icon').exists()).toBe(true)
    await loading.find('.am-picker-trigger').trigger('click')
    expect(document.querySelector('.am-cascader-view-loading')).not.toBeNull()
    expect(document.querySelector<HTMLButtonElement>('.am-picker-popup-confirm')!.disabled).toBe(true)
  })

  it('exposes focus / blur / nativeElement / toggle', async () => {
    const wrapper = mount(Cascader, { props: { options }, attachTo: document.body })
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

    const custom = mount(Cascader, { props: { options }, slots: { default: () => h('button') } })
    expect((custom.vm as any).nativeElement).toBeNull()
    expect(() => (custom.vm as any).focus()).not.toThrow()
  })

  it('semantic classes / styles: trigger parts and the nested popup object', async () => {
    const wrapper = mount(Cascader, {
      props: {
        options,
        open: true,
        title: 'T',
        prefix: 'P',
        showSearch: true,
        classes: {
          root: 'root-cls',
          prefix: 'prefix-cls',
          placeholder: 'placeholder-cls',
          popup: { root: 'popup-cls', header: 'header-cls', search: 'search-cls', tabs: 'tabs-cls', tab: 'tab-cls', list: 'list-cls', listItem: 'item-cls' },
        },
        styles: { popup: { root: { color: 'red' }, listItem: { color: 'blue' } } },
      },
    })
    await nextTick()
    expect(wrapper.find('.am-picker-trigger').classes()).toContain('root-cls')
    expect(wrapper.find('.am-picker-trigger-prefix').classes()).toContain('prefix-cls')
    expect(wrapper.find('.am-picker-trigger-content').classes()).toContain('placeholder-cls')
    const popup = document.querySelector<HTMLElement>('.am-picker-popup')!
    expect(popup.classList.contains('popup-cls')).toBe(true)
    expect(popup.style.color).toBe('red')
    expect(document.querySelector('.am-picker-popup-header')!.classList.contains('header-cls')).toBe(true)
    // the popup root class does not leak onto the view
    expect(document.querySelector('.am-cascader-view')!.classList.contains('popup-cls')).toBe(false)
    expect(document.querySelector('.am-cascader-view-search')!.classList.contains('search-cls')).toBe(true)
    expect(document.querySelector('.am-cascader-view-tabs')!.classList.contains('tabs-cls')).toBe(true)
    expect(document.querySelector('.am-cascader-view-tab')!.classList.contains('tab-cls')).toBe(true)
    expect(document.querySelector('.am-cascader-view-list')!.classList.contains('list-cls')).toBe(true)
    const item = document.querySelector<HTMLElement>('.am-cascader-view-option')!
    expect(item.classList.contains('item-cls')).toBe(true)
    expect(item.style.color).toBe('blue')
  })

  it('semantic popup: the string / plain style form still targets the popup body', async () => {
    mount(Cascader, { props: { options, open: true, classes: { popup: 'popup-str' }, styles: { popup: { color: 'green' } } } })
    await nextTick()
    const popup = document.querySelector<HTMLElement>('.am-picker-popup')!
    expect(popup.classList.contains('popup-str')).toBe(true)
    expect(popup.style.color).toBe('green')
  })

  it('popup: optionRender slot, search commits a leaf and the search is reset on close', async () => {
    const wrapper = mount(Cascader, {
      props: { options, showSearch: true },
      slots: { optionRender: ({ option }: any) => h('b', { class: 'pc-slot' }, option.label) },
    })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(document.querySelectorAll('.pc-slot')).toHaveLength(3)
    await typeSearch('南京')
    expect(wrapper.emitted('search')![0]).toEqual(['南京'])
    await clickOption('江苏 / 南京')
    expect(wrapper.emitted('change')![0][0]).toEqual(['js', 'nj'])
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['js', 'nj'])
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.find('.am-picker-trigger').text()).toBe('江苏 / 南京')

    await wrapper.find('.am-picker-trigger').trigger('click')
    await typeSearch('杭')
    document.querySelector<HTMLElement>('.am-picker-popup-cancel')!.click()
    await nextTick()
    await nextTick()
    expect(document.querySelector<HTMLInputElement>('.am-cascader-view-search-input')!.value).toBe('')
    expect(wrapper.emitted('search')!.slice(-1)[0]).toEqual([''])
  })

  it('view: controlled searchValue keeps the input in sync, virtual: false renders the same rows', async () => {
    const onSearch = vi.fn()
    const wrapper = mount(CascaderView, { props: { options, virtual: false, showSearch: { searchValue: '杭', onSearch } } })
    expect(optionsOf(wrapper.element)).toEqual(['浙江 / 杭州 / 西湖', '浙江 / 杭州 / 余杭'])
    // the parent does not accept the text: the list and the input keep the prop
    await typeSearch('南京', wrapper.element)
    expect(onSearch).toHaveBeenCalledWith('南京')
    expect(wrapper.find<HTMLInputElement>('.am-cascader-view-search-input').element.value).toBe('杭')
    expect(optionsOf(wrapper.element)).toEqual(['浙江 / 杭州 / 西湖', '浙江 / 杭州 / 余杭'])
    await wrapper.setProps({ showSearch: { searchValue: '南京', onSearch } })
    expect(optionsOf(wrapper.element)).toEqual(['江苏 / 南京'])
  })

  it('view: search skips options that are not loaded yet, a parent row is not a finished path', async () => {
    const lazyOptions = [
      { label: 'Loaded', value: 'a', children: [{ label: 'Leaf one', value: 'a1' }] },
      { label: 'Lazy one', value: 'b', isLeaf: false },
    ]
    const loadData = vi.fn()
    const wrapper = mount(CascaderView, { props: { options: lazyOptions, loadData, showSearch: true } })
    await typeSearch('one', wrapper.element)
    expect(optionsOf(wrapper.element)).toEqual(['Loaded / Leaf one'])

    await wrapper.setProps({ changeOnSelect: true })
    expect(optionsOf(wrapper.element)).toEqual(['Loaded / Leaf one', 'Lazy one'])
    await clickOption('Lazy one', wrapper.element)
    expect(wrapper.emitted('change')![0][0]).toEqual(['b'])
    expect(wrapper.emitted('finish')).toBeUndefined()
    expect(loadData).not.toHaveBeenCalled()
  })

  it('view: focusSearch / autoFocus focus the search input, a disabled view disables it', async () => {
    const wrapper = mount(CascaderView, { props: { options, showSearch: { autoFocus: true } }, attachTo: document.body })
    const input = wrapper.find<HTMLInputElement>('.am-cascader-view-search-input').element
    expect(document.activeElement).toBe(input)
    input.blur()
    wrapper.vm.focusSearch()
    expect(document.activeElement).toBe(input)
    await wrapper.setProps({ disabled: true })
    expect(input.disabled).toBe(true)
  })

  it('popup: a disabled Cascader forced open ignores taps, autoFocus focuses the search on open', async () => {
    const disabled = mount(Cascader, { props: { options, open: true, disabled: true } })
    await nextTick()
    expect(document.querySelector('.am-cascader-view')!.classList.contains('am-cascader-view-disabled')).toBe(true)
    await clickOption('海南')
    expect(disabled.emitted('select')).toBeUndefined()
    expect(disabled.emitted('change')).toBeUndefined()
    disabled.unmount()
    document.body.innerHTML = ''

    const wrapper = mount(Cascader, { props: { options, showSearch: { autoFocus: true } }, attachTo: document.body })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await nextTick()
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(document.querySelector('.am-cascader-view-search-input'))
  })

  it('popup: searching with changeOnSelect waits for the confirm button', async () => {
    const wrapper = mount(Cascader, { props: { options, showSearch: true, changeOnSelect: true } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await typeSearch('杭州')
    await clickOption('浙江 / 杭州')
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(tabsOf()).toEqual(['浙江', '杭州', '请选择'])
    document.querySelector<HTMLElement>('.am-picker-popup-confirm')!.click()
    await nextTick()
    expect(wrapper.emitted('change')![0][0]).toEqual(['zj', 'hz'])
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['zj', 'hz'])
  })
})

describe('Cascader in ConfigProvider', () => {
  const big = Array.from({ length: 300 }, (_, i) => ({ label: `City ${i}`, value: `c${i}` }))

  it('virtual: own prop > ConfigProvider > on', async () => {
    const off = mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(CascaderView, { options: big }) },
    })
    await nextTick()
    expect(optionsOf(off.element)).toHaveLength(300)
    const on = mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(CascaderView, { options: big, virtual: true }) },
    })
    await nextTick()
    expect(optionsOf(on.element).length).toBeLessThan(100)

    // the popup hands `virtual` down untouched
    mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(Cascader, { options: big, defaultOpen: true }) },
    })
    await nextTick()
    expect(optionsOf()).toHaveLength(300)
  })

  it('renderEmpty: notFoundContent slot / prop > ConfigProvider > locale text', async () => {
    const renderEmpty = vi.fn((name?: string) => h('i', { class: 'by-config' }, name))
    const byConfig = mount(ConfigProvider, {
      props: { renderEmpty },
      slots: { default: () => h(CascaderView, { options: [] }) },
    })
    expect(byConfig.find('.am-cascader-view-empty .by-config').text()).toBe('Cascader')
    expect(renderEmpty).toHaveBeenCalledWith('Cascader')
    // search without a match
    const search = mount(ConfigProvider, {
      props: { renderEmpty },
      slots: { default: () => h(CascaderView, { options, showSearch: { searchValue: 'zzz' } }) },
    })
    await nextTick()
    expect(search.find('.am-cascader-view-empty .by-config').text()).toBe('Cascader')
    const byProp = mount(ConfigProvider, {
      props: { renderEmpty },
      slots: { default: () => h(CascaderView, { options: [], notFoundContent: 'by-prop' }) },
    })
    expect(byProp.find('.am-cascader-view-empty').text()).toBe('by-prop')
    const bySlot = mount(ConfigProvider, {
      props: { renderEmpty },
      slots: { default: () => h(CascaderView, { options: [] }, { notFoundContent: () => 'by-slot' }) },
    })
    expect(bySlot.find('.am-cascader-view-empty').text()).toBe('by-slot')
  })
})
