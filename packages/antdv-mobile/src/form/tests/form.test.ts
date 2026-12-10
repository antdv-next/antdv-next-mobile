import type { FormHookInstance, FormInstance } from '..'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive, ref } from 'vue'
import Form, { FormItem, useForm, useFormInstance } from '..'
import Button from '../../button'
import ConfigProvider from '../../config-provider'
import Input from '../../input'
import enUS from '../../locale/en_US'
import Switch from '../../switch'

interface SetupOptions {
  formProps?: Record<string, any>
  nameProps?: Record<string, any>
  model?: Record<string, any>
  extra?: () => any
}

function setup(options: SetupOptions = {}) {
  const model = reactive<Record<string, any>>(options.model ?? { name: '', agree: false })
  const formRef = ref<FormInstance>()
  const wrapper = mount(defineComponent({
    setup() {
      return () => h(Form, { ref: formRef, model, ...options.formProps }, {
        default: () => [
          h(FormItem, { name: 'name', label: 'Name', rules: [{ required: true }], ...options.nameProps }, () => h(Input, {
            'value': model.name,
            'onUpdate:value': (v: string | number) => {
              model.name = v
            },
          })),
          h(FormItem, { name: 'agree', label: 'Agree' }, () => h(Switch, {
            'checked': model.agree,
            'onUpdate:checked': (v: any) => {
              model.agree = v
            },
          })),
          options.extra?.(),
        ],
        footer: () => h(Button, { htmlType: 'submit', type: 'primary' }, () => 'Submit'),
      })
    },
  }), { attachTo: document.body })
  return { wrapper, model, form: () => formRef.value! }
}

async function type(wrapper: ReturnType<typeof mount>, value: string) {
  const input = wrapper.find('input.am-input-input')
  await input.setValue(value)
  await flushPromises()
}

describe('Form', () => {
  it('rejects a pending submission as out of date when the field changes', async () => {
    let finishCheck!: () => void
    const validator = (_: unknown, value: string) => value === 'good'
      ? new Promise<void>((resolve) => { finishCheck = resolve })
      : Promise.reject(new Error('Invalid name'))
    const { wrapper } = setup({ model: { name: 'good' }, nameProps: { rules: [{ validator }] } })
    await wrapper.get('form').trigger('submit')
    await type(wrapper, 'bad')
    expect(wrapper.text()).toContain('Invalid name')
    finishCheck()
    await flushPromises()
    const form = wrapper.findComponent(Form)
    expect(form.emitted('finish')).toBeUndefined()
    expect(form.emitted('finishFailed')![0][0]).toMatchObject({ outOfDate: true, values: { name: 'bad' } })
  })

  it('waits for blocking rules when a parallel warning finishes first', async () => {
    let complete!: (pass: boolean) => void
    const blocking = () => new Promise<void>((resolve, reject) => {
      complete = pass => pass ? resolve() : reject(new Error('Invalid name'))
    })
    const rules = [{ validator: blocking }, { warningOnly: true, validator: () => Promise.reject(new Error('A warning')) }]
    const { form, wrapper } = setup({ nameProps: { rules, validateFirst: 'parallel' } })
    const first = form().validateFields()
    await flushPromises()
    complete(false)
    await expect(first).rejects.toMatchObject({ errorFields: [{ errors: ['Invalid name'], warnings: ['A warning'] }] })
    const second = form().validateFields()
    await flushPromises()
    complete(true)
    await expect(second).resolves.toBeDefined()
    expect(wrapper.text()).toContain('A warning')
  })

  it('detects in-place date changes during async validation', async () => {
    const date = new Date(2025, 0, 10)
    let complete!: () => void
    const validator = () => new Promise<void>((resolve) => {
      complete = resolve
    })
    const { form } = setup({
      model: { name: 'ready', date },
      extra: () => h(FormItem, { name: 'date', rules: [{ validator }] }, () => h('i')),
    })
    const pending = form().validateFields(['date'])
    date.setDate(11)
    complete()
    await expect(pending).rejects.toMatchObject({ outOfDate: true })
  })

  it('renders a form with mobile cells', () => {
    const { wrapper } = setup()
    const form = wrapper.find('form')
    expect(form.classes()).toEqual(expect.arrayContaining(['am-form', 'am-form-horizontal']))
    expect(form.attributes('novalidate')).toBeDefined()
    const items = wrapper.findAll('.am-form-item')
    expect(items).toHaveLength(2)
    expect(items[0].classes()).toEqual(expect.arrayContaining(['am-form-item-horizontal', 'am-form-item-required']))
    expect(items[0].find('.am-form-item-label').text()).toContain('Name')
    expect(items[0].find('.am-form-item-required-mark').exists()).toBe(true)
    expect(items[1].find('.am-form-item-required-mark').exists()).toBe(false)
    expect(wrapper.find('.am-form-footer .am-button').exists()).toBe(true)
    expect(Form.Item).toBe(FormItem)
    expect(Form.name).toBe('AmForm')
    expect(FormItem.name).toBe('AmFormItem')
  })

  it('gives the control the id of the field and links the label', () => {
    const { wrapper } = setup({ formProps: { name: 'login' } })
    expect(wrapper.find('input.am-input-input').attributes('id')).toBe('login_name')
    expect(wrapper.find('.am-form-item-label label').attributes('for')).toBe('login_name')
    expect(wrapper.find('form').attributes('name')).toBe('login')
  })

  it('provides the borderless variant, disabled and size to fields', async () => {
    const { wrapper } = setup()
    expect(wrapper.find('.am-input').classes()).toContain('am-input-borderless')
    expect(wrapper.find('.am-input').classes()).not.toContain('am-input-disabled')

    const outlined = setup({ formProps: { variant: 'outlined', disabled: true, size: 'large' } })
    const input = outlined.wrapper.find('.am-input')
    expect(input.classes()).toEqual(expect.arrayContaining(['am-input-outlined', 'am-input-disabled', 'am-input-lg']))
    expect(outlined.wrapper.find('input.am-input-input').attributes('disabled')).toBeDefined()
    expect(outlined.wrapper.find('.am-switch').classes()).toContain('am-switch-disabled')
    expect(outlined.wrapper.find('.am-button').classes()).toContain('am-button-disabled')
  })

  it('validates on change with the locale message and clears the error once valid', async () => {
    const onValidate = vi.fn()
    const { wrapper } = setup({ formProps: { onValidate } })
    await type(wrapper, 'a')
    expect(wrapper.find('.am-form-item-explain').exists()).toBe(false)
    await type(wrapper, '')
    const item = wrapper.find('.am-form-item')
    expect(item.classes()).toContain('am-form-item-has-error')
    expect(item.find('.am-form-item-explain-error').text()).toBe('请输入Name')
    expect(wrapper.find('.am-input').classes()).toContain('am-input-status-error')
    expect(onValidate).toHaveBeenLastCalledWith(['name'], false, ['请输入Name'])
    await type(wrapper, 'ok')
    expect(item.classes()).not.toContain('am-form-item-has-error')
    expect(item.find('.am-form-item-explain').exists()).toBe(false)
    expect(onValidate).toHaveBeenLastCalledWith(['name'], true, null)
  })

  it('respects the blur trigger of FormItem and of a single rule', async () => {
    const { wrapper } = setup({ nameProps: { validateTrigger: 'blur' } })
    await type(wrapper, 'a')
    await type(wrapper, '')
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
    await wrapper.find('input.am-input-input').trigger('blur')
    await flushPromises()
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(true)

    const byRule = setup({
      nameProps: { rules: [{ required: true, message: 'required' }, { min: 3, message: 'too short', trigger: 'blur' }] },
    })
    await type(byRule.wrapper, 'ab')
    expect(byRule.wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
    await byRule.wrapper.find('input.am-input-input').trigger('blur')
    await flushPromises()
    expect(byRule.wrapper.find('.am-form-item-explain-error').text()).toBe('too short')
  })

  it('does not validate automatically when validateTrigger is false', async () => {
    const { wrapper, form } = setup({ formProps: { validateTrigger: false } })
    await type(wrapper, 'a')
    await type(wrapper, '')
    await wrapper.find('input.am-input-input').trigger('blur')
    await flushPromises()
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
    await expect(form().validate()).rejects.toMatchObject({ errorFields: [{ name: ['name'] }] })
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(true)
  })

  it('uses form level rules, validateMessages and async validators', async () => {
    const validator = vi.fn(async (_rule: any, value: string) => {
      if (value === 'taken')
        throw new Error('already taken')
    })
    const { wrapper, form, model } = setup({
      nameProps: { rules: undefined },
      formProps: {
        rules: { name: [{ required: true }, { validator }] },
        validateMessages: { required: '${label} is missing' },
      },
    })
    await expect(form().validateFields()).rejects.toMatchObject({ message: 'Name is missing' })
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('Name is missing')
    model.name = 'taken'
    await flushPromises()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('already taken')
    model.name = 'free'
    await flushPromises()
    await expect(form().validateFields()).resolves.toEqual({ name: 'free', agree: false })
  })

  it('submits through a htmlType="submit" button: finish / finishFailed', async () => {
    const onFinish = vi.fn()
    const onFinishFailed = vi.fn()
    const onSubmit = vi.fn()
    const { wrapper } = setup({ formProps: { onFinish, onFinishFailed, onSubmit, scrollToFirstError: true } })
    const scrollIntoView = vi.fn()
    ;(wrapper.find('.am-form-item').element as HTMLElement).scrollIntoView = scrollIntoView

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onFinish).not.toHaveBeenCalled()
    expect(onFinishFailed).toHaveBeenCalledTimes(1)
    const info = onFinishFailed.mock.calls[0][0]
    expect(info.values).toEqual({ name: '', agree: false })
    expect(info.errorFields).toEqual([{ name: ['name'], errors: ['请输入Name'], warnings: [] }])
    expect(scrollIntoView).toHaveBeenCalled()
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(true)

    await type(wrapper, 'Tom')
    await wrapper.find('.am-switch').trigger('click')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(onFinish).toHaveBeenCalledWith({ name: 'Tom', agree: true })
    expect(onFinishFailed).toHaveBeenCalledTimes(1)
  })

  it('resetFields restores the initial values and clears the validation', async () => {
    const { wrapper, form, model } = setup({ model: { name: 'init', agree: true } })
    await type(wrapper, '')
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(true)
    await wrapper.find('.am-switch').trigger('click')
    expect(model.agree).toBe(false)
    expect(form().isFieldTouched('name')).toBe(true)

    form().resetFields()
    await flushPromises()
    expect(model).toEqual({ name: 'init', agree: true })
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
    expect((wrapper.find('input.am-input-input').element as HTMLInputElement).value).toBe('init')
    expect(form().isFieldTouched('name')).toBe(false)

    // native reset button behaves the same
    await type(wrapper, '')
    await wrapper.find('form').trigger('reset')
    await flushPromises()
    expect(model.name).toBe('init')
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
  })

  it('clearValidate, setFieldsValue, getFieldsValue, getFieldError and setFields', async () => {
    const { wrapper, form, model } = setup()
    await form().validate().catch(() => {})
    await nextTick()
    expect(form().getFieldError('name')).toEqual(['请输入Name'])
    expect(form().getFieldsError()).toEqual([
      { name: ['name'], errors: ['请输入Name'], warnings: [] },
      { name: ['agree'], errors: [], warnings: [] },
    ])
    form().clearValidate(['name'])
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').exists()).toBe(false)

    form().setFieldsValue({ name: 'Jerry', agree: true })
    await flushPromises()
    expect(model).toEqual({ name: 'Jerry', agree: true })
    expect(form().getFieldsValue()).toEqual({ name: 'Jerry', agree: true })
    expect(form().getFieldsValue(['name'])).toEqual({ name: 'Jerry' })
    expect(form().getFieldValue('name')).toBe('Jerry')

    form().setFields([{ name: 'name', errors: ['server error'] }])
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('server error')
  })

  it('validateFields with a name list only validates those fields', async () => {
    const { form } = setup({
      extra: () => h(FormItem, { name: 'age', label: 'Age', rules: [{ required: true }] }, () => h('span')),
      model: { name: '', agree: false, age: undefined },
    })
    await expect(form().validateFields(['agree'])).resolves.toEqual({ agree: false })
    await expect(form().validateFields(['age'])).rejects.toMatchObject({ errorFields: [{ name: ['age'] }] })
    expect(form().getFieldError('name')).toEqual([])
  })

  it('emits valuesChange when a field changes', async () => {
    const onValuesChange = vi.fn()
    const { wrapper } = setup({ formProps: { onValuesChange } })
    await type(wrapper, 'x')
    expect(onValuesChange).toHaveBeenCalledWith({ name: 'x' }, { name: 'x', agree: false })
    await wrapper.find('.am-switch').trigger('click')
    await flushPromises()
    expect(onValuesChange).toHaveBeenLastCalledWith({ agree: true }, { name: 'x', agree: true })
  })

  it('supports nested name paths', async () => {
    const model = reactive({ user: { email: 'x' } })
    const formRef = ref<FormInstance>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () =>
        h(FormItem, { name: ['user', 'email'], label: 'Email', rules: [{ type: 'email' }] }, () => h(Input, {
          'value': model.user.email,
          'onUpdate:value': (v: string | number) => {
            model.user.email = String(v)
          },
        }))),
    }))
    expect(wrapper.find('input').attributes('id')).toBe('user_email')
    await expect(formRef.value!.validate()).rejects.toMatchObject({ errorFields: [{ name: ['user', 'email'] }] })
    model.user.email = 'a@b.com'
    await flushPromises()
    await expect(formRef.value!.validate()).resolves.toEqual({ user: { email: 'a@b.com' } })
  })

  it('layout, labelWidth, labelAlign, colon, mode and requiredMark', () => {
    const { wrapper } = setup({
      formProps: { layout: 'vertical', mode: 'card', labelAlign: 'end', colon: true, requiredMark: 'optional' },
      nameProps: { layout: 'horizontal', labelWidth: 80 },
    })
    expect(wrapper.find('form').classes()).toEqual(expect.arrayContaining(['am-form-vertical', 'am-form-card']))
    const [name, agree] = wrapper.findAll('.am-form-item')
    expect(name.classes()).toContain('am-form-item-horizontal')
    expect(name.find('.am-form-item-label').attributes('style')).toContain('width: calc(80 * var(--am-design-unit))')
    expect(name.find('.am-form-item-label').classes()).toContain('am-form-item-label-end')
    expect(name.find('label').classes()).toContain('am-form-item-colon')
    expect(name.find('.am-form-item-required-mark').exists()).toBe(false)
    expect(name.find('.am-form-item-optional').exists()).toBe(false)
    expect(agree.classes()).toContain('am-form-item-vertical')
    expect(agree.find('label').classes()).not.toContain('am-form-item-colon')
    expect(agree.find('.am-form-item-optional').text()).toBe('（可选）')
  })

  it('header / footer slots win over props, attrs and semantic classes pass through', () => {
    const wrapper = mount(Form, {
      props: { header: 'Prop header', footer: 'Prop footer', rootClass: 'root-cls', classes: { body: 'body-cls', item: 'item-cls' } },
      attrs: { 'class': 'custom', 'data-id': 'f' },
      slots: {
        header: () => 'Slot header',
        default: () => h(FormItem, { label: 'A', rootClass: 'item-root', classes: { label: 'label-cls' } }, () => 'content'),
      },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls']))
    expect(wrapper.attributes('data-id')).toBe('f')
    expect(wrapper.find('.am-form-header').text()).toBe('Slot header')
    expect(wrapper.find('.am-form-footer').text()).toBe('Prop footer')
    expect(wrapper.find('.am-form-body').classes()).toContain('body-cls')
    expect(wrapper.find('.am-form-item').classes()).toEqual(expect.arrayContaining(['item-cls', 'item-root']))
    expect(wrapper.find('.am-form-item-label').classes()).toContain('label-cls')
  })

  it('uses the locale of ConfigProvider for messages', async () => {
    const model = reactive({ name: '' })
    const formRef = ref<FormInstance>()
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: {
        default: () => h(Form, { ref: formRef, model }, () =>
          h(FormItem, { name: 'name', label: 'Name', rules: [{ required: true }] }, () => h(Input, { value: model.name }))),
      },
    })
    await formRef.value!.validate().catch(() => {})
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe(enUS.Form.defaultValidateMessages.required!.replace('${label}', 'Name'))
  })
})

describe('FormItem', () => {
  it('works standalone and renders label / help / extra with slot priority', () => {
    const wrapper = mount(FormItem, {
      props: { label: 'Prop label', help: 'Prop help', extra: 'Prop extra' },
      slots: { default: () => 'content', label: () => 'Slot label', extra: () => 'Slot extra' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-form-item', 'am-form-item-standalone']))
    expect(wrapper.find('.am-form-item-label').text()).toBe('Slot label')
    expect(wrapper.find('.am-form-item-explain').text()).toBe('Prop help')
    expect(wrapper.find('.am-form-item-extra').text()).toBe('Slot extra')
    expect(wrapper.find('.am-form-item-content').text()).toBe('content')
  })

  it('validateStatus is passed to the field and required can be forced', () => {
    const wrapper = mount(FormItem, {
      props: { label: 'A', validateStatus: 'warning', required: true, hasFeedback: true },
      slots: { default: () => h(Input) },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-form-item-has-warning', 'am-form-item-required']))
    expect(wrapper.find('.am-input').classes()).toContain('am-input-status-warning')
    expect(wrapper.find('.am-form-item-feedback-icon').exists()).toBe(true)
  })

  it('clickable cell emits click and shows an arrow; contentAlign / hidden classes', async () => {
    const onClick = vi.fn()
    const wrapper = mount(FormItem, {
      props: { label: 'City', clickable: true, contentAlign: 'end', onClick },
      slots: { default: () => 'Hangzhou' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-form-item-clickable', 'am-form-item-content-end']))
    expect(wrapper.find('.am-form-item-arrow').exists()).toBe(true)
    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    await wrapper.setProps({ arrow: false, hidden: true })
    expect(wrapper.find('.am-form-item-arrow').exists()).toBe(false)
    expect(wrapper.classes()).toContain('am-form-item-hidden')
  })

  it('custom arrow: slot wins over prop', () => {
    const byProp = mount(FormItem, { props: { arrow: () => h('i', { class: 'prop-arrow' }) }, slots: { default: () => 'x' } })
    expect(byProp.find('.prop-arrow').exists()).toBe(true)
    const bySlot = mount(FormItem, {
      props: { arrow: () => h('i', { class: 'prop-arrow' }) },
      slots: { default: () => 'x', arrow: () => h('i', { class: 'slot-arrow' }) },
    })
    expect(bySlot.find('.slot-arrow').exists()).toBe(true)
    expect(bySlot.find('.prop-arrow').exists()).toBe(false)
  })

  it('noStyle renders the control only and reports errors to the parent item', async () => {
    const model = reactive({ first: '' })
    const formRef = ref<FormInstance>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () =>
        h(FormItem, { label: 'Name' }, () =>
          h(FormItem, { name: 'first', noStyle: true, rules: [{ required: true, message: 'first required' }] }, () => h(Input, { value: model.first })))),
    }))
    expect(wrapper.findAll('.am-form-item')).toHaveLength(1)
    await formRef.value!.validate().catch(() => {})
    await nextTick()
    expect(wrapper.find('.am-form-item').classes()).toContain('am-form-item-has-error')
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('first required')
    expect(wrapper.find('.am-input').classes()).toContain('am-input-status-error')
  })

  it('validateFirst stops at the first failed rule and warningOnly does not block', async () => {
    const model = reactive({ a: '', b: 'x' })
    const formRef = ref<FormInstance>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () => [
        h(FormItem, { name: 'a', validateFirst: true, rules: [{ required: true, message: 'r1' }, { min: 2, message: 'r2' }] }, () => h('i')),
        h(FormItem, { name: 'b', rules: [{ min: 3, message: 'short', warningOnly: true }] }, () => h('i')),
      ]),
    }))
    await expect(formRef.value!.validate(['a'])).rejects.toMatchObject({ errorFields: [{ errors: ['r1'] }] })
    await expect(formRef.value!.validate(['b'])).resolves.toEqual({ b: 'x' })
    await nextTick()
    const items = wrapper.findAll('.am-form-item')
    expect(items[1].classes()).toContain('am-form-item-has-warning')
    expect(items[1].find('.am-form-item-explain-warning').text()).toBe('short')
  })

  it('unregisters from the form when unmounted', async () => {
    const model = reactive({ a: '' })
    const show = ref(true)
    const formRef = ref<FormInstance>()
    mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () =>
        show.value ? h(FormItem, { name: 'a', rules: [{ required: true }] }, () => h('i')) : null),
    }))
    await expect(formRef.value!.validate()).rejects.toBeTruthy()
    show.value = false
    await nextTick()
    await expect(formRef.value!.validate()).resolves.toEqual({})
  })
})

describe('Form PC parity', () => {
  it('exposes useForm / useFormInstance as static methods', () => {
    expect(Form.useForm).toBe(useForm)
    expect(Form.useFormInstance).toBe(useFormInstance)
    expect(Form.Item).toBe(FormItem)
  })

  it('useFormInstance returns the closest form instance', async () => {
    let inner: FormInstance | undefined
    const Child = defineComponent({
      setup() {
        inner = useFormInstance()
        return () => h('i')
      },
    })
    const { form, model } = setup({ extra: () => h(Child) })
    expect(inner!.getFieldValue('name')).toBe('')
    inner!.setFieldValue('name', 'Tom')
    expect(model.name).toBe('Tom')
    expect(inner!.nativeElement).toBe(form().nativeElement)
  })

  it('useForm binds by declaration order, by name and by template ref, and unbinds on unmount', async () => {
    let auto!: FormHookInstance
    let named!: FormHookInstance
    let explicit!: FormHookInstance
    const show = ref(true)
    const a = reactive({ v: 'a' })
    const b = reactive({ v: 'b' })
    const c = reactive({ v: 'c' })
    mount(defineComponent({
      setup() {
        auto = useForm()
        named = useForm('login')
        explicit = useForm()
        // not connected yet: methods are no-ops
        expect(auto.getFieldValue('v')).toBeUndefined()
        return () => [
          h(Form, { ref: explicit as any, model: c }, () => h(FormItem, { name: 'v' }, () => h('i'))),
          h(Form, { name: 'login', model: b }, () => h(FormItem, { name: 'v' }, () => h('i'))),
          show.value ? h(Form, { model: a }, () => h(FormItem, { name: 'v' }, () => h('i'))) : null,
        ]
      },
    }))
    await nextTick()
    expect(explicit.getFieldValue('v')).toBe('c')
    expect(named.getFieldValue('v')).toBe('b')
    expect(auto.getFieldValue('v')).toBe('a')
    await expect(auto.validateFields()).resolves.toEqual({ v: 'a' })
    expect(auto.nativeElement).toBeInstanceOf(HTMLFormElement)

    show.value = false
    await nextTick()
    expect(auto.getFieldValue('v')).toBeUndefined()
    expect(named.getFieldValue('v')).toBe('b')
  })

  it('emits fieldsChange on value change, validation and setFields', async () => {
    const onFieldsChange = vi.fn()
    const { wrapper, form } = setup({ formProps: { onFieldsChange } })
    await type(wrapper, 'x')
    expect(onFieldsChange).toHaveBeenCalled()
    const [changed, all] = onFieldsChange.mock.calls[onFieldsChange.mock.calls.length - 1]
    expect(changed).toEqual([expect.objectContaining({ name: ['name'], value: 'x', touched: true, validating: false, errors: [] })])
    expect(all.map((f: any) => f.name)).toEqual([['name'], ['agree']])

    await type(wrapper, '')
    expect(onFieldsChange.mock.calls[onFieldsChange.mock.calls.length - 1][0][0]).toMatchObject({ name: ['name'], errors: ['请输入Name'] })

    onFieldsChange.mockClear()
    form().setFields([{ name: 'name', errors: ['server'] }])
    expect(onFieldsChange).toHaveBeenCalledTimes(1)
    expect(onFieldsChange.mock.calls[0][0].find((f: any) => f.name[0] === 'name').errors).toEqual(['server'])
  })

  it('valuesChange / touched follow every change of the model, except resetFields', async () => {
    const onValuesChange = vi.fn()
    const model = reactive<Record<string, any>>({ nick: '' })
    const formRef = ref<FormInstance>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model, onValuesChange }, () =>
        h(FormItem, { name: 'nick' }, () => h('input', {
          class: 'native',
          value: model.nick,
          onInput: (e: any) => {
            model.nick = e.target.value
          },
        }))),
    }))
    expect(formRef.value!.isFieldTouched('nick')).toBe(false)
    await wrapper.find('input.native').setValue('a')
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(1)
    expect(onValuesChange).toHaveBeenCalledWith({ nick: 'a' }, { nick: 'a' })
    expect(formRef.value!.isFieldTouched('nick')).toBe(true)

    // setFieldValue reports synchronously (0.2.0 behaviour), and a registered field does not report it again
    formRef.value!.setFieldValue('nick', 'b')
    expect(onValuesChange).toHaveBeenCalledTimes(2)
    expect(onValuesChange).toHaveBeenLastCalledWith({ nick: 'b' }, model)
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(2)
    // the mute does not leak: the next direct change is reported, and so is an unchanged setFieldValue
    model.nick = 'c'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(3)
    formRef.value!.setFieldValue('nick', 'c')
    expect(onValuesChange).toHaveBeenCalledTimes(4)
    model.nick = 'b'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(5)
    // an unregistered path is reported directly
    formRef.value!.setFieldValue('other', 1)
    expect(onValuesChange).toHaveBeenCalledTimes(6)
    expect(onValuesChange).toHaveBeenLastCalledWith({ other: 1 }, model)

    formRef.value!.resetFields()
    await flushPromises()
    expect(model.nick).toBe('')
    expect(onValuesChange).toHaveBeenCalledTimes(6)
    expect(formRef.value!.isFieldTouched('nick')).toBe(false)
  })

  it('a programmatic write reports valuesChange once, whatever fields it reaches', async () => {
    const onValuesChange = vi.fn()
    const model = reactive<Record<string, any>>({ address: { city: '', street: '' }, user: { name: '' }, nick: '' })
    const formRef = ref<FormInstance>()
    mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model, onValuesChange }, () => [
        h(FormItem, { name: ['address', 'city'] }, () => h('input')),
        h(FormItem, { name: ['address', 'street'] }, () => h('input')),
        h(FormItem, { name: 'user' }, () => h('input')),
        h(FormItem, { name: 'nick' }, () => h('input')),
      ]),
    }))
    const form = formRef.value!

    // a parent path: the fields below it do not report again
    form.setFieldValue('address', { city: 'a', street: 'b' })
    expect(onValuesChange).toHaveBeenCalledTimes(1)
    expect(onValuesChange).toHaveBeenLastCalledWith({ address: { city: 'a', street: 'b' } }, model)
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(1)
    expect(form.isFieldTouched(['address', 'city'])).toBe(true)

    // a child path: the field above it does not report again
    form.setFieldValue(['user', 'name'], 'x')
    expect(onValuesChange).toHaveBeenCalledTimes(2)
    expect(onValuesChange).toHaveBeenLastCalledWith({ user: { name: 'x' } }, model)
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(2)

    // a sibling that kept its value is not muted: its next change is reported
    form.setFieldValue('address', { city: 'a', street: 'c' })
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(3)
    model.address.city = 'z'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(4)
    expect(onValuesChange).toHaveBeenLastCalledWith({ address: { city: 'z' } }, model)

    // setFieldsValue: once, with the payload
    form.setFieldsValue({ address: { city: 'q' }, nick: 'n', other: 1 })
    expect(onValuesChange).toHaveBeenCalledTimes(5)
    expect(onValuesChange).toHaveBeenLastCalledWith({ address: { city: 'q' }, nick: 'n', other: 1 }, model)
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(5)
    expect(model.address).toEqual({ city: 'q', street: 'c' })

    // setFields: once for all the values, nothing when only the state is set
    form.setFields([{ name: ['address', 'street'], value: 's' }, { name: 'nick', value: 'm', errors: ['e'] }])
    expect(onValuesChange).toHaveBeenCalledTimes(6)
    expect(onValuesChange).toHaveBeenLastCalledWith({ address: { street: 's' }, nick: 'm' }, model)
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(6)
    form.setFields([{ name: 'nick', errors: ['e'] }])
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(6)

    // a write that is restored within the tick leaves no mute behind
    form.setFieldValue('nick', 'tmp')
    form.setFieldValue('nick', 'm')
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(8)
    model.nick = 'tmp'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(9)
    // a direct change after a write in the same tick is still reported
    form.setFieldValue('nick', 'p')
    model.nick = 'q'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(11)
    expect(onValuesChange).toHaveBeenLastCalledWith({ nick: 'q' }, model)
  })

  it('instance writes never reach a prototype', () => {
    const onValuesChange = vi.fn()
    const { form, model } = setup({ formProps: { onValuesChange } })
    form().setFieldValue(['__proto__', 'polluted'], true)
    form().setFields([{ name: ['constructor', 'prototype', 'polluted'], value: true }])
    expect(({} as any).polluted).toBeUndefined()
    expect(Object.keys(model)).toEqual(['name', 'agree'])
    expect(onValuesChange).not.toHaveBeenCalled()
  })

  it('a change that is reset within the same tick does not swallow the next change', async () => {
    const onValuesChange = vi.fn()
    const { form, model } = setup({ formProps: { onValuesChange } })
    model.name = 'x'
    form().resetFields()
    await flushPromises()
    expect(model.name).toBe('')
    expect(form().isFieldTouched('name')).toBe(false)
    onValuesChange.mockClear()

    model.name = 'y'
    await flushPromises()
    expect(onValuesChange).toHaveBeenCalledTimes(1)
    expect(onValuesChange.mock.calls[0][0]).toEqual({ name: 'y' })
    expect(form().isFieldTouched('name')).toBe(true)
  })

  it('setFieldsValue deep merges and does not alias the payload', async () => {
    const model = reactive<Record<string, any>>({ user: { name: 'a', age: 1 }, tags: ['x'] })
    const formRef = ref<FormInstance>()
    mount(defineComponent({ setup: () => () => h(Form, { ref: formRef, model }) }))
    const user = model.user
    const payload = { user: { name: 'b' }, tags: ['y', 'z'], extra: { k: 1 } }
    formRef.value!.setFieldsValue(payload)
    expect(model).toEqual({ user: { name: 'b', age: 1 }, tags: ['y', 'z'], extra: { k: 1 } })
    expect(model.user).toBe(user)
    payload.tags.push('w')
    payload.extra.k = 2
    expect(model.tags).toEqual(['y', 'z'])
    expect(model.extra.k).toBe(1)
  })

  it('preserve: false removes the value of an unmounted field (Form and FormItem level)', async () => {
    const model = reactive<Record<string, any>>({ a: 1, b: 2, c: 3, d: 4 })
    const show = ref(true)
    const preserve = ref<boolean | undefined>(undefined)
    mount(defineComponent({
      setup: () => () => h(Form, { model, preserve: preserve.value }, () => [
        show.value ? h(FormItem, { name: 'a' }, () => h('i')) : null,
        show.value ? h(FormItem, { name: 'b', preserve: false }, () => h('i')) : null,
        // two owners of the same path: the value stays while one of them is mounted
        show.value ? h(FormItem, { name: 'c', preserve: false }, () => h('i')) : null,
        h(FormItem, { name: 'c', preserve: false }, () => h('i')),
        h(FormItem, { name: 'd' }, () => h('i')),
      ]),
    }))
    show.value = false
    await flushPromises()
    expect(model).toEqual({ a: 1, c: 3, d: 4 })

    show.value = true
    await flushPromises()
    preserve.value = false
    await flushPromises()
    show.value = false
    await flushPromises()
    expect(model).toEqual({ c: 3, d: 4 })
  })

  it('clearOnDestroy empties the model when the form unmounts', () => {
    const model = reactive<Record<string, any>>({ a: 1, b: { c: 2 } })
    const wrapper = mount(Form, { props: { model, clearOnDestroy: true } })
    wrapper.unmount()
    expect(model).toEqual({})

    const kept = reactive<Record<string, any>>({ a: 1 })
    mount(Form, { props: { model: kept } }).unmount()
    expect(kept).toEqual({ a: 1 })
  })

  it('validateOnRuleChange validates again when the form rules change', async () => {
    const rules = reactive<Record<string, any>>({ name: [{ required: false }] })
    const off = setup({ formProps: { rules }, nameProps: { rules: undefined } })
    rules.name[0].required = true
    await flushPromises()
    expect(off.wrapper.find('.am-form-item-explain-error').exists()).toBe(false)
    off.wrapper.unmount()

    rules.name[0].required = false
    const on = setup({ formProps: { rules, validateOnRuleChange: true }, nameProps: { rules: undefined } })
    rules.name[0].required = true
    await flushPromises()
    expect(on.wrapper.find('.am-form-item-explain-error').text()).toBe('请输入Name')
  })

  it('function rules receive the form instance', async () => {
    const { wrapper, form, model } = setup({
      model: { name: 'a', agree: false, confirm: 'b' },
      extra: () => h(FormItem, {
        name: 'confirm',
        label: 'Confirm',
        rules: [
          (f: FormInstance) => ({
            required: true,
            validator: (_: any, value: any) => (value === f.getFieldValue('name') ? Promise.resolve() : Promise.reject(new Error('Mismatch'))),
          }),
        ],
      }, () => h('i')),
    })
    // `required` of a function rule drives the required mark
    expect(wrapper.findAll('.am-form-item')[2].classes()).toContain('am-form-item-required')
    await expect(form().validateFields(['confirm'])).rejects.toMatchObject({ message: 'Mismatch' })
    model.confirm = 'a'
    await expect(form().validateFields(['confirm'])).resolves.toEqual({ confirm: 'a' })
  })

  it('rule messages: a function is rendered reactively, a component is rendered', async () => {
    const text = ref('Required A')
    const Msg = defineComponent({ render: () => h('b', { class: 'msg-comp' }, 'Component message') })
    const { wrapper, form } = setup({
      nameProps: { rules: [{ required: true, message: () => text.value }] },
      model: { name: '', agree: false, age: undefined },
      extra: () => h(FormItem, { name: 'age', rules: [{ required: true, message: Msg }] }, () => h('i')),
    })
    await form().validate().catch(e => e)
    await nextTick()
    const errors = wrapper.findAll('.am-form-item-explain-error')
    expect(errors[0].text()).toBe('Required A')
    expect(errors[1].find('.msg-comp').text()).toBe('Component message')
    text.value = 'Required B'
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('Required B')
    expect(typeof form().getFieldError('name')[0]).toBe('function')
  })

  it('validateMessages accepts function templates', async () => {
    const { wrapper, form } = setup({ formProps: { validateMessages: { required: () => 'Fill ${label}' } } })
    await form().validate().catch(e => e)
    await nextTick()
    expect(wrapper.find('.am-form-item-explain-error').text()).toBe('Fill Name')
  })

  it('getFieldsValue: filter function, config object and narrowing to registered fields', async () => {
    const model = reactive<Record<string, any>>({ user: { name: 'a', age: 1 }, other: 2, free: 3 })
    const formRef = ref<FormInstance>()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () => [
        h(FormItem, { name: ['user', 'name'] }, () => h(Input, {
          'value': model.user.name,
          'onUpdate:value': (v: string | number) => {
            model.user.name = v
          },
        })),
        h(FormItem, { name: 'other' }, () => h('i')),
      ]),
    }))
    const form = formRef.value!
    await type(wrapper, 'b')
    expect(form.getFieldsValue()).toEqual({ user: { name: 'b' }, other: 2 })
    expect(form.getFieldsValue(true)).toEqual({ user: { name: 'b', age: 1 }, other: 2, free: 3 })
    // a parent path is narrowed to its registered fields, an unregistered path reads the model
    expect(form.getFieldsValue(['user', 'free'])).toEqual({ user: { name: 'b' }, free: 3 })
    expect(form.getFieldsValue({ filter: meta => !!meta?.touched })).toEqual({ user: { name: 'b' } })
    expect(form.getFieldsValue(true, meta => !meta?.touched)).toEqual({ other: 2 })
    const filter = vi.fn(() => true)
    expect(form.getFieldsValue(['free', 'other'], filter)).toEqual({ free: 3, other: 2 })
    expect(filter).toHaveBeenCalledWith(null)
    expect(filter).toHaveBeenCalledWith(expect.objectContaining({ name: ['other'], touched: false }))
  })

  it('validateFields recursive validates the fields below a name path', async () => {
    const model = reactive({ user: { name: '', age: 1 }, other: '' })
    const formRef = ref<FormInstance>()
    mount(defineComponent({
      setup: () => () => h(Form, { ref: formRef, model }, () => [
        h(FormItem, { name: ['user', 'name'], rules: [{ required: true }] }, () => h('i')),
        h(FormItem, { name: ['user', 'age'] }, () => h('i')),
        h(FormItem, { name: 'other', rules: [{ required: true }] }, () => h('i')),
      ]),
    }))
    await expect(formRef.value!.validateFields(['user'])).resolves.toEqual({ user: { name: '', age: 1 } })
    await expect(formRef.value!.validateFields(['user'], { recursive: true })).rejects.toMatchObject({
      errorFields: [{ name: ['user', 'name'] }],
    })
    expect(formRef.value!.getFieldError('other')).toEqual([])
    model.user.name = 'a'
    await expect(formRef.value!.validateFields(['user'], { recursive: true })).resolves.toEqual({ user: { name: 'a', age: 1 } })
  })

  it('feedbackIcons on Form and hasFeedback.icons on FormItem', async () => {
    const { wrapper, form } = setup({
      model: { name: '', agree: false, age: undefined },
      formProps: { feedbackIcons: ({ status, errors }: any) => ({ error: h('i', { class: 'form-icon' }, `${status}:${errors.length}`) }) },
      nameProps: { hasFeedback: true },
      extra: () => h(FormItem, {
        name: 'age',
        rules: [{ required: true }],
        hasFeedback: { icons: () => ({ error: () => h('i', { class: 'item-icon' }), success: false }) },
      }, () => h('i')),
    })
    await form().validate().catch(e => e)
    await nextTick()
    const [name, , age] = wrapper.findAll('.am-form-item')
    expect(name.find('.am-form-item-feedback-icon .form-icon').text()).toBe('error:1')
    expect(age.classes()).toContain('am-form-item-has-feedback')
    expect(age.find('.am-form-item-feedback-icon .item-icon').exists()).toBe(true)

    // a status the function does not return keeps the built-in icon, `false` hides it
    form().setFieldsValue({ name: 'a', age: 1 })
    await flushPromises()
    await form().validate()
    await nextTick()
    expect(name.find('.am-form-item-feedback-icon svg').exists()).toBe(true)
    expect(age.classes()).toContain('am-form-item-has-success')
    expect(age.find('.am-form-item-feedback-icon').exists()).toBe(false)
  })

  it('requiredMark as a function renders the whole label', () => {
    const requiredMark = (label: any, { required }: { required: boolean }) => [label, h('em', { class: 'mark' }, required ? 'required' : 'optional')]
    const { wrapper } = setup({ formProps: { requiredMark } })
    const [name, agree] = wrapper.findAll('.am-form-item')
    expect(name.find('.am-form-item-required-mark').exists()).toBe(false)
    expect(name.find('.am-form-item-label-text').text()).toBe('Namerequired')
    expect(agree.find('.am-form-item-label-text .mark').text()).toBe('optional')
  })

  it('helpItem semantic class / style reach every message line', async () => {
    const { wrapper, form } = setup({
      formProps: { classes: { helpItem: 'form-line' }, styles: { helpItem: { fontWeight: 600 } } },
      nameProps: { classes: { helpItem: 'item-line' } },
      extra: () => h(FormItem, { label: 'Tip', help: 'Help text' }, () => h('i')),
    })
    await form().validate().catch(e => e)
    await nextTick()
    const line = wrapper.find('.am-form-item-explain-error')
    expect(line.classes()).toEqual(expect.arrayContaining(['form-line', 'item-line']))
    expect(line.attributes('style')).toContain('font-weight: 600')
    const help = wrapper.find('.am-form-item-explain-help')
    expect(help.text()).toBe('Help text')
    expect(help.classes()).toContain('form-line')
  })

  it('tooltip: prop, options object with Form defaults, and slot priority', async () => {
    const onClick = vi.fn()
    const wrapper = mount(defineComponent({
      setup: () => () => h(Form, { tooltip: { mode: 'dark', icon: h('i', { class: 'form-tip-icon' }) } }, () => [
        h(FormItem, { label: 'Plain', tooltip: 'Plain tip', clickable: true, onClick }, () => h('i')),
        h(FormItem, { label: 'Options', tooltip: { title: 'Options tip', icon: h('i', { class: 'item-tip-icon' }) } }, () => h('i')),
        h(FormItem, { label: 'Slot', tooltip: 'Prop tip' }, { default: () => h('i'), tooltip: () => 'Slot tip' }),
        h(FormItem, { label: 'None' }, () => h('i')),
      ]),
    }), { attachTo: document.body })
    const tips = wrapper.findAll('.am-form-item-tooltip')
    expect(tips).toHaveLength(3)
    expect(tips[0].classes()).toContain('am-popover-trigger')
    expect(tips[0].find('.form-tip-icon').exists()).toBe(true)
    expect(tips[1].find('.item-tip-icon').exists()).toBe(true)

    await tips[0].trigger('click')
    await flushPromises()
    // the tap opens the bubble and does not reach the clickable cell
    expect(onClick).not.toHaveBeenCalled()
    const popups = () => [...document.querySelectorAll<HTMLElement>('.am-popover')]
    expect(popups()).toHaveLength(1)
    expect(popups()[0].classList.contains('am-popover-dark')).toBe(true)
    expect(popups()[0].querySelector('.am-popover-title')).toBeNull()
    expect(popups()[0].textContent).toContain('Plain tip')

    await tips[1].trigger('click')
    await tips[2].trigger('click')
    await flushPromises()
    const text = popups().map(el => el.textContent).join('|')
    expect(text).toContain('Options tip')
    expect(text).toContain('Slot tip')
    expect(text).not.toContain('Prop tip')
  })
})
