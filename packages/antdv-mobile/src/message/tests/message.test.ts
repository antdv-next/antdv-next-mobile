import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import message, { useMessage } from '..'
import ConfigProvider from '../../config-provider'

const notices = () => Array.from(document.querySelectorAll<HTMLElement>('.am-message-notice'))

/** let leave transitions (rAF based in jsdom) finish */
async function flush(ms = 100) {
  await nextTick()
  await vi.advanceTimersByTimeAsync(ms)
}

describe('message', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(async () => {
    message.destroy()
    message.config({
      top: undefined,
      duration: undefined,
      maxCount: undefined,
      getContainer: undefined,
      pauseOnHover: undefined,
      classes: undefined,
      styles: undefined,
    })
    await flush()
    vi.useRealTimers()
  })

  it('opens a message in body and closes it after the duration', async () => {
    const onClose = vi.fn()
    message.info('hello', 2, onClose)
    await nextTick()
    expect(document.querySelector('.am-message')).not.toBeNull()
    expect(notices()).toHaveLength(1)
    expect(notices()[0].classList.contains('am-message-notice-info')).toBe(true)
    expect(notices()[0].querySelector('.am-message-text')!.textContent).toBe('hello')
    expect(notices()[0].querySelector('.am-message-icon')).not.toBeNull()

    await vi.advanceTimersByTimeAsync(1900)
    expect(onClose).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(200)
    expect(onClose).toHaveBeenCalledTimes(1)
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('supports every type, the default duration of 3s and the object form', async () => {
    message.success('s')
    message.error('e')
    message.warning('w')
    message.loading({ content: 'l', class: 'custom', style: { color: 'red' } })
    await nextTick()
    expect(notices().map(n => n.className.match(/am-message-notice-(\w+)/)![1])).toEqual(['success', 'error', 'warning', 'loading'])
    expect(notices()[3].classList.contains('custom')).toBe(true)
    expect(notices()[3].style.color).toBe('red')
    expect(notices()[3].querySelector('.am-spinner.am-spin-icon')).not.toBeNull()
    await vi.advanceTimersByTimeAsync(3000)
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('returns a thenable close handle', async () => {
    const closed = vi.fn()
    const hide = message.loading('loading', 0)
    hide.then(closed)
    await vi.advanceTimersByTimeAsync(10000)
    expect(notices()).toHaveLength(1)
    expect(closed).not.toHaveBeenCalled()
    hide()
    await flush()
    expect(closed).toHaveBeenCalledWith(true)
    expect(notices()).toHaveLength(0)
  })

  it('accepts onClose as the second argument', async () => {
    const onClose = vi.fn()
    message.success('ok', onClose)
    await vi.advanceTimersByTimeAsync(3000)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('updates in place when the key is the same', async () => {
    message.open({ key: 'k', type: 'loading', content: 'loading', duration: 0 })
    await nextTick()
    const el = notices()[0]
    message.open({ key: 'k', type: 'success', content: 'done', duration: 1 })
    await nextTick()
    expect(notices()).toHaveLength(1)
    expect(notices()[0]).toBe(el)
    expect(el.classList.contains('am-message-notice-success')).toBe(true)
    expect(el.querySelector('.am-message-text')!.textContent).toBe('done')
    await vi.advanceTimersByTimeAsync(1000)
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('renders custom icon / vnode content and handles click', async () => {
    const onClick = vi.fn()
    message.open({
      content: () => h('b', { class: 'custom-content' }, 'x'),
      icon: () => h('i', { class: 'custom-icon' }),
      onClick,
    })
    await nextTick()
    expect(document.querySelector('.am-message-text .custom-content')).not.toBeNull()
    expect(document.querySelector('.am-message-icon .custom-icon')).not.toBeNull()
    document.querySelector<HTMLElement>('.am-message-notice-content')!.click()
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('destroy removes one message by key or all of them', async () => {
    message.open({ key: 'a', content: 'a', duration: 0 })
    message.open({ key: 'b', content: 'b', duration: 0 })
    message.open({ key: 'c', content: 'c', duration: 0 })
    message.destroy('b')
    await flush()
    expect(notices().map(n => n.textContent)).toEqual(['a', 'c'])
    message.destroy()
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('config applies top, duration, maxCount and getContainer', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    message.config({ top: 40, duration: 1, maxCount: 2, getContainer: () => container })
    const onClose = vi.fn()
    message.info({ content: '1', onClose })
    message.info('2')
    message.info('3')
    await nextTick()
    const root = container.querySelector<HTMLElement>('.am-message')!
    expect(root).not.toBeNull()
    expect(root.style.getPropertyValue('--am-message-top')).toBe('calc(40 * var(--am-design-unit))')
    expect(onClose).toHaveBeenCalledTimes(1)
    await flush()
    expect(notices().map(n => n.textContent)).toEqual(['2', '3'])
    await vi.advanceTimersByTimeAsync(1000)
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('useMessage renders through the context holder and keeps the provider theme', async () => {
    let api: any
    const Comp = defineComponent({
      setup() {
        const [messageApi, ContextHolder] = message.useMessage({ duration: 1 })
        api = messageApi
        return () => h(ConfigProvider, { theme: { algorithm: 'dark' } }, { default: () => h(ContextHolder) })
      },
    })
    mount(Comp)
    await nextTick()
    const hide = api.success('hook')
    await nextTick()
    expect(document.querySelector('.am-static-holder')).toBeNull()
    expect(document.querySelector('.am-message')!.classList.contains('am-theme-dark')).toBe(true)
    expect(notices()).toHaveLength(1)
    hide()
    await flush()
    expect(notices()).toHaveLength(0)
  })

  it('animates the very first message (the holder is mounted with it)', async () => {
    message.destroy()
    await flush()
    // a fresh static holder: drop the current one
    document.querySelector('.am-message')?.remove()
    message.info('first')
    await nextTick()
    await nextTick()
    expect(notices()).toHaveLength(1)
    expect(notices()[0].classList.contains('am-message-motion-enter-active')).toBe(true)
    message.destroy()
    await flush()
  })

  it('applies semantic classes / styles to every part', async () => {
    message.open({
      type: 'success',
      content: 'semantic',
      class: 'own',
      classes: { root: 'c-root', wrapper: 'c-wrapper', icon: 'c-icon', title: 'c-title' },
      styles: { root: { opacity: 0.9 }, wrapper: { color: 'red' }, icon: { color: 'blue' }, title: { color: 'green' } },
    })
    await nextTick()
    const root = notices()[0]
    expect(root.classList.contains('c-root')).toBe(true)
    expect(root.classList.contains('own')).toBe(true)
    expect(root.style.opacity).toBe('0.9')
    const wrapper = root.querySelector<HTMLElement>('.am-message-notice-content')!
    expect(wrapper.classList.contains('c-wrapper')).toBe(true)
    expect(wrapper.style.color).toBe('red')
    const icon = root.querySelector<HTMLElement>('.am-message-icon')!
    expect(icon.classList.contains('c-icon')).toBe(true)
    expect(icon.style.color).toBe('blue')
    const title = root.querySelector<HTMLElement>('.am-message-text')!
    expect(title.classList.contains('c-title')).toBe(true)
    expect(title.style.color).toBe('green')
  })

  it('merges config level classes / styles with the message ones and supports the function form', async () => {
    message.config({
      classes: { list: 'g-list', wrapper: 'g-wrapper', title: 'g-title' },
      styles: { list: { opacity: 0.5 }, wrapper: { color: 'red', fontWeight: 600 } },
    })
    message.open({
      type: 'error',
      content: 'merged',
      classes: ({ props }) => ({ wrapper: `m-${props.type}` }),
      styles: ({ props }) => ({ wrapper: { color: props.type === 'error' ? 'blue' : 'green' } }),
    })
    await nextTick()
    const list = document.querySelector<HTMLElement>('.am-message')!
    expect(list.classList.contains('g-list')).toBe(true)
    expect(list.style.opacity).toBe('0.5')
    const wrapper = document.querySelector<HTMLElement>('.am-message-notice-content')!
    expect(wrapper.classList.contains('g-wrapper')).toBe(true)
    expect(wrapper.classList.contains('m-error')).toBe(true)
    expect(wrapper.style.color).toBe('blue')
    expect(wrapper.style.fontWeight).toBe('600')
    expect(document.querySelector('.am-message-text')!.classList.contains('g-title')).toBe(true)
  })

  it('pauses the timer while the message is touched', async () => {
    const onClose = vi.fn()
    message.info({ content: 'hold', duration: 2, onClose })
    await nextTick()
    const wrapper = document.querySelector<HTMLElement>('.am-message-notice-content')!
    await vi.advanceTimersByTimeAsync(1500)
    wrapper.dispatchEvent(new Event('touchstart'))
    await vi.advanceTimersByTimeAsync(5000)
    expect(onClose).not.toHaveBeenCalled()
    expect(notices()).toHaveLength(1)
    wrapper.dispatchEvent(new Event('touchend'))
    // the emulated mouse event of the tap must not pause it again
    wrapper.dispatchEvent(new Event('mouseenter'))
    await vi.advanceTimersByTimeAsync(400)
    expect(onClose).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(200)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('pauses on mouse hover and resumes on leave', async () => {
    const onClose = vi.fn()
    message.info({ content: 'hover', duration: 1, onClose })
    await nextTick()
    const wrapper = document.querySelector<HTMLElement>('.am-message-notice-content')!
    await vi.advanceTimersByTimeAsync(2000 - 1500)
    wrapper.dispatchEvent(new Event('mouseenter'))
    await vi.advanceTimersByTimeAsync(3000)
    expect(onClose).not.toHaveBeenCalled()
    wrapper.dispatchEvent(new Event('mouseleave'))
    await vi.advanceTimersByTimeAsync(500)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('pauseOnHover: false keeps the timer running (message and config level)', async () => {
    const onClose = vi.fn()
    message.info({ content: 'a', duration: 1, pauseOnHover: false, onClose })
    await nextTick()
    document.querySelector<HTMLElement>('.am-message-notice-content')!.dispatchEvent(new Event('touchstart'))
    await vi.advanceTimersByTimeAsync(1000)
    expect(onClose).toHaveBeenCalledTimes(1)
    await flush()

    message.config({ pauseOnHover: false })
    message.info({ content: 'b', duration: 1, onClose })
    await nextTick()
    document.querySelector<HTMLElement>('.am-message-notice-content')!.dispatchEvent(new Event('touchstart'))
    await vi.advanceTimersByTimeAsync(1000)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('a held message can still be closed by hand', async () => {
    const closed = vi.fn()
    const onClose = vi.fn()
    const hide = message.open({ key: 'held', content: 'held', duration: 1, onClose })
    hide.then(closed)
    await nextTick()
    const wrapper = document.querySelector<HTMLElement>('.am-message-notice-content')!
    wrapper.dispatchEvent(new Event('touchstart'))
    await vi.advanceTimersByTimeAsync(3000)
    expect(notices()).toHaveLength(1)
    hide()
    await flush()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(closed).toHaveBeenCalledWith(true)
    expect(notices()).toHaveLength(0)
    // releasing a message that is gone is a no-op
    wrapper.dispatchEvent(new Event('touchend'))
    await vi.advanceTimersByTimeAsync(3000)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('an update by key keeps a held message paused and restarts the timer on release', async () => {
    const onClose = vi.fn()
    message.open({ key: 'held', content: 'held', duration: 1 })
    await nextTick()
    const wrapper = document.querySelector<HTMLElement>('.am-message-notice-content')!
    wrapper.dispatchEvent(new Event('touchstart'))
    message.open({ key: 'held', content: 'updated', duration: 1, onClose })
    await vi.advanceTimersByTimeAsync(3000)
    expect(notices().map(n => n.textContent)).toEqual(['updated'])
    wrapper.dispatchEvent(new Event('touchend'))
    await vi.advanceTimersByTimeAsync(900)
    expect(onClose).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(onClose).toHaveBeenCalledTimes(1)

    // an update that turns pauseOnHover off runs its timer even while touched
    message.open({ key: 'k2', content: 'a', duration: 1 })
    await nextTick()
    const second = document.querySelector<HTMLElement>('.am-message-notice-content')!
    second.dispatchEvent(new Event('touchstart'))
    message.open({ key: 'k2', content: 'b', duration: 1, pauseOnHover: false, onClose })
    await vi.advanceTimersByTimeAsync(1000)
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('useMessage is a named export and accepts a ref config', async () => {
    expect(useMessage).toBe(message.useMessage)
    const config = ref<any>({ top: 20, duration: 1, classes: { list: 'r-list' } })
    let api: any
    const Comp = defineComponent({
      setup() {
        const [messageApi, ContextHolder] = useMessage(config)
        api = messageApi
        return () => h(ContextHolder)
      },
    })
    mount(Comp)
    await nextTick()
    api.info('one')
    await nextTick()
    const root = document.querySelector<HTMLElement>('.am-message')!
    expect(root.classList.contains('r-list')).toBe(true)
    expect(root.style.getPropertyValue('--am-message-top')).toBe('calc(20 * var(--am-design-unit))')
    await vi.advanceTimersByTimeAsync(1000)
    await flush()
    expect(notices()).toHaveLength(0)

    config.value = { top: 60, duration: 5, maxCount: 1 }
    await nextTick()
    expect(root.style.getPropertyValue('--am-message-top')).toBe('calc(60 * var(--am-design-unit))')
    expect(root.classList.contains('r-list')).toBe(false)
    api.info('two')
    api.info('three')
    await vi.advanceTimersByTimeAsync(4000)
    await flush()
    expect(notices().map(n => n.textContent)).toEqual(['three'])
    await vi.advanceTimersByTimeAsync(1000)
    await flush()
    expect(notices()).toHaveLength(0)
  })
})
