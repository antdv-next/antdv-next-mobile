import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Image, { ImagePreviewGroup } from '..'
import ConfigProvider from '../../config-provider'
import enUS from '../../locale/en_US'

const q = (selector: string) => document.body.querySelector<HTMLElement>(selector)
const qa = (selector: string) => Array.from(document.body.querySelectorAll<HTMLElement>(selector))

describe('Image', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders img with size, fit, radius and the default placeholder while loading', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', alt: 'alt text', width: 100, height: '5rem', fit: 'cover', position: 'top', radius: 8 },
    })
    expect(wrapper.classes()).toContain('am-image')
    expect(wrapper.attributes('style')).toContain('width: calc(100 * var(--am-design-unit))')
    expect(wrapper.attributes('style')).toContain('height: 5rem')
    expect(wrapper.attributes('style')).toContain('border-radius: calc(8 * var(--am-design-unit))')
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('a.png')
    expect(img.attributes('alt')).toBe('alt text')
    expect(img.attributes('style')).toContain('object-fit: cover')
    expect(img.attributes('style')).toContain('object-position: top')
    expect(wrapper.find('.am-image-placeholder .anticon').exists()).toBe(true)

    await img.trigger('load')
    expect(wrapper.emitted('load')).toHaveLength(1)
    expect(wrapper.find('.am-image-placeholder').exists()).toBe(false)
  })

  it('placeholder: false hides it, prop renders custom node, slot wins over prop', () => {
    expect(mount(Image, { props: { src: 'a.png', placeholder: false } }).find('.am-image-placeholder').exists()).toBe(false)
    const byProp = mount(Image, { props: { src: 'a.png', placeholder: () => h('i', { class: 'prop-holder' }) } })
    expect(byProp.find('.prop-holder').exists()).toBe(true)
    const bySlot = mount(Image, {
      props: { src: 'a.png', placeholder: () => h('i', { class: 'prop-holder' }) },
      slots: { placeholder: () => h('i', { class: 'slot-holder' }) },
    })
    expect(bySlot.find('.slot-holder').exists()).toBe(true)
    expect(bySlot.find('.prop-holder').exists()).toBe(false)
  })

  it('shows the localized error state and emits error', async () => {
    const wrapper = mount(ConfigProvider, {
      props: { locale: enUS },
      slots: { default: () => h(Image, { src: 'broken.png' }) },
    })
    await wrapper.find('img').trigger('error')
    const image = wrapper.findComponent(Image)
    expect(image.emitted('error')).toHaveLength(1)
    expect(image.classes()).toContain('am-image-error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.am-image-placeholder-text').text()).toBe(enUS.Image.loadFailed)
  })

  it('falls back to the fallback image, then to the fallback slot', async () => {
    const wrapper = mount(Image, {
      props: { src: 'broken.png', fallback: 'fallback.png' },
      slots: { fallback: () => h('i', { class: 'custom-error' }) },
    })
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').attributes('src')).toBe('fallback.png')
    expect(wrapper.emitted('error')).toHaveLength(1)
    await wrapper.find('img').trigger('load')
    expect(wrapper.emitted('load')).toBeUndefined()

    await wrapper.setProps({ src: 'broken-2.png' })
    expect(wrapper.find('img').attributes('src')).toBe('broken-2.png')
    await wrapper.find('img').trigger('error')
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('.custom-error').exists()).toBe(true)
    expect(wrapper.emitted('error')).toHaveLength(2)
  })

  it('lazy loads when the image enters the viewport', async () => {
    let callback: (entries: any[]) => void = () => {}
    const disconnect = vi.fn()
    vi.stubGlobal('IntersectionObserver', class {
      constructor(cb: any) {
        callback = cb
      }

      observe() {}
      disconnect = disconnect
    })
    const wrapper = mount(Image, { props: { src: 'a.png', lazy: true } })
    await nextTick()
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.am-image-placeholder').exists()).toBe(true)
    callback([{ isIntersecting: false }])
    await nextTick()
    expect(wrapper.find('img').exists()).toBe(false)
    callback([{ isIntersecting: true }])
    await nextTick()
    expect(wrapper.find('img').attributes('src')).toBe('a.png')
    expect(disconnect).toHaveBeenCalled()
  })

  it('passes attrs, round, rootClass, classes and styles', () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', round: true, rootClass: 'root-cls', classes: { image: 'img-cls', placeholder: 'ph-cls' }, styles: { image: { opacity: 0.5 } } },
      attrs: { 'class': 'custom', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls', 'am-image-round']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('img').classes()).toContain('img-cls')
    expect(wrapper.find('img').attributes('style')).toContain('opacity: 0.5')
    expect(wrapper.find('.am-image-placeholder').classes()).toContain('ph-cls')
  })

  it('does not preview by default, emits click', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(wrapper.classes()).not.toContain('am-image-previewable')
    expect(q('.am-image-preview')).toBeNull()
  })

  it('preview opens the viewer on tap and emits openChange', async () => {
    const wrapper = mount(Image, { props: { src: 'thumb.png', preview: { src: 'origin.png', closable: true, maxScale: 5 } } })
    expect(wrapper.classes()).toContain('am-image-previewable')
    await wrapper.trigger('click')
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
    expect(q('.am-image-preview-img')!.getAttribute('src')).toBe('origin.png')
    expect(q('.am-image-preview-index')).toBeNull()
    q('.am-image-preview-close')!.click()
    await nextTick()
    expect(wrapper.emitted('openChange')![1]).toEqual([false])
  })

  it('gives the preview image the native attributes and the fallback of the thumbnail', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', alt: 'pic', preview: true, fallback: 'fallback.png', crossorigin: 'anonymous', referrerpolicy: 'no-referrer', srcset: 'a@2x.png 2x', sizes: '100vw' },
    })
    await wrapper.trigger('click')
    const img = q('.am-image-preview-img')!
    expect(img.getAttribute('alt')).toBe('pic')
    expect(img.getAttribute('crossorigin')).toBe('anonymous')
    expect(img.getAttribute('referrerpolicy')).toBe('no-referrer')
    expect(img.getAttribute('srcset')).toBe('a@2x.png 2x')
    expect(img.getAttribute('sizes')).toBe('100vw')
    img.dispatchEvent(new Event('error'))
    await nextTick()
    expect(img.getAttribute('src')).toBe('fallback.png')
    expect(img.getAttribute('srcset')).toBeNull()
    // the failing preview image does not touch the thumbnail
    expect(wrapper.emitted('error')).toBeUndefined()
  })

  it('preview.src keeps crossorigin / referrerpolicy but drops the srcset of the thumbnail', async () => {
    const wrapper = mount(Image, {
      props: { src: 'thumb.png', preview: { src: 'origin.png' }, crossorigin: 'anonymous', srcset: 'thumb@2x.png 2x', sizes: '100vw' },
    })
    await wrapper.trigger('click')
    const img = q('.am-image-preview-img')!
    expect(img.getAttribute('src')).toBe('origin.png')
    expect(img.getAttribute('crossorigin')).toBe('anonymous')
    expect(img.getAttribute('srcset')).toBeNull()
    expect(img.getAttribute('sizes')).toBeNull()
  })

  it('passes preview.maxScale / minScale straight to the viewer', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', preview: { maxScale: 5, minScale: 0.5 } } })
    await wrapper.trigger('click')
    const viewer = wrapper.findComponent({ name: 'AmImagePreview' })
    expect(viewer.props('maxScale')).toBe(5)
    expect(viewer.props('minScale')).toBe(0.5)
    expect(viewer.props('maxZoom')).toBeUndefined()
  })

  it('puts the native img attributes on the img element', () => {
    const wrapper = mount(Image, {
      props: {
        src: 'a.png',
        srcset: 'a.png 1x, a@2x.png 2x',
        sizes: '100vw',
        decoding: 'async',
        loading: 'lazy',
        fetchpriority: 'high',
        usemap: '#map',
        crossorigin: 'anonymous',
        referrerpolicy: 'no-referrer',
      },
    })
    const img = wrapper.find('img')
    expect(img.attributes('srcset')).toBe('a.png 1x, a@2x.png 2x')
    expect(img.attributes('sizes')).toBe('100vw')
    expect(img.attributes('decoding')).toBe('async')
    expect(img.attributes('loading')).toBe('lazy')
    expect(img.attributes('fetchpriority')).toBe('high')
    expect(img.attributes('usemap')).toBe('#map')
    expect(img.attributes('crossorigin')).toBe('anonymous')
    expect(img.attributes('referrerpolicy')).toBe('no-referrer')
    // not duplicated on the root
    expect(wrapper.attributes('srcset')).toBeUndefined()
  })

  it('drops srcset / sizes while the fallback is shown and retries when srcset changes', async () => {
    const wrapper = mount(Image, {
      props: { src: 'a.png', srcset: 'a@2x.png 2x', sizes: '100vw', fallback: 'fallback.png' },
    })
    await wrapper.find('img').trigger('error')
    let img = wrapper.find('img')
    expect(img.attributes('src')).toBe('fallback.png')
    expect(img.attributes('srcset')).toBeUndefined()
    expect(img.attributes('sizes')).toBeUndefined()

    await img.trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    await wrapper.setProps({ srcset: 'b@2x.png 2x' })
    img = wrapper.find('img')
    expect(img.attributes('src')).toBe('a.png')
    expect(img.attributes('srcset')).toBe('b@2x.png 2x')
    expect(img.attributes('sizes')).toBe('100vw')
  })

  it('forwards classes.popup / styles.popup to the preview layer', async () => {
    const wrapper = mount(Image, {
      props: {
        src: 'a.png',
        preview: true,
        classes: { popup: { root: 'popup-root', image: 'popup-image' } },
        styles: { popup: { root: { opacity: 0.9 } } },
      },
    })
    await wrapper.trigger('click')
    const root = q('.am-image-preview')!
    expect(root.classList.contains('popup-root')).toBe(true)
    expect(root.getAttribute('style')).toContain('opacity: 0.9')
    expect(q('.am-image-preview-image')!.classList.contains('popup-image')).toBe(true)
    expect(wrapper.classes()).not.toContain('popup-root')
  })

  it('re-emits afterOpenChange of the preview', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', preview: true } })
    await wrapper.trigger('click')
    wrapper.findComponent({ name: 'AmImagePreview' }).vm.$emit('afterOpenChange', true)
    expect(wrapper.emitted('afterOpenChange')![0]).toEqual([true])
  })

  it('preview.open controls the viewer', async () => {
    const wrapper = mount(Image, { props: { src: 'a.png', preview: { open: true } } })
    await nextTick()
    expect(q('.am-image-preview')).not.toBeNull()
    await wrapper.setProps({ preview: { open: false } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('openChange')![0]).toEqual([true])
  })
})

describe('ImagePreviewGroup', () => {
  it('is exposed as Image.PreviewGroup', () => {
    expect(Image.PreviewGroup).toBe(ImagePreviewGroup)
  })

  it('collects child images and opens the tapped one', async () => {
    const wrapper = mount(ImagePreviewGroup, {
      slots: {
        default: () => [
          h(Image, { src: 'a.png' }),
          h(Image, { src: 'b.png', preview: false }),
          h(Image, { src: 'c-thumb.png', preview: { src: 'c.png' } }),
        ],
      },
    })
    await nextTick()
    const images = wrapper.findAll('.am-image')
    expect(images[0].classes()).toContain('am-image-previewable')
    expect(images[1].classes()).not.toContain('am-image-previewable')

    await images[1].trigger('click')
    expect(q('.am-image-preview')).toBeNull()

    await images[2].trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([1, 0])
    expect(wrapper.emitted('openChange')![0]).toEqual([true, { current: 1 }])
    expect(qa('.am-image-preview-img').map(el => el.getAttribute('src'))).toEqual(['a.png', 'c.png'])
    expect(q('.am-image-preview-index')!.textContent!.trim()).toBe('2 / 2')
  })

  it('uses items when provided and supports controlled preview', async () => {
    const wrapper = mount(ImagePreviewGroup, {
      props: { items: ['1.png', { src: '2.png', alt: 'two' }, '3.png'], preview: { current: 2, showIndex: false } },
      slots: { default: () => h(Image, { src: '1.png' }) },
    })
    await nextTick()
    await wrapper.find('.am-image').trigger('click')
    expect(wrapper.emitted('change')![0]).toEqual([0, 2])
    expect(wrapper.emitted('openChange')![0]).toEqual([true, { current: 0 }])
    expect(qa('.am-image-preview-img')).toHaveLength(3)
    expect(q('.am-image-preview-index')).toBeNull()

    await wrapper.setProps({ preview: { open: false } })
    expect(q('.am-image-preview:not(.am-fade-leave-active)')).toBeNull()
  })

  it('preview={false} disables the preview of every child and provides the fallback', async () => {
    const wrapper = mount(ImagePreviewGroup, {
      props: { preview: false, fallback: 'group-fallback.png' },
      slots: { default: () => h(Image, { src: 'a.png' }) },
    })
    await nextTick()
    await wrapper.find('.am-image').trigger('click')
    expect(q('.am-image-preview')).toBeNull()
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').attributes('src')).toBe('group-fallback.png')
  })

  it('registers the native attributes of its images and uses the group fallback in the preview', async () => {
    const wrapper = mount(ImagePreviewGroup, {
      props: { fallback: 'group-fallback.png', preview: { maxScale: 6, minScale: 0.4 } },
      slots: {
        default: () => [
          h(Image, { src: 'a.png', crossorigin: 'use-credentials', referrerpolicy: 'origin', srcset: 'a@2x.png 2x', sizes: '50vw' }),
          h(Image, { src: 'b.png' }),
        ],
      },
    })
    await nextTick()
    await wrapper.findAll('.am-image')[0].trigger('click')
    const [first, second] = qa('.am-image-preview-img')
    expect(first.getAttribute('crossorigin')).toBe('use-credentials')
    expect(first.getAttribute('referrerpolicy')).toBe('origin')
    expect(first.getAttribute('srcset')).toBe('a@2x.png 2x')
    expect(first.getAttribute('sizes')).toBe('50vw')
    expect(second.getAttribute('crossorigin')).toBeNull()
    second.dispatchEvent(new Event('error'))
    await nextTick()
    expect(second.getAttribute('src')).toBe('group-fallback.png')
    const viewer = wrapper.findComponent({ name: 'AmImagePreview' })
    expect(viewer.props('maxScale')).toBe(6)
    expect(viewer.props('minScale')).toBe(0.4)
  })

  it('forwards classes.popup / styles.popup and re-emits afterOpenChange', async () => {
    const wrapper = mount(ImagePreviewGroup, {
      props: {
        items: ['1.png', '2.png'],
        preview: { open: true },
        classes: { popup: { root: 'popup-root', index: 'popup-index' } },
        styles: { popup: { index: { opacity: 0.5 } } },
      },
    })
    await nextTick()
    expect(q('.am-image-preview')!.classList.contains('popup-root')).toBe(true)
    const index = q('.am-image-preview-index')!
    expect(index.classList.contains('popup-index')).toBe(true)
    expect(index.getAttribute('style')).toContain('opacity: 0.5')
    wrapper.findComponent({ name: 'AmImagePreview' }).vm.$emit('afterOpenChange', false)
    expect(wrapper.emitted('afterOpenChange')![0]).toEqual([false])
  })

  it('countRender: preview.countRender gets (current, total) starting at 1, the slot wins', async () => {
    const countRender = vi.fn((current: number, total: number) => h('i', { class: 'prop-count' }, `${current} of ${total}`))
    const byProp = mount(ImagePreviewGroup, {
      props: { items: ['1.png', '2.png', '3.png'], preview: { open: true, current: 1, countRender } },
    })
    await nextTick()
    expect(countRender).toHaveBeenCalledWith(2, 3)
    expect(q('.am-image-preview-index .prop-count')!.textContent).toBe('2 of 3')
    // not passed down as an attribute of the preview layer
    expect(q('.am-image-preview')!.getAttribute('countrender')).toBeNull()
    byProp.unmount()

    mount(ImagePreviewGroup, {
      props: { items: ['1.png', '2.png', '3.png'], preview: { open: true, current: 2, countRender } },
      slots: { countRender: ({ current, total }: { current: number, total: number }) => h('i', { class: 'slot-count' }, `${current}-${total}`) },
    })
    await nextTick()
    expect(q('.am-image-preview-index .slot-count')!.textContent).toBe('3-3')
    expect(q('.am-image-preview-index .prop-count')).toBeNull()
  })

  it('unregisters removed images', async () => {
    const wrapper = mount({
      components: { ImagePreviewGroup, Image },
      data: () => ({ list: ['a.png', 'b.png', 'c.png'] }),
      template: `<ImagePreviewGroup><Image v-for="src in list" :key="src" :src="src" /></ImagePreviewGroup>`,
    })
    await nextTick()
    await wrapper.setData({ list: ['a.png', 'c.png'] })
    await wrapper.findAll('.am-image')[1].trigger('click')
    expect(qa('.am-image-preview-img').map(el => el.getAttribute('src'))).toEqual(['a.png', 'c.png'])
  })
})
