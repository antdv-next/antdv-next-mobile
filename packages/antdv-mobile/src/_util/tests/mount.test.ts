import { afterEach, describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, inject, nextTick, resolveComponent } from 'vue'
import ConfigProvider from '../../config-provider'
import { useConfig } from '../../config-provider/context'
import enUS from '../../locale/en_US'
import { mountComponent } from '../mount'

describe('mountComponent + ConfigProvider.config', () => {
  afterEach(() => {
    ConfigProvider.config({ theme: undefined, locale: undefined, direction: undefined, holderRender: undefined, appContext: undefined })
  })

  it('holderRender wraps the static root, so its providers reach the content', async () => {
    const Probe = defineComponent({
      setup() {
        const config = useConfig()
        return () => h('p', { class: 'probe' }, `${config.componentSize.value}|${config.locale.value.locale}`)
      },
    })
    ConfigProvider.config({
      locale: enUS,
      holderRender: children => h('section', { class: 'holder' }, [h(ConfigProvider, { componentSize: 'large' }, () => children)]),
    })
    const { unmount } = mountComponent(() => h(Probe))
    // holder > wrapper of holderRender > own ConfigProvider > global ConfigProvider > content
    const probe = document.querySelector('.am-static-holder > .holder > .am-config-provider > .am-config-provider > .probe')!
    expect(probe.textContent).toBe(`large|${enUS.locale}`)

    // reactive: later calls of `config()` re-render the mounted root
    ConfigProvider.config({ holderRender: undefined })
    await nextTick()
    expect(document.querySelector('.holder')).toBeNull()
    expect(document.querySelector('.am-static-holder > .am-config-provider > .probe')!.textContent).toBe(`undefined|${enUS.locale}`)
    unmount()
    expect(document.querySelector('.am-static-holder')).toBeNull()
  })

  it('shares the global appContext, an own appContext wins', () => {
    const Probe = defineComponent({
      setup() {
        const from = inject('from', 'none')
        return () => {
          const tag = resolveComponent('GlobalTag')
          return h('p', { class: 'probe' }, [from, typeof tag === 'string' ? null : h(tag)])
        }
      },
    })
    const GlobalTag = defineComponent({ render: () => h('i', { class: 'global-tag' }) })
    const host = createApp({ render: () => null })
    host.provide('from', 'global')
    host.component('GlobalTag', GlobalTag)
    const other = createApp({ render: () => null })
    other.provide('from', 'own')

    const plain = mountComponent(() => h(Probe))
    expect(document.querySelector('.probe')!.textContent).toBe('none')
    plain.unmount()

    ConfigProvider.config({ appContext: host._context })
    const shared = mountComponent(() => h(Probe))
    expect(document.querySelector('.probe')!.textContent).toBe('global')
    // globally registered components of the host app resolve
    expect(document.querySelector('.probe .global-tag')).not.toBeNull()
    // the static root stays its own app
    expect(shared.app).not.toBe(host)
    shared.unmount()

    const own = mountComponent(() => h(Probe), other._context)
    expect(document.querySelector('.probe')!.textContent).toBe('own')
    own.unmount()
  })
})
