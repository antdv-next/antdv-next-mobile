import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import ConfigProvider, { globalConfig, useConfig, useDisabled, useSize, useVirtual } from '..'
import { useLocale } from '../../locale'
import enUS from '../../locale/en_US'
import { useToken } from '../../theme'

function probe() {
  const result: Record<string, any> = {}
  const Probe = defineComponent({
    props: { size: String, disabled: { type: Boolean, default: undefined } },
    setup(props) {
      result.config = useConfig()
      result.size = useSize(() => props.size as any)
      result.disabled = useDisabled(() => props.disabled)
      result.virtual = useVirtual(() => undefined)
      result.virtualOff = useVirtual(() => undefined, false)
      result.modal = useLocale('Modal')
      result.token = useToken()
      return () => h('i')
    },
  })
  return { Probe, result }
}

describe('ConfigProvider', () => {
  afterEach(() => {
    ConfigProvider.config({ theme: undefined, locale: undefined, direction: undefined, holderRender: undefined, appContext: undefined })
  })

  it('renders a display: contents theme scope and passes attrs', () => {
    const wrapper = mount(ConfigProvider, {
      props: { theme: { algorithm: 'dark', token: { colorPrimary: '#00b96b' } }, direction: 'rtl' },
      attrs: { 'class': 'app', 'data-x': '1' },
      slots: { default: 'content' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-config-provider', 'am-theme', 'am-theme-dark', 'app']))
    expect((wrapper.element as HTMLElement).style.getPropertyValue('--am-color-primary')).toBe('#00b96b')
    expect(wrapper.attributes('dir')).toBe('rtl')
    expect(wrapper.attributes('data-x')).toBe('1')
    expect(wrapper.text()).toBe('content')
  })

  it('provides defaults without a provider', () => {
    const { Probe, result } = probe()
    mount(Probe)
    expect(result.modal.value.okText).toBe('确定')
    expect(result.size.value).toBeUndefined()
    expect(result.disabled.value).toBe(false)
    expect(result.config.theme.value.className).toEqual([])
  })

  it('provides locale, size and disabled; props win over context', () => {
    const { Probe, result } = probe()
    mount(ConfigProvider, {
      props: { locale: enUS, componentSize: 'large', componentDisabled: true },
      slots: { default: () => h(Probe) },
    })
    expect(result.modal.value.okText).toBe('OK')
    expect(result.size.value).toBe('large')
    expect(result.disabled.value).toBe(true)

    const second = probe()
    mount(ConfigProvider, {
      props: { componentSize: 'large', componentDisabled: true },
      slots: { default: () => h(second.Probe, { size: 'small', disabled: false }) },
    })
    expect(second.result.size.value).toBe('small')
    expect(second.result.disabled.value).toBe(false)
  })

  it('nested providers inherit and override the theme', () => {
    const { Probe, result } = probe()
    const wrapper = mount(ConfigProvider, {
      props: { theme: { algorithm: 'dark', token: { colorPrimary: 'red', borderRadius: 4 } }, locale: enUS },
      slots: {
        default: () => h(ConfigProvider, { theme: { token: { colorPrimary: 'blue' } } }, () => h(Probe)),
      },
    })
    const inner = wrapper.findAll('.am-config-provider')[1]
    expect(inner.classes()).toContain('am-theme-dark')
    expect((inner.element as HTMLElement).style.getPropertyValue('--am-color-primary')).toBe('blue')
    expect((inner.element as HTMLElement).style.getPropertyValue('--am-border-radius')).toBe('calc(4 * var(--am-design-unit))')
    expect(result.token.isDark.value).toBe(true)
    expect(result.token.token.value.colorPrimary).toBe('blue')
    expect(result.modal.value.okText).toBe('OK')
  })

  it('ConfigProvider.config feeds components outside any provider', () => {
    ConfigProvider.config({ locale: enUS, theme: { algorithm: 'dark' } })
    expect(globalConfig.locale).toBe(enUS)
    const { Probe, result } = probe()
    mount(Probe)
    expect(result.modal.value.cancelText).toBe('Cancel')
    expect(result.config.theme.value.className).toContain('am-theme-dark')
  })

  it('exposes useConfig as a static (PC parity)', () => {
    expect(ConfigProvider.useConfig).toBe(useConfig)
    let config: any
    const Child = defineComponent({
      setup() {
        config = ConfigProvider.useConfig()
        return () => h('i')
      },
    })
    mount(ConfigProvider, {
      props: { componentSize: 'small', componentDisabled: true },
      slots: { default: () => h(Child) },
    })
    expect(config.componentSize.value).toBe('small')
    expect(config.componentDisabled.value).toBe(true)
  })

  it('accepts the PC size `medium` as `middle`', () => {
    const { Probe, result } = probe()
    mount(ConfigProvider, {
      props: { componentSize: 'medium' },
      slots: { default: () => h(Probe) },
    })
    expect(result.config.componentSize.value).toBe('middle')
    expect(result.size.value).toBe('middle')

    const second = probe()
    mount(ConfigProvider, {
      props: { componentSize: 'large' },
      slots: { default: () => h(second.Probe, { size: 'medium' }) },
    })
    expect(second.result.size.value).toBe('middle')
  })

  it('new context fields are undefined by default', () => {
    const { Probe, result } = probe()
    mount(ConfigProvider, { slots: { default: () => h(Probe) } })
    for (const key of ['getPopupContainer', 'getTargetContainer', 'variant', 'virtual', 'renderEmpty', 'csp'])
      expect(result.config[key].value).toBeUndefined()
    expect(result.virtual.value).toBe(true)
    expect(result.virtualOff.value).toBe(false)

    const bare = probe()
    mount(bare.Probe)
    for (const key of ['getTargetContainer', 'variant', 'virtual', 'renderEmpty', 'csp'])
      expect(bare.result.config[key].value).toBeUndefined()
  })

  it('provides variant, virtual, containers and csp; nested providers inherit and override', () => {
    const { Probe, result } = probe()
    const body = document.body
    const scroller = document.createElement('div')
    const getPopupContainer = vi.fn((trigger?: HTMLElement) => trigger?.parentElement ?? body)
    const getTargetContainer = () => scroller
    mount(ConfigProvider, {
      props: { variant: 'filled', virtual: false, getPopupContainer, getTargetContainer, csp: { nonce: 'abc' } },
      slots: {
        default: () => h(ConfigProvider, { variant: 'underlined' }, () => h(Probe)),
      },
    })
    expect(result.config.variant.value).toBe('underlined')
    expect(result.config.virtual.value).toBe(false)
    expect(result.virtual.value).toBe(false)
    expect(result.config.getTargetContainer.value()).toBe(scroller)
    expect(result.config.csp.value).toEqual({ nonce: 'abc' })
    // PC signature: an optional trigger node
    const trigger = document.createElement('span')
    scroller.appendChild(trigger)
    expect(result.config.getPopupContainer.value()).toBe(body)
    expect(result.config.getPopupContainer.value(trigger)).toBe(scroller)
    expect(getPopupContainer).toHaveBeenCalledTimes(2)
  })

  it('useVirtual: prop > provider > fallback', () => {
    const values: Record<string, any> = {}
    const Child = defineComponent({
      setup() {
        values.own = useVirtual(() => true)
        values.inherited = useVirtual(() => undefined)
        return () => h('i')
      },
    })
    mount(ConfigProvider, { props: { virtual: false }, slots: { default: () => h(Child) } })
    expect(values.own.value).toBe(true)
    expect(values.inherited.value).toBe(false)
  })

  it('renderEmpty: slot > prop > parent provider', () => {
    const { Probe, result } = probe()
    mount(ConfigProvider, {
      props: { renderEmpty: (name?: string) => `prop ${name}` },
      slots: { default: () => h(ConfigProvider, null, () => h(Probe)) },
    })
    expect(result.config.renderEmpty.value('Select')).toBe('prop Select')

    const second = probe()
    mount(ConfigProvider, {
      props: { renderEmpty: () => 'prop' },
      slots: {
        default: () => h(second.Probe),
        renderEmpty: (name?: string) => `slot ${name}`,
      },
    })
    const rendered = second.result.config.renderEmpty.value('List')
    expect(mount(defineComponent({ render: () => h('div', rendered) })).text()).toBe('slot List')
  })

  it('renderEmpty follows a slot / prop that is added later', async () => {
    const { Probe, result } = probe()
    const show = ref(false)
    const Host = defineComponent({
      setup() {
        return () => h(ConfigProvider, null, {
          default: () => h(Probe),
          ...(show.value ? { renderEmpty: (name?: string) => `late ${name}` } : {}),
        })
      },
    })
    mount(Host)
    expect(result.config.renderEmpty.value).toBeUndefined()
    show.value = true
    await nextTick()
    const rendered = result.config.renderEmpty.value('Tree')
    expect(mount(defineComponent({ render: () => h('div', rendered) })).text()).toBe('late Tree')
    show.value = false
    await nextTick()
    expect(result.config.renderEmpty.value).toBeUndefined()

    const second = probe()
    const wrapper = mount(ConfigProvider, { slots: { default: () => h(second.Probe) } })
    expect(second.result.config.renderEmpty.value).toBeUndefined()
    await wrapper.setProps({ renderEmpty: () => 'prop' })
    expect(second.result.config.renderEmpty.value()).toBe('prop')
  })

  it('csp.nonce lands on the component token <style>', () => {
    const wrapper = mount(ConfigProvider, {
      props: { theme: { components: { Button: { borderRadius: 2 } } }, csp: { nonce: 'n-1' } },
      slots: {
        default: () => h(ConfigProvider, { theme: { components: { Button: { borderRadius: 4 } } } }, () => 'x'),
      },
    })
    const styles = wrapper.findAll('style')
    expect(styles).toHaveLength(2)
    // the nested provider inherits the nonce
    styles.forEach(style => expect(style.attributes('nonce')).toBe('n-1'))

    const plain = mount(ConfigProvider, { props: { theme: { components: { Button: { borderRadius: 2 } } } } })
    expect(plain.find('style').attributes('nonce')).toBeUndefined()
  })

  it('ConfigProvider.config stores holderRender and appContext', () => {
    const holderRender = (children: any) => h('section', children)
    const app = createApp({ render: () => null })
    ConfigProvider.config({ holderRender, appContext: app._context })
    expect(globalConfig.holderRender).toBe(holderRender)
    expect(globalConfig.appContext).toBe(app._context)
    // other keys are untouched
    ConfigProvider.config({ locale: enUS })
    expect(globalConfig.holderRender).toBe(holderRender)
  })
})
