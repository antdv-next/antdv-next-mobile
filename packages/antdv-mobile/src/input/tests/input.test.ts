import type { InputEmits, InputOTPEmits, InputPasswordEmits, InputSearchEmits, TextAreaEmits } from '..'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'
import { computed, h, nextTick } from 'vue'
import Input, { InputOTP, InputPassword, InputSearch, TextArea } from '..'
import ConfigProvider from '../../config-provider'
import { formItemInputContextKey, variantContextKey } from '../../form/context'
import enUS from '../../locale/en_US'

function formItemProvide(overrides: Record<string, any> = {}) {
  const onFieldChange = vi.fn()
  const onFieldBlur = vi.fn()
  return {
    onFieldChange,
    onFieldBlur,
    provide: {
      [formItemInputContextKey as symbol]: {
        status: computed(() => 'error'),
        id: computed(() => 'field_id'),
        onFieldChange,
        onFieldBlur,
        isFormItemInput: true,
        ...overrides,
      },
    },
  }
}

describe('Input', () => {
  it('renders a native input with base classes and statics', () => {
    const wrapper = mount(Input, { props: { placeholder: 'Type' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-input', 'am-input-outlined']))
    const input = wrapper.find('input')
    expect(input.classes()).toContain('am-input-input')
    expect(input.attributes('type')).toBe('text')
    expect(input.attributes('placeholder')).toBe('Type')
    expect(Input.TextArea).toBe(TextArea)
    expect(Input.Search).toBe(InputSearch)
    expect(Input.Password).toBe(InputPassword)
    expect(Input.OTP).toBe(InputOTP)
    expect(Input.name).toBe('AmInput')
  })

  it('works uncontrolled with defaultValue and emits update:value / change / input', async () => {
    const onChange = vi.fn()
    const wrapper = mount(Input, { props: { defaultValue: 'a', onChange } })
    const input = wrapper.find('input')
    expect(input.element.value).toBe('a')
    await input.setValue('ab')
    expect(wrapper.emitted('update:value')![0]).toEqual(['ab'])
    expect(wrapper.emitted('input')).toHaveLength(1)
    expect(onChange.mock.calls[0][0].target.value).toBe('ab')
    expect(input.element.value).toBe('ab')
  })

  it('stays in sync with a controlled value that is not updated', async () => {
    const wrapper = mount(Input, { props: { value: 'fixed' } })
    const input = wrapper.find('input')
    await input.setValue('changed')
    await nextTick()
    expect(wrapper.emitted('update:value')![0]).toEqual(['changed'])
    expect(input.element.value).toBe('fixed')
    await wrapper.setProps({ value: 'next' })
    expect(input.element.value).toBe('next')
    await wrapper.setProps({ value: null })
    expect(input.element.value).toBe('')
  })

  it('does not commit while an IME is composing', async () => {
    const wrapper = mount(Input)
    const input = wrapper.find('input')
    await input.trigger('compositionstart')
    input.element.value = 'ni'
    await input.trigger('input')
    expect(wrapper.emitted('update:value')).toBeUndefined()
    input.element.value = '你'
    await input.trigger('compositionend')
    expect(wrapper.emitted('update:value')).toEqual([['你']])
    // trailing input event of some browsers is not reported twice
    await input.trigger('input')
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('shows the clear icon only while focused and non-empty, and clears', async () => {
    const wrapper = mount(Input, { props: { defaultValue: 'abc', allowClear: true }, attachTo: document.body })
    expect(wrapper.find('.am-input-clear').exists()).toBe(false)
    await wrapper.find('input').trigger('focus')
    const clear = wrapper.find('.am-input-clear')
    expect(clear.exists()).toBe(true)
    expect(clear.attributes('aria-label')).toBe('清除')
    await clear.trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('update:value')![0]).toEqual([''])
    expect((wrapper.emitted('change')![0][0] as Event & { target: HTMLInputElement }).target.value).toBe('')
    expect(wrapper.find('input').element.value).toBe('')
    expect(wrapper.find('.am-input-clear').exists()).toBe(false)
  })

  it('clearTrigger="always", custom clear icon by prop and slot', () => {
    const byProp = mount(Input, {
      props: { value: 'a', clearTrigger: 'always', allowClear: { clearIcon: () => h('i', { class: 'prop-clear' }) } },
    })
    expect(byProp.find('.prop-clear').exists()).toBe(true)
    const bySlot = mount(Input, {
      props: { value: 'a', clearTrigger: 'always', allowClear: { clearIcon: () => h('i', { class: 'prop-clear' }) } },
      slots: { clearIcon: () => h('i', { class: 'slot-clear' }) },
    })
    expect(bySlot.find('.slot-clear').exists()).toBe(true)
    expect(bySlot.find('.prop-clear').exists()).toBe(false)
    const disabled = mount(Input, { props: { value: 'a', clearTrigger: 'always', allowClear: true, disabled: true } })
    expect(disabled.find('.am-input-clear').exists()).toBe(false)
  })

  it('prefix / suffix: slot wins over prop', () => {
    const wrapper = mount(Input, {
      props: { prefix: 'P', suffix: () => h('i', { class: 'prop-suffix' }) },
      slots: { suffix: () => h('i', { class: 'slot-suffix' }) },
    })
    expect(wrapper.find('.am-input-prefix').text()).toBe('P')
    expect(wrapper.find('.slot-suffix').exists()).toBe(true)
    expect(wrapper.find('.prop-suffix').exists()).toBe(false)
  })

  it('showCount with maxlength and a custom formatter', async () => {
    const wrapper = mount(Input, { props: { defaultValue: 'ab😀', showCount: true, maxlength: 10 } })
    expect(wrapper.find('.am-input-count').text()).toBe('3 / 10')
    expect(wrapper.find('input').attributes('maxlength')).toBe('10')
    await wrapper.setProps({ showCount: { formatter: ({ count, maxLength }: any) => `${count} of ${maxLength}` } })
    expect(wrapper.find('.am-input-count').text()).toBe('3 of 10')
  })

  it('size, variant, status, align, disabled and readonly classes', () => {
    const wrapper = mount(Input, {
      props: { size: 'small', variant: 'filled', status: 'error', align: 'end', disabled: true, readonly: true },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'am-input-sm',
      'am-input-filled',
      'am-input-status-error',
      'am-input-align-end',
      'am-input-disabled',
      'am-input-readonly',
    ]))
    const input = wrapper.find('input')
    expect(input.attributes('disabled')).toBeDefined()
    expect(input.attributes('readonly')).toBeDefined()
    expect(input.attributes('aria-invalid')).toBe('true')
  })

  it('emits pressEnter / focus / blur and toggles the focused class', async () => {
    const wrapper = mount(Input)
    const input = wrapper.find('input')
    await input.trigger('focus')
    expect(wrapper.classes()).toContain('am-input-focused')
    await input.trigger('keydown', { key: 'Enter' })
    await input.trigger('keydown', { key: 'a' })
    expect(wrapper.emitted('pressEnter')).toHaveLength(1)
    expect(wrapper.emitted('keydown')).toHaveLength(2)
    await input.trigger('blur')
    expect(wrapper.classes()).not.toContain('am-input-focused')
    expect(wrapper.emitted('focus')).toHaveLength(1)
    expect(wrapper.emitted('blur')).toHaveLength(1)
  })

  it('exposes focus (with cursor) / blur / select / input / nativeElement', () => {
    const wrapper = mount(Input, { props: { value: 'hello' }, attachTo: document.body })
    const el = wrapper.find('input').element
    wrapper.vm.focus({ cursor: 'start' })
    expect(document.activeElement).toBe(el)
    expect(el.selectionStart).toBe(0)
    expect(el.selectionEnd).toBe(0)
    wrapper.vm.focus({ cursor: 'all' })
    expect(el.selectionEnd).toBe(5)
    wrapper.vm.select()
    wrapper.vm.blur()
    expect(document.activeElement).not.toBe(el)
    expect(wrapper.vm.input).toBe(el)
    expect(wrapper.vm.nativeElement).toBe(wrapper.element)
  })

  it('passes attrs, rootClass, classes and styles', () => {
    const wrapper = mount(Input, {
      props: { rootClass: 'root-cls', classes: { input: 'input-cls' }, styles: { input: { color: 'red' } }, id: 'my-id', name: 'user', inputmode: 'tel' },
      attrs: { 'class': 'custom', 'style': 'margin: 1px', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('style')).toContain('margin: 1px')
    expect(wrapper.attributes('data-id')).toBe('x')
    const input = wrapper.find('input')
    expect(input.classes()).toContain('input-cls')
    expect(input.attributes('style')).toContain('color: red')
    expect(input.attributes('id')).toBe('my-id')
    expect(input.attributes('name')).toBe('user')
    expect(input.attributes('inputmode')).toBe('tel')
  })

  it('follows ConfigProvider size / disabled / locale and the Form variant', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentSize: 'large', componentDisabled: true, locale: enUS },
      slots: { default: () => h(Input, { value: 'a', allowClear: true, clearTrigger: 'always', disabled: false }) },
      global: { provide: { [variantContextKey as symbol]: computed(() => 'borderless') } },
    })
    const root = wrapper.find('.am-input')
    expect(root.classes()).toEqual(expect.arrayContaining(['am-input-lg', 'am-input-borderless']))
    // own prop wins over the provider
    expect(root.classes()).not.toContain('am-input-disabled')
    expect(wrapper.find('.am-input-clear').attributes('aria-label')).toBe(enUS.Input.clear)
  })

  it('a standalone Input follows the ConfigProvider variant: prop > Form > ConfigProvider > outlined', () => {
    const variantOf = (wrapper: ReturnType<typeof mount>) => wrapper.find('.am-input').classes().filter(c => /am-input-(?:outlined|filled|borderless|underlined)$/.test(c))
    const byConfig = mount(ConfigProvider, { props: { variant: 'filled' }, slots: { default: () => h(Input) } })
    expect(variantOf(byConfig)).toEqual(['am-input-filled'])
    const byProp = mount(ConfigProvider, { props: { variant: 'filled' }, slots: { default: () => h(Input, { variant: 'underlined' }) } })
    expect(variantOf(byProp)).toEqual(['am-input-underlined'])
    const byForm = mount(ConfigProvider, {
      props: { variant: 'filled' },
      slots: { default: () => h(Input) },
      global: { provide: { [variantContextKey as symbol]: computed(() => 'borderless') } },
    })
    expect(variantOf(byForm)).toEqual(['am-input-borderless'])
    expect(variantOf(mount(ConfigProvider, { slots: { default: () => h(Input) } }))).toEqual(['am-input-outlined'])
  })

  it('implements the FormItem contract: id, status, onFieldChange, onFieldBlur', async () => {
    const ctx = formItemProvide()
    const wrapper = mount(Input, { global: { provide: ctx.provide } })
    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('field_id')
    expect(wrapper.classes()).toContain('am-input-status-error')
    await input.setValue('a')
    expect(ctx.onFieldChange).toHaveBeenCalledTimes(1)
    await input.trigger('blur')
    expect(ctx.onFieldBlur).toHaveBeenCalledTimes(1)
  })
})

describe('TextArea', () => {
  it('renders a textarea with rows and base classes', () => {
    const wrapper = mount(TextArea, { props: { rows: 4, placeholder: 'Say something' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-textarea', 'am-textarea-outlined']))
    const el = wrapper.find('textarea')
    expect(el.attributes('rows')).toBe('4')
    expect(el.attributes('placeholder')).toBe('Say something')
    expect(TextArea.name).toBe('AmTextarea')
  })

  it('supports v-model:value, showCount and allowClear', async () => {
    const wrapper = mount(TextArea, { props: { defaultValue: 'abc', showCount: true, maxlength: 20, allowClear: true } })
    expect(wrapper.find('.am-textarea-count').text()).toBe('3 / 20')
    const el = wrapper.find('textarea')
    await el.setValue('abcd')
    expect(wrapper.emitted('update:value')![0]).toEqual(['abcd'])
    expect(wrapper.find('.am-textarea-count').text()).toBe('4 / 20')
    await el.trigger('focus')
    await wrapper.find('.am-textarea-clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(el.element.value).toBe('')
  })

  it('autoSize fits the content height between minRows and maxRows', async () => {
    const wrapper = mount(TextArea, { props: { autoSize: { minRows: 2, maxRows: 4 }, value: '' }, attachTo: document.body })
    const el = wrapper.find('textarea').element
    const style = vi.spyOn(window, 'getComputedStyle').mockReturnValue({ lineHeight: '20px', fontSize: '16px', paddingTop: '0px', paddingBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px' } as any)
    let scrollHeight = 20
    Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => scrollHeight })

    await wrapper.setProps({ value: 'a' })
    await flushPromises()
    expect(el.style.height).toBe('40px')

    scrollHeight = 60
    await wrapper.setProps({ value: 'a\nb\nc' })
    await flushPromises()
    expect(el.style.height).toBe('60px')
    expect(wrapper.emitted('resize')!.slice(-1)[0]).toEqual([{ width: 0, height: 60 }])

    scrollHeight = 200
    await wrapper.setProps({ value: 'a\nb\nc\nd\ne\nf' })
    await flushPromises()
    expect(el.style.height).toBe('80px')
    expect(el.style.overflowY).toBe('auto')
    expect(wrapper.classes()).toContain('am-textarea-autosize')
    style.mockRestore()
  })

  it('status / variant / disabled / FormItem contract', async () => {
    const ctx = formItemProvide()
    const wrapper = mount(TextArea, { props: { variant: 'borderless', disabled: true }, global: { provide: ctx.provide } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-textarea-borderless', 'am-textarea-disabled', 'am-textarea-status-error']))
    const el = wrapper.find('textarea')
    expect(el.attributes('id')).toBe('field_id')
    expect(el.attributes('disabled')).toBeDefined()
    await wrapper.setProps({ disabled: false })
    await el.setValue('x')
    await el.trigger('blur')
    expect(ctx.onFieldChange).toHaveBeenCalledTimes(1)
    expect(ctx.onFieldBlur).toHaveBeenCalledTimes(1)
  })
})

describe('InputSearch', () => {
  it('renders a filled round search bar with the locale placeholder', () => {
    const wrapper = mount(InputSearch)
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-input-search', 'am-input-search-round']))
    expect(wrapper.attributes('role')).toBe('search')
    expect(wrapper.find('.am-input').classes()).toContain('am-input-filled')
    const input = wrapper.find('input')
    expect(input.attributes('placeholder')).toBe('搜索')
    expect(input.attributes('type')).toBe('search')
    expect(input.attributes('enterkeyhint')).toBe('search')
    expect(wrapper.find('.am-input-search-icon').exists()).toBe(true)
    expect(wrapper.find('.am-input-search-cancel').exists()).toBe(false)
  })

  it('emits search on enter and on clear with the source', async () => {
    const wrapper = mount(InputSearch, { attachTo: document.body })
    const input = wrapper.find('input')
    await input.setValue('vue')
    expect(wrapper.emitted('update:value')![0]).toEqual(['vue'])
    await input.trigger('keydown', { key: 'Enter' })
    const [value, event, info] = wrapper.emitted('search')![0]
    expect(value).toBe('vue')
    expect(event).toBeInstanceOf(KeyboardEvent)
    expect(info).toEqual({ source: 'input' })
    expect(wrapper.emitted('pressEnter')).toHaveLength(1)

    await wrapper.find('.am-input-clear').trigger('click')
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('search')![1]).toEqual(['', undefined, { source: 'clear' }])
    expect(input.element.value).toBe('')
  })

  it('shows the cancel button while focused and cancels', async () => {
    const wrapper = mount(InputSearch, { props: { showCancel: true }, attachTo: document.body })
    expect(wrapper.find('.am-input-search-cancel').exists()).toBe(false)
    const input = wrapper.find('input')
    await input.trigger('focus')
    const cancel = wrapper.find('.am-input-search-cancel')
    expect(cancel.text()).toBe('取消')
    await input.setValue('abc')
    await cancel.trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('update:value')!.slice(-1)[0]).toEqual([''])
    expect(input.element.value).toBe('')
  })

  it('cancelText prop / slot, enterButton and loading', async () => {
    const wrapper = mount(InputSearch, {
      props: { showCancel: true, value: 'a', cancelText: 'Prop', enterButton: 'Go', loading: true },
      slots: { cancelText: () => 'Slot' },
    })
    expect(wrapper.find('.am-input-search-cancel').text()).toBe('Slot')
    const button = wrapper.find('.am-input-search-button')
    expect(button.text()).toBe('Go')
    expect(button.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.am-input-search-icon .am-spin-icon').exists()).toBe(true)
    await wrapper.setProps({ loading: false })
    await wrapper.find('.am-input-search-button').trigger('click')
    expect(wrapper.emitted('search')![0][0]).toBe('a')
  })

  it('searchIcon slot wins over prop; attrs and rootClass land on the root', () => {
    const wrapper = mount(InputSearch, {
      props: { searchIcon: () => h('i', { class: 'prop-icon' }), rootClass: 'root-cls', size: 'small' },
      attrs: { class: 'custom' },
      slots: { searchIcon: () => h('i', { class: 'slot-icon' }) },
    })
    expect(wrapper.find('.slot-icon').exists()).toBe(true)
    expect(wrapper.find('.prop-icon').exists()).toBe(false)
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls', 'am-input-search-sm']))
  })

  it('uses the locale of ConfigProvider', () => {
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: { default: () => h(InputSearch, { showCancel: true, value: 'x' }) },
    })
    expect(wrapper.find('input').attributes('placeholder')).toBe(enUS.InputSearch.placeholder)
    expect(wrapper.find('.am-input-search-cancel').text()).toBe(enUS.InputSearch.cancelText)
  })
})

describe('InputPassword', () => {
  it('toggles the visibility (uncontrolled) and emits update:iconVisible', async () => {
    const wrapper = mount(InputPassword, { props: { defaultValue: 'secret' } })
    const input = wrapper.find('input')
    expect(wrapper.classes()).toContain('am-input-password')
    expect(input.attributes('type')).toBe('password')
    const icon = wrapper.find('.am-input-password-icon')
    expect(icon.attributes('aria-pressed')).toBe('false')
    await icon.trigger('click')
    expect(input.attributes('type')).toBe('text')
    expect(wrapper.emitted('update:iconVisible')![0]).toEqual([true])
    expect(wrapper.find('.am-input-password-icon').attributes('aria-pressed')).toBe('true')
  })

  it('supports controlled iconVisible, visibilityToggle=false and disabled', async () => {
    const wrapper = mount(InputPassword, { props: { iconVisible: true } })
    expect(wrapper.find('input').attributes('type')).toBe('text')
    await wrapper.find('.am-input-password-icon').trigger('click')
    expect(wrapper.emitted('update:iconVisible')![0]).toEqual([false])
    expect(wrapper.find('input').attributes('type')).toBe('text')
    await wrapper.setProps({ iconVisible: false, disabled: true })
    await wrapper.find('.am-input-password-icon').trigger('click')
    expect(wrapper.emitted('update:iconVisible')).toHaveLength(1)
    await wrapper.setProps({ visibilityToggle: false })
    expect(wrapper.find('.am-input-password-icon').exists()).toBe(false)
  })

  it('iconRender slot wins over prop and value events are forwarded', async () => {
    const wrapper = mount(InputPassword, {
      props: { iconRender: ({ visible }: { visible: boolean }) => h('i', { class: `prop-${visible}` }) },
      slots: { iconRender: ({ visible }: { visible: boolean }) => h('i', { class: `slot-${visible}` }) },
    })
    expect(wrapper.find('.slot-false').exists()).toBe(true)
    expect(wrapper.find('.prop-false').exists()).toBe(false)
    await wrapper.find('input').setValue('abc')
    expect(wrapper.emitted('update:value')![0]).toEqual(['abc'])
    expect(wrapper.emitted('change')).toHaveLength(1)
    const byProp = mount(InputPassword, {
      props: { iconRender: ({ visible }: { visible: boolean }) => h('i', { class: `prop-${visible}` }) },
    })
    expect(byProp.find('.prop-false').exists()).toBe(true)
  })
})

describe('InputOTP', () => {
  it('renders cells driven by one native input ready for SMS autofill', () => {
    const wrapper = mount(InputOTP)
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-otp', 'am-otp-outlined']))
    expect(wrapper.findAll('.am-otp-cell')).toHaveLength(6)
    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(1)
    expect(inputs[0].attributes('autocomplete')).toBe('one-time-code')
    expect(inputs[0].attributes('inputmode')).toBe('numeric')
    expect(inputs[0].attributes('maxlength')).toBe('6')
    expect(InputOTP.name).toBe('AmInputOtp')
  })

  it('fills cells, emits input / update:value, and change only when complete', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    const input = wrapper.find('input')
    await input.setValue('12')
    expect(wrapper.findAll('.am-otp-cell').map(cell => cell.text())).toEqual(['1', '2', '', ''])
    expect(wrapper.emitted('update:value')![0]).toEqual(['12'])
    expect(wrapper.emitted('input')![0]).toEqual([['1', '2', '', '']])
    expect(wrapper.emitted('change')).toBeUndefined()
    await input.setValue('123456')
    expect(wrapper.emitted('change')![0]).toEqual(['1234'])
    expect(input.element.value).toBe('1234')
    expect(wrapper.findAll('.am-otp-cell-filled')).toHaveLength(4)
  })

  it('shows the caret on the active cell while focused', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4, defaultValue: '1' } })
    expect(wrapper.find('.am-otp-caret').exists()).toBe(false)
    await wrapper.find('input').trigger('focus')
    const cells = wrapper.findAll('.am-otp-cell')
    expect(cells[1].classes()).toContain('am-otp-cell-active')
    expect(cells[1].find('.am-otp-caret').exists()).toBe(true)
    expect(wrapper.classes()).toContain('am-otp-focused')
    await wrapper.find('input').trigger('blur')
    expect(wrapper.find('.am-otp-cell-active').exists()).toBe(false)
  })

  it('formatter, mask, separator (prop / slot) and controlled value', async () => {
    const wrapper = mount(InputOTP, {
      props: { length: 4, value: 'ab', formatter: (v: string) => v.toUpperCase(), mask: '*', separator: (i: number) => `-${i}` },
    })
    expect(wrapper.findAll('.am-otp-cell-filled').map(cell => cell.text())).toEqual(['*', '*'])
    expect(wrapper.find('input').attributes('type')).toBe('password')
    expect(wrapper.findAll('.am-otp-separator').map(sep => sep.text())).toEqual(['-0', '-1', '-2'])
    await wrapper.find('input').setValue('abc')
    expect(wrapper.emitted('update:value')![0]).toEqual(['ABC'])
    await nextTick()
    // parent did not accept the change
    expect(wrapper.find('input').element.value).toBe('AB')

    const bySlot = mount(InputOTP, {
      props: { length: 3, separator: 'prop' },
      slots: { separator: ({ index }: { index: number }) => `slot${index}` },
    })
    expect(bySlot.findAll('.am-otp-separator').map(sep => sep.text())).toEqual(['slot0', 'slot1'])
  })

  it('size / variant / status / disabled and the FormItem contract', async () => {
    const ctx = formItemProvide()
    const wrapper = mount(InputOTP, {
      props: { size: 'large', variant: 'filled', disabled: true, rootClass: 'root-cls', classes: { cell: 'cell-cls' } },
      attrs: { class: 'custom' },
      global: { provide: ctx.provide },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-otp-lg', 'am-otp-filled', 'am-otp-disabled', 'am-otp-status-error', 'root-cls', 'custom']))
    expect(wrapper.find('.am-otp-cell').classes()).toContain('cell-cls')
    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('field_id')
    expect(input.attributes('disabled')).toBeDefined()
    await wrapper.setProps({ disabled: false })
    await input.setValue('1')
    await input.trigger('blur')
    expect(ctx.onFieldChange).toHaveBeenCalledTimes(1)
    expect(ctx.onFieldBlur).toHaveBeenCalledTimes(1)
  })
})

describe('PC parity', () => {
  it('accepts the camelCase and the native spelling of autoFocus / inputMode / autoComplete', () => {
    const camel = mount(Input, { props: { autoFocus: true, inputMode: 'numeric', autoComplete: 'off' }, attachTo: document.body })
    const input = camel.find('input')
    expect(input.attributes('inputmode')).toBe('numeric')
    expect(input.attributes('autocomplete')).toBe('off')
    expect(document.activeElement).toBe(input.element)
    expect(camel.attributes('inputmode')).toBeUndefined()

    const native = mount(Input, { props: { autofocus: true, inputmode: 'tel', autocomplete: 'tel' }, attachTo: document.body })
    expect(native.find('input').attributes('inputmode')).toBe('tel')
    expect(native.find('input').attributes('autocomplete')).toBe('tel')
    expect(document.activeElement).toBe(native.find('input').element)

    const area = mount(TextArea, { props: { autoFocus: true, inputMode: 'email' }, attachTo: document.body })
    expect(area.find('textarea').attributes('inputmode')).toBe('email')
    expect(document.activeElement).toBe(area.find('textarea').element)

    expect(mount(InputSearch).find('input').attributes('inputmode')).toBe('search')
    expect(mount(InputSearch, { props: { inputMode: 'text' } }).find('input').attributes('inputmode')).toBe('text')
    expect(mount(InputSearch, { props: { inputmode: 'url' } }).find('input').attributes('inputmode')).toBe('url')
    expect(mount(InputPassword, { props: { inputMode: 'numeric', autoComplete: 'new-password' } }).find('input').attributes()).toMatchObject({ inputmode: 'numeric', autocomplete: 'new-password' })
  })

  it('forwards native attributes to the control', () => {
    const props = { minlength: 2, pattern: '\\d*', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, tabindex: 3 }
    const expected = { minlength: '2', pattern: '\\d*', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', tabindex: '3' }
    const wrapper = mount(Input, { props })
    expect(wrapper.find('input').attributes()).toMatchObject(expected)
    expect(wrapper.attributes('tabindex')).toBeUndefined()
    expect(mount(Input).find('input').attributes('spellcheck')).toBeUndefined()
    expect(mount(InputSearch, { props }).find('input').attributes()).toMatchObject(expected)
    expect(mount(InputPassword, { props }).find('input').attributes()).toMatchObject(expected)
    const area = mount(TextArea, { props: { minlength: 2, spellcheck: true, tabindex: 1 } })
    expect(area.find('textarea').attributes()).toMatchObject({ minlength: '2', spellcheck: 'true', tabindex: '1' })
  })

  it('v-model:value.trim keeps the typed spaces while focused and drops them on blur', async () => {
    const wrapper = mount(Input, {
      props: { 'value': '', 'valueModifiers': { trim: true }, 'onUpdate:value': (v: any) => wrapper.setProps({ value: v }) },
      attachTo: document.body,
    })
    const input = wrapper.find('input')
    expect(wrapper.attributes('valuemodifiers')).toBeUndefined()
    await input.trigger('focus')
    await input.setValue('hello ')
    await nextTick()
    expect(wrapper.emitted('update:value')![0]).toEqual(['hello'])
    expect(input.element.value).toBe('hello ')
    await input.setValue('  hello world')
    await nextTick()
    expect(wrapper.props('value')).toBe('hello world')
    expect(input.element.value).toBe('  hello world')
    await input.trigger('blur')
    await nextTick()
    expect(input.element.value).toBe('hello world')
  })

  it('v-model:value.number emits numbers and keeps text that is not a number', async () => {
    const wrapper = mount(Input, { props: { valueModifiers: { number: true } }, attachTo: document.body })
    const input = wrapper.find('input')
    await input.trigger('focus')
    await input.setValue('1.')
    await nextTick()
    expect(wrapper.emitted('update:value')![0]).toEqual([1])
    expect(input.element.value).toBe('1.')
    await input.setValue('1.5')
    expect(wrapper.emitted('update:value')![1]).toEqual([1.5])
    await input.setValue('abc')
    expect(wrapper.emitted('update:value')![2]).toEqual(['abc'])
  })

  it('v-model:value.lazy: enter in a TextArea is a newline, not a commit', async () => {
    const wrapper = mount(TextArea, { props: { valueModifiers: { lazy: true } }, attachTo: document.body })
    const el = wrapper.find('textarea')
    await el.trigger('focus')
    el.element.value = 'a'
    await el.trigger('input')
    await el.trigger('keydown', { key: 'Enter' })
    el.element.value = 'a\n'
    await el.trigger('input')
    expect(wrapper.emitted('pressEnter')).toHaveLength(1)
    expect(wrapper.emitted('update:value')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    await el.trigger('change')
    expect(wrapper.emitted('update:value')).toEqual([['a\n']])
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('update:value is typed string | number (the `.number` modifier)', () => {
    expectTypeOf<InputEmits['update:value']>().toEqualTypeOf<[value: string | number]>()
    expectTypeOf<TextAreaEmits['update:value']>().toEqualTypeOf<[value: string | number]>()
    expectTypeOf<InputSearchEmits['update:value']>().toEqualTypeOf<[value: string | number]>()
    expectTypeOf<InputPasswordEmits['update:value']>().toEqualTypeOf<[value: string | number]>()
    expectTypeOf<InputOTPEmits['update:value']>().toEqualTypeOf<[value: string]>()
  })

  it('v-model:value.number reaches InputSearch / InputPassword / TextArea as a number', async () => {
    for (const Comp of [InputSearch, InputPassword, TextArea]) {
      const wrapper = mount(Comp as any, { props: { valueModifiers: { number: true } }, attachTo: document.body })
      await wrapper.find('input, textarea').setValue('12')
      expect(wrapper.emitted('update:value')![0]).toEqual([12])
      wrapper.unmount()
    }
  })

  it('v-model:value.lazy commits on the native change event, a single line field also on enter', async () => {
    const wrapper = mount(TextArea, { props: { valueModifiers: { lazy: true } }, attachTo: document.body })
    const el = wrapper.find('textarea')
    await el.trigger('focus')
    el.element.value = 'draft'
    await el.trigger('input')
    await nextTick()
    expect(wrapper.emitted('input')).toHaveLength(1)
    expect(wrapper.emitted('update:value')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(el.element.value).toBe('draft')
    await el.trigger('change')
    expect(wrapper.emitted('update:value')![0]).toEqual(['draft'])
    expect(wrapper.emitted('change')).toHaveLength(1)

    const search = mount(InputSearch, { props: { valueModifiers: { lazy: true } }, attachTo: document.body })
    const input = search.find('input')
    await input.trigger('focus')
    input.element.value = 'q'
    await input.trigger('input')
    expect(search.emitted('update:value')).toBeUndefined()
    await input.trigger('keydown', { key: 'Enter' })
    expect(search.emitted('update:value')![0]).toEqual(['q'])
    expect(search.emitted('search')![0][0]).toBe('q')
    await input.trigger('change')
    expect(search.emitted('update:value')).toHaveLength(1)
  })

  it('v-model:value.lazy: a value set from outside replaces the draft', async () => {
    const wrapper = mount(Input, { props: { value: '', valueModifiers: { lazy: true } }, attachTo: document.body })
    const input = wrapper.find('input')
    await input.trigger('focus')
    input.element.value = 'hello'
    await input.trigger('input')
    // an unrelated re-render keeps the draft
    await wrapper.setProps({ placeholder: 'x' })
    expect(input.element.value).toBe('hello')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:value')![0]).toEqual(['hello'])
    // the parent sends the message and empties the field while it is still focused
    await wrapper.setProps({ value: 'hello' })
    await wrapper.setProps({ value: '' })
    await nextTick()
    expect(input.element.value).toBe('')
  })

  it('InputSearch with .lazy searches the shown text and cancel drops the draft', async () => {
    const search = mount(InputSearch, {
      props: { enterButton: true, showCancel: true, valueModifiers: { lazy: true, trim: true } },
      attachTo: document.body,
    })
    const input = search.find('input')
    await input.trigger('focus')
    input.element.value = ' q '
    await input.trigger('input')
    await search.find('.am-input-search-button').trigger('click')
    expect(search.emitted('search')![0][0]).toBe('q')
    await search.find('.am-input-search-cancel').trigger('click')
    expect(input.element.value).toBe('')
    await input.trigger('change')
    expect(search.emitted('update:value')).toBeUndefined()
    expect(search.emitted('cancel')).toHaveLength(1)
  })

  it('changeOnComposing reports the intermediate values of a composition once', async () => {
    const wrapper = mount(Input, { props: { changeOnComposing: true } })
    const input = wrapper.find('input')
    await input.trigger('compositionstart')
    input.element.value = 'ni'
    await input.trigger('input')
    expect(wrapper.emitted('update:value')![0]).toEqual(['ni'])
    expect(wrapper.emitted('change')).toHaveLength(1)
    await input.trigger('compositionend')
    expect(wrapper.emitted('compositionend')).toHaveLength(1)
    expect(wrapper.emitted('change')).toHaveLength(1)
    input.element.value = '你'
    await input.trigger('compositionstart')
    await input.trigger('compositionend')
    expect(wrapper.emitted('update:value')![1]).toEqual(['你'])
  })

  it('count: soft limit, custom strategy and show formatter', async () => {
    const wrapper = mount(Input, {
      props: { defaultValue: 'ab', maxlength: 99, count: { max: 3, show: true, strategy: (v: string) => v.length * 2 } },
    })
    expect(wrapper.find('.am-input-count').text()).toBe('4 / 3')
    expect(wrapper.classes()).toContain('am-input-out-of-range')
    expect(wrapper.find('input').attributes('maxlength')).toBe('99')
    await wrapper.find('input').setValue('a')
    expect(wrapper.find('.am-input-count').text()).toBe('2 / 3')
    expect(wrapper.classes()).not.toContain('am-input-out-of-range')

    await wrapper.setProps({ count: { max: 3, show: (info: any) => h('b', `${info.count}|${info.maxLength}|${info.value}`) } })
    expect(wrapper.find('.am-input-count b').text()).toBe('1|3|a')
    // `count.show` wins over `showCount`, and `count` alone shows nothing
    await wrapper.setProps({ showCount: true, count: { show: false } })
    expect(wrapper.find('.am-input-count').exists()).toBe(false)
    await wrapper.setProps({ showCount: false, count: { max: 3 } })
    expect(wrapper.find('.am-input-count').exists()).toBe(false)

    const area = mount(TextArea, { props: { value: 'abcd', showCount: true, count: { max: 3 } } })
    expect(area.find('.am-textarea-count').text()).toBe('4 / 3')
    expect(area.classes()).toContain('am-textarea-out-of-range')
    // like PC, a value longer than `maxlength` (set by code) is out of range too
    const hard = mount(Input, { props: { value: 'abcd', maxlength: 3 } })
    expect(hard.classes()).toContain('am-input-out-of-range')
    await hard.setProps({ value: 'abc' })
    expect(hard.classes()).not.toContain('am-input-out-of-range')
    const search = mount(InputSearch, { props: { value: 'abcd', showCount: true, maxlength: 10, align: 'center' } })
    expect(search.find('.am-input-count').text()).toBe('4 / 10')
    expect(search.find('.am-input').classes()).toContain('am-input-align-center')
  })

  it('count.exceedFormatter cuts the text', async () => {
    const exceedFormatter = (value: string, { max }: { max: number }) => Array.from(value).slice(0, max).join('')
    const wrapper = mount(Input, { props: { count: { max: 3, exceedFormatter } } })
    const input = wrapper.find('input')
    await input.setValue('abcde')
    expect(wrapper.emitted('update:value')![0]).toEqual(['abc'])
    expect(input.element.value).toBe('abc')
    await input.setValue('abcd')
    await nextTick()
    expect(wrapper.emitted('update:value')).toHaveLength(1)
    expect(input.element.value).toBe('abc')
    expect(wrapper.classes()).not.toContain('am-input-out-of-range')
  })

  it('exposes setSelectionRange and resizableTextArea', () => {
    const wrapper = mount(Input, { props: { value: 'hello' }, attachTo: document.body })
    const el = wrapper.find('input').element
    ;(wrapper.vm as any).setSelectionRange(1, 3, 'backward')
    expect([el.selectionStart, el.selectionEnd]).toEqual([1, 3])

    const area = mount(TextArea, { props: { value: 'hello' } })
    const textarea = area.find('textarea').element
    expect((area.vm as any).resizableTextArea.textArea).toBe(textarea)
    expect((area.vm as any).textArea).toBe(textarea)
    ;(area.vm as any).setSelectionRange(0, 2)
    expect(textarea.selectionEnd).toBe(2)

    for (const Comp of [InputSearch, InputPassword]) {
      const w = mount(Comp as any, { props: { value: 'hello' }, attachTo: document.body })
      ;(w.vm as any).setSelectionRange(2, 4)
      expect(w.find('input').element.selectionStart).toBe(2)
    }
  })

  it('InputSearch / InputPassword re-emit keyboard and composition events', async () => {
    for (const Comp of [InputSearch, InputPassword]) {
      const wrapper = mount(Comp as any)
      const input = wrapper.find('input')
      await input.trigger('keydown', { key: 'a' })
      await input.trigger('keyup', { key: 'a' })
      await input.trigger('compositionstart')
      await input.trigger('compositionend')
      for (const name of ['keydown', 'keyup', 'compositionstart', 'compositionend'])
        expect(wrapper.emitted(name)).toHaveLength(1)
    }
  })

  it('InputSearch semantic keys reach the inner parts', () => {
    const wrapper = mount(InputSearch, {
      props: {
        value: 'x',
        showCount: true,
        suffix: 's',
        enterButton: true,
        showCancel: true,
        classes: { input: 'c-input', prefix: 'c-prefix', suffix: 'c-suffix', clear: 'c-clear', count: 'c-count', button: { root: 'c-btn', icon: 'c-btn-icon' }, cancel: 'c-cancel' },
        styles: { input: { color: 'red' }, button: { root: { color: 'blue' }, icon: { opacity: 0.5 } } },
      },
    })
    const input = wrapper.find('input')
    expect(input.classes()).toContain('c-input')
    expect(input.element.style.color).toBe('red')
    expect(wrapper.find('.am-input-prefix').classes()).toContain('c-prefix')
    expect(wrapper.find('.am-input-suffix').classes()).toContain('c-suffix')
    expect(wrapper.find('.am-input-clear').classes()).toContain('c-clear')
    expect(wrapper.find('.am-input-count').classes()).toContain('c-count')
    const button = wrapper.find('.am-input-search-button')
    expect(button.classes()).toContain('c-btn')
    expect((button.element as HTMLElement).style.color).toBe('blue')
    const icon = wrapper.find('.am-input-search-button-icon')
    expect(icon.classes()).toContain('c-btn-icon')
    expect((icon.element as HTMLElement).style.opacity).toBe('0.5')
    expect(wrapper.find('.am-input-search-cancel').classes()).toContain('c-cancel')
  })

  it('InputSearch keeps the string / plain style form of the button key', () => {
    const wrapper = mount(InputSearch, {
      props: { enterButton: 'Go', classes: { button: 'c-btn' }, styles: { button: { color: 'blue', content: '""' } } },
    })
    const button = wrapper.find('.am-input-search-button')
    expect(button.classes()).toContain('c-btn')
    expect((button.element as HTMLElement).style.color).toBe('blue')
    expect(wrapper.find('.am-input-search-button-content').text()).toBe('Go')

    const semantic = mount(InputSearch, {
      props: { enterButton: 'Go', classes: { button: { content: 'c-content' } }, styles: { button: { content: { color: 'red' } } } },
    })
    const content = semantic.find('.am-input-search-button-content')
    expect(content.classes()).toContain('c-content')
    expect((content.element as HTMLElement).style.color).toBe('red')
  })

  it('searchIcon also drives the icon of the boolean enter button, slot first', () => {
    const byProp = mount(InputSearch, { props: { enterButton: true, searchIcon: () => h('i', { class: 'prop-icon' }) } })
    expect(byProp.find('.am-input-search-button .prop-icon').exists()).toBe(true)
    expect(byProp.find('.am-input-search-icon .prop-icon').exists()).toBe(true)
    const bySlot = mount(InputSearch, {
      props: { enterButton: true, searchIcon: () => h('i', { class: 'prop-icon' }) },
      slots: { searchIcon: () => h('i', { class: 'slot-icon' }) },
    })
    expect(bySlot.find('.am-input-search-button .slot-icon').exists()).toBe(true)
    expect(bySlot.find('.am-input-search-button .prop-icon').exists()).toBe(false)
    expect(mount(InputSearch, { props: { enterButton: true } }).find('.am-input-search-button-icon svg').exists()).toBe(true)
  })

  it('InputOTP takes the PC `input` key and the `cell` alias', () => {
    const wrapper = mount(InputOTP, {
      props: { classes: { input: 'pc-cls', cell: 'cell-cls' }, styles: { input: { color: 'red' }, cell: { opacity: 0.5 } } },
    })
    const cell = wrapper.find('.am-otp-cell')
    expect(cell.classes()).toEqual(expect.arrayContaining(['pc-cls', 'cell-cls']))
    expect((cell.element as HTMLElement).style.color).toBe('red')
    expect((cell.element as HTMLElement).style.opacity).toBe('0.5')
  })
})
