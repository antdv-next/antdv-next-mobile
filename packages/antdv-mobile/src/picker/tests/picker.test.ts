import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { computed, h, nextTick } from 'vue'
import Picker from '..'
import ConfigProvider from '../../config-provider'
import { formItemInputContextKey, variantContextKey } from '../../form/context'
import enUS from '../../locale/en_US'
import PickerPopup from '../PickerPopup.vue'
import PickerTrigger from '../PickerTrigger.vue'
import { normalizePopupClasses, normalizePopupStyles } from '../usePickerField'

const columns = [
  [
    { label: '周一', value: 'mon' },
    { label: '周二', value: 'tue' },
    { label: '周三', value: 'wed' },
  ],
  [
    { label: '上午', value: 'am' },
    { label: '下午', value: 'pm' },
  ],
]

const popup = () => document.querySelector<HTMLElement>('.am-picker-popup')
const visible = () => !!popup() && popup()!.style.display !== 'none'
function clickOption(column: number, index: number) {
  const el = document.querySelectorAll('.am-picker-view-column')[column].querySelectorAll<HTMLElement>('.am-picker-view-item')[index]
  el.click()
  return nextTick()
}
function clickButton(type: 'confirm' | 'cancel') {
  document.querySelector<HTMLElement>(`.am-picker-popup-${type}`)!.click()
  return nextTick()
}

describe('Picker', () => {
  it('renders an input-like trigger with placeholder and opens a teleported popup', async () => {
    const wrapper = mount(Picker, { props: { columns, title: '标题' } })
    expect(wrapper.find('.am-picker-trigger').classes()).toEqual(expect.arrayContaining(['am-picker', 'am-picker-trigger', 'am-picker-trigger-outlined']))
    expect(wrapper.find('.am-picker-trigger-placeholder').text()).toBe('请选择')
    expect(popup()).toBeNull()
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.emitted('update:open')![0]).toEqual([true])
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(visible()).toBe(true)
    expect(popup()!.parentElement!.parentElement).toBe(document.body)
    expect(document.querySelector('.am-picker-popup-title')!.textContent).toBe('标题')
    expect(document.querySelector('.am-picker-popup-cancel')!.textContent!.trim()).toBe('取消')
    expect(document.querySelector('.am-picker-popup-confirm')!.textContent!.trim()).toBe('确定')
    expect(wrapper.find('.am-picker-trigger').classes()).toContain('am-picker-trigger-open')
  })

  it('commits the value on confirm (uncontrolled)', async () => {
    const wrapper = mount(Picker, { props: { columns } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(0, 1)
    expect(wrapper.emitted('select')![0][0]).toEqual(['tue', 'am'])
    expect(wrapper.emitted('change')).toBeUndefined()
    await clickButton('confirm')
    expect(wrapper.emitted('update:value')![0]).toEqual([['tue', 'am']])
    const [value, info] = wrapper.emitted('change')![0] as any
    expect(value).toEqual(['tue', 'am'])
    expect(info.items.map((item: any) => item.label)).toEqual(['周二', '上午'])
    expect(wrapper.emitted('confirm')![0][0]).toEqual(['tue', 'am'])
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周二 / 上午')
  })

  it('confirming without moving commits the first options', async () => {
    const wrapper = mount(Picker, { props: { columns } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickButton('confirm')
    expect(wrapper.emitted('change')![0][0]).toEqual(['mon', 'am'])
  })

  it('discards the pending value on cancel and on mask click', async () => {
    const wrapper = mount(Picker, { props: { columns, defaultValue: ['mon', 'am'] } })
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickOption(0, 2)
    await clickButton('cancel')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周一 / 上午')

    // reopening starts from the committed value again
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect([...document.querySelectorAll('.am-picker-view-item-selected')].map(el => el.textContent!.trim())).toEqual(['周一', '上午'])
    document.querySelector<HTMLElement>('.am-popup-mask')!.click()
    await nextTick()
    expect(wrapper.emitted('cancel')).toHaveLength(2)
    expect(wrapper.emitted('update:open')!.slice(-1)[0]).toEqual([false])
  })

  it('works controlled: value and open follow the props', async () => {
    const wrapper = mount(Picker, { props: { columns, value: ['wed', 'pm'], open: false } })
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周三 / 下午')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.emitted('update:open')![0]).toEqual([true])
    expect(popup()).toBeNull()
    await wrapper.setProps({ open: true })
    expect(visible()).toBe(true)
    await clickOption(0, 0)
    await clickButton('confirm')
    expect(wrapper.emitted('update:value')![0]).toEqual([['mon', 'pm']])
    // controlled: still the old label until the prop changes
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周三 / 下午')
    await wrapper.setProps({ value: ['mon', 'pm'], open: false })
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周一 / 下午')
    expect(wrapper.find('.am-picker-trigger').classes()).not.toContain('am-picker-trigger-open')
  })

  it('supports defaultOpen and trigger=false', async () => {
    const wrapper = mount(Picker, { props: { columns, defaultOpen: true, trigger: false } })
    await nextTick()
    expect(wrapper.find('.am-picker-trigger').exists()).toBe(false)
    expect(visible()).toBe(true)
  })

  it('formats the label and clears', async () => {
    const wrapper = mount(Picker, {
      props: { columns, defaultValue: ['tue', 'pm'], allowClear: true, format: (items: any[]) => items.map(item => item.label).join('') },
    })
    expect(wrapper.find('.am-picker-trigger-content').text()).toBe('周二下午')
    await wrapper.find('.am-picker-trigger-clear').trigger('click')
    expect(wrapper.emitted('update:value')![0]).toEqual([[]])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    // clearing does not open the popup
    expect(wrapper.emitted('update:open')).toBeUndefined()
    expect(wrapper.find('.am-picker-trigger-placeholder').exists()).toBe(true)
    expect(wrapper.find('.am-picker-trigger-clear').exists()).toBe(false)
  })

  it('does not open when disabled', async () => {
    const wrapper = mount(Picker, { props: { columns, disabled: true } })
    expect(wrapper.find('.am-picker-trigger').classes()).toContain('am-picker-trigger-disabled')
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.emitted('update:open')).toBeUndefined()
  })

  it('default slot replaces the trigger', async () => {
    const wrapper = mount(Picker, {
      props: { columns, defaultValue: ['mon', 'pm'] },
      slots: {
        default: ({ label, open, toggle }: any) => h('button', { class: 'custom', onClick: () => toggle() }, `${label}-${open}`),
      },
    })
    expect(wrapper.find('.am-picker-trigger').exists()).toBe(false)
    expect(wrapper.find('.custom').text()).toBe('周一 / 下午-false')
    await wrapper.find('.custom').trigger('click')
    expect(wrapper.find('.custom').text()).toBe('周一 / 下午-true')
    expect(visible()).toBe(true)
  })

  it('supports variant / size / status, attrs and semantic classes', () => {
    const wrapper = mount(Picker, {
      props: { columns, variant: 'filled', size: 'large', status: 'error', rootClass: 'root-cls', classes: { content: 'content-cls' }, id: 'field' },
      attrs: { class: 'custom', 'data-id': 'x' },
    })
    expect(wrapper.find('.am-picker-trigger').classes()).toEqual(expect.arrayContaining([
      'am-picker-trigger-filled',
      'am-picker-trigger-lg',
      'am-picker-trigger-status-error',
      'root-cls',
      'custom',
    ]))
    expect(wrapper.find('.am-picker-trigger').attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-picker-trigger').attributes('id')).toBe('field')
    expect(wrapper.find('.am-picker-trigger-content').classes()).toContain('content-cls')
  })

  it('follows ConfigProvider locale / size / disabled', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS, componentSize: 'small', componentDisabled: true },
      slots: { default: () => h(Picker, { columns }) },
    })
    const trigger = wrapper.find('.am-picker-trigger')
    expect(trigger.classes()).toEqual(expect.arrayContaining(['am-picker-trigger-sm', 'am-picker-trigger-disabled']))
    expect(trigger.text()).toBe('Please select')
  })

  it('talks to the form item: borderless variant, id, status, change and blur', async () => {
    const onFieldChange = vi.fn()
    const onFieldBlur = vi.fn()
    const wrapper = mount(Picker, {
      props: { columns },
      global: {
        provide: {
          [formItemInputContextKey as symbol]: {
            status: computed(() => 'warning'),
            id: computed(() => 'form_field'),
            onFieldChange,
            onFieldBlur,
            isFormItemInput: true,
          },
          [variantContextKey as symbol]: computed(() => 'borderless'),
        },
      },
    })
    expect(wrapper.find('.am-picker-trigger').classes()).toEqual(expect.arrayContaining(['am-picker-trigger-borderless', 'am-picker-trigger-status-warning']))
    expect(wrapper.find('.am-picker-trigger').attributes('id')).toBe('form_field')
    await wrapper.find('.am-picker-trigger').trigger('click')
    await clickButton('confirm')
    expect(onFieldChange).toHaveBeenCalledTimes(1)
    await nextTick()
    expect(onFieldBlur).toHaveBeenCalledTimes(1)
  })
})

describe('Picker field base layer', () => {
  it('renders prefix (slot over prop) with its semantic part', () => {
    const wrapper = mount(Picker, {
      props: { columns, prefix: 'P', classes: { prefix: 'my-prefix' }, styles: { prefix: { color: 'red' } } },
    })
    const prefix = wrapper.find('.am-picker-trigger-prefix')
    expect(prefix.text()).toBe('P')
    expect(prefix.classes()).toContain('my-prefix')
    expect(prefix.attributes('style')).toContain('color: red')
    expect(prefix.element.nextElementSibling!.classList.contains('am-picker-trigger-content')).toBe(true)

    const slotted = mount(Picker, { props: { columns, prefix: 'P' }, slots: { prefix: () => 'S' } })
    expect(slotted.find('.am-picker-trigger-prefix').text()).toBe('S')
    expect(mount(Picker, { props: { columns } }).find('.am-picker-trigger-prefix').exists()).toBe(false)
  })

  it('suffix: slot > prop > suffixIcon slot > suffixIcon prop, null / false hides', async () => {
    const suffix = vi.fn(({ open }: { open: boolean }) => (open ? 'opened' : 'closed'))
    const wrapper = mount(Picker, { props: { columns, suffix, suffixIcon: 'old' } })
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('closed')
    expect(suffix).toHaveBeenLastCalledWith({ open: false, loading: false })
    await wrapper.find('.am-picker-trigger').trigger('click')
    expect(wrapper.find('.am-picker-trigger-suffix').text()).toBe('opened')

    const slotted = mount(Picker, {
      props: { columns, suffix: 'prop', loading: true },
      slots: { suffix: (info: any) => `slot-${info.loading}`, suffixIcon: () => 'icon-slot' },
    })
    expect(slotted.find('.am-picker-trigger-suffix').text()).toBe('slot-true')

    expect(mount(Picker, { props: { columns, suffix: 'prop' }, slots: { suffixIcon: () => 'icon-slot' } }).find('.am-picker-trigger-suffix').text()).toBe('prop')
    expect(mount(Picker, { props: { columns, suffixIcon: 'old' }, slots: { suffixIcon: () => 'icon-slot' } }).find('.am-picker-trigger-suffix').text()).toBe('icon-slot')
    expect(mount(Picker, { props: { columns, suffixIcon: 'old' } }).find('.am-picker-trigger-suffix').text()).toBe('old')
    expect(mount(Picker, { props: { columns, suffix: null } }).find('.am-picker-trigger-suffix').exists()).toBe(false)
    expect(mount(Picker, { props: { columns, suffix: false } }).find('.am-picker-trigger-suffix').exists()).toBe(false)
    expect(mount(Picker, { props: { columns, suffix: null, suffixIcon: 'old' } }).find('.am-picker-trigger-suffix').exists()).toBe(false)
    expect(mount(Picker, { props: { columns, suffixIcon: null } }).find('.am-picker-trigger-suffix').exists()).toBe(false)
    expect(mount(Picker, { props: { columns } }).find('.am-picker-trigger-suffix .anticon-down').exists()).toBe(true)
  })

  it('shows a spinner as the default suffix while loading', () => {
    const wrapper = mount(Picker, { props: { columns, loading: true } })
    expect(wrapper.find('.am-picker-trigger').classes()).toContain('am-picker-trigger-loading')
    expect(wrapper.find('.am-picker-trigger').attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.am-picker-trigger-suffix .am-spinner').exists()).toBe(true)
    const custom = mount(Picker, { props: { columns, loading: true, suffix: 'x' } })
    expect(custom.find('.am-spinner').exists()).toBe(false)
  })

  it('allowClear accepts { clearIcon, disabled, label }', async () => {
    const wrapper = mount(Picker, {
      props: { columns, defaultValue: ['mon', 'am'], allowClear: { clearIcon: h('i', { class: 'my-clear' }), label: 'reset' }, classes: { clear: 'clear-part', suffix: 'suffix-part' } },
    })
    const clear = wrapper.find('.am-picker-trigger-clear')
    expect(clear.find('.my-clear').exists()).toBe(true)
    expect(clear.find('.anticon').exists()).toBe(false)
    expect(clear.attributes('aria-label')).toBe('reset')
    expect(clear.classes()).toEqual(expect.arrayContaining(['clear-part', 'suffix-part']))
    await clear.trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('update:value')![0]).toEqual([[]])

    const plain = mount(Picker, { props: { columns, defaultValue: ['mon', 'am'], allowClear: {} } })
    expect(plain.find('.am-picker-trigger-clear .anticon-close-circle').exists()).toBe(true)
    const off = mount(Picker, { props: { columns, defaultValue: ['mon', 'am'], allowClear: { disabled: true } } })
    expect(off.find('.am-picker-trigger-clear').exists()).toBe(false)
  })

  it('applies the placeholder semantic part only while empty', async () => {
    const wrapper = mount(Picker, {
      props: { columns, classes: { content: 'c', placeholder: 'ph' }, styles: { placeholder: { opacity: '0.5' } } },
    })
    const content = wrapper.find('.am-picker-trigger-content')
    expect(content.classes()).toEqual(expect.arrayContaining(['c', 'ph', 'am-picker-trigger-placeholder']))
    expect(content.attributes('style')).toContain('opacity: 0.5')
    await wrapper.setProps({ value: ['mon', 'am'] })
    expect(content.classes()).toContain('c')
    expect(content.classes()).not.toContain('ph')
    expect(content.attributes('style') ?? '').not.toContain('opacity')
  })

  it('exposes focus / blur / nativeElement / toggle', async () => {
    const wrapper = mount(Picker, { props: { columns }, attachTo: document.body })
    const vm = wrapper.vm as any
    const el = wrapper.find('.am-picker-trigger').element
    expect(vm.nativeElement).toBe(el)
    vm.focus()
    expect(document.activeElement).toBe(el)
    vm.blur()
    expect(document.activeElement).not.toBe(el)
    vm.toggle(true)
    await nextTick()
    expect(visible()).toBe(true)

    const custom = mount(Picker, { props: { columns, trigger: false } })
    expect((custom.vm as any).nativeElement).toBeNull()
    expect(() => (custom.vm as any).focus()).not.toThrow()
  })

  it('PickerTrigger exposes the handle on its own', () => {
    const wrapper = mount(PickerTrigger, { props: { label: 'x' }, attachTo: document.body })
    const vm = wrapper.vm as any
    expect(vm.nativeElement).toBe(wrapper.element)
    vm.focus({ preventScroll: true })
    expect(document.activeElement).toBe(wrapper.element)
  })

  it('classes.popup / styles.popup accept the string / css form and the semantic object', async () => {
    mount(Picker, { props: { columns, open: true, classes: { popup: 'my-popup' }, styles: { popup: { color: 'red' } } } })
    await nextTick()
    expect(popup()!.classList.contains('my-popup')).toBe(true)
    expect(popup()!.style.color).toBe('red')
    document.body.innerHTML = ''

    mount(Picker, {
      props: {
        columns,
        open: true,
        title: 'T',
        classes: { popup: { root: 'p-root', header: 'p-header', title: 'p-title' } },
        styles: { popup: { root: { color: 'blue' }, header: { opacity: '0.9' } } },
      },
    })
    await nextTick()
    expect(popup()!.classList.contains('p-root')).toBe(true)
    expect(popup()!.style.color).toBe('blue')
    const header = document.querySelector<HTMLElement>('.am-picker-popup-header')!
    expect(header.classList.contains('p-header')).toBe(true)
    expect(header.style.opacity).toBe('0.9')
    expect(document.querySelector('.am-picker-popup-title')!.classList.contains('p-title')).toBe(true)
  })

  it('PickerPopup renders an extra footer (slot over prop)', async () => {
    mount(PickerPopup, { props: { open: true, footer: 'prop', popupClass: { footer: 'f' } }, slots: { default: () => 'body' } })
    await nextTick()
    const footer = document.querySelector('.am-picker-popup-footer')!
    expect(footer.textContent).toBe('prop')
    expect(footer.classList.contains('f')).toBe(true)
    expect(footer.parentElement).toBe(popup())
    document.body.innerHTML = ''

    mount(PickerPopup, { props: { open: true, footer: 'prop' }, slots: { footer: () => 'slot' } })
    await nextTick()
    expect(document.querySelector('.am-picker-popup-footer')!.textContent).toBe('slot')
    document.body.innerHTML = ''

    mount(PickerPopup, { props: { open: true } })
    await nextTick()
    expect(document.querySelector('.am-picker-popup-footer')).toBeNull()
  })

  it('normalizePopupClasses / normalizePopupStyles', () => {
    expect(normalizePopupClasses()).toEqual({})
    expect(normalizePopupClasses('a')).toEqual({ root: 'a' })
    expect(normalizePopupClasses({ header: 'h' })).toEqual({ header: 'h' })
    expect(normalizePopupStyles()).toEqual({})
    expect(normalizePopupStyles({ color: 'red' })).toEqual({ root: { color: 'red' } })
    expect(normalizePopupStyles({ header: { color: 'red' } })).toEqual({ header: { color: 'red' } })
  })
})

describe('Picker in ConfigProvider', () => {
  const big = [Array.from({ length: 500 }, (_, i) => ({ label: `Item ${i}`, value: i }))]
  const items = () => document.querySelectorAll('.am-picker-view-item')

  it('virtual: own prop > ConfigProvider > on', async () => {
    mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(Picker, { columns: big, defaultOpen: true }) },
    })
    await nextTick()
    expect(items()).toHaveLength(500)

    document.body.innerHTML = ''
    mount(ConfigProvider, {
      props: { virtual: false },
      slots: { default: () => h(Picker, { columns: big, defaultOpen: true, virtual: true }) },
    })
    await nextTick()
    expect(items().length).toBeGreaterThan(0)
    expect(items().length).toBeLessThan(30)
  })
})
