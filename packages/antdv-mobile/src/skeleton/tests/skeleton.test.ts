import type { SkeletonRef } from '..'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Skeleton, { SkeletonAvatar, SkeletonButton, SkeletonImage, SkeletonInput, SkeletonNode } from '..'
import ConfigProvider from '../../config-provider'

describe('Skeleton', () => {
  it('renders title and three paragraph rows by default', () => {
    const wrapper = mount(Skeleton)
    expect(wrapper.classes()).toContain('am-skeleton')
    expect(wrapper.find('.am-skeleton-header').exists()).toBe(false)
    expect(wrapper.find('.am-skeleton-title').attributes('style')).toContain('width: 38%')
    const rows = wrapper.findAll('.am-skeleton-paragraph > li')
    expect(rows).toHaveLength(3)
    expect(rows[2]!.attributes('style')).toContain('width: 61%')
    expect(rows[0]!.attributes('style')).toBeUndefined()
  })

  it('renders avatar with PC defaults', () => {
    const wrapper = mount(Skeleton, { props: { avatar: true } })
    expect(wrapper.classes()).toContain('am-skeleton-with-avatar')
    const avatar = wrapper.find('.am-skeleton-avatar')
    expect(avatar.classes()).toEqual(expect.arrayContaining(['am-skeleton-avatar-circle', 'am-skeleton-avatar-lg']))
    expect(wrapper.find('.am-skeleton-title').attributes('style')).toContain('width: 50%')
    expect(wrapper.findAll('.am-skeleton-paragraph > li')).toHaveLength(2)

    const square = mount(Skeleton, { props: { avatar: true, paragraph: false } })
    expect(square.find('.am-skeleton-avatar').classes()).toContain('am-skeleton-avatar-square')
    expect(square.find('.am-skeleton-paragraph').exists()).toBe(false)
  })

  it('supports avatar / title / paragraph config', () => {
    const wrapper = mount(Skeleton, {
      props: {
        avatar: { size: 32, shape: 'square' },
        title: { width: 120 },
        paragraph: { rows: 4, width: ['100%', 80, '50%'] },
      },
    })
    expect(wrapper.find('.am-skeleton-avatar').attributes('style')).toContain('width: calc(32 * var(--am-design-unit))')
    expect(wrapper.find('.am-skeleton-avatar').classes()).toContain('am-skeleton-avatar-square')
    expect(wrapper.find('.am-skeleton-title').attributes('style')).toContain('width: calc(120 * var(--am-design-unit))')
    const rows = wrapper.findAll('.am-skeleton-paragraph > li')
    expect(rows).toHaveLength(4)
    expect(rows[1]!.attributes('style')).toContain('width: calc(80 * var(--am-design-unit))')
    expect(rows[3]!.attributes('style')).toBeUndefined()
  })

  it('hides title', () => {
    const wrapper = mount(Skeleton, { props: { title: false } })
    expect(wrapper.find('.am-skeleton-title').exists()).toBe(false)
    expect(wrapper.findAll('.am-skeleton-paragraph > li')).toHaveLength(2)
  })

  it('applies active and round', () => {
    const wrapper = mount(Skeleton, { props: { active: true, round: true } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-skeleton-active', 'am-skeleton-round']))
  })

  it('renders the default slot when loading is false', async () => {
    const wrapper = mount(Skeleton, {
      props: { loading: true },
      slots: { default: () => h('p', { class: 'real' }, 'content') },
    })
    expect(wrapper.find('.am-skeleton').exists()).toBe(true)
    expect(wrapper.find('.real').exists()).toBe(false)
    await wrapper.setProps({ loading: false })
    expect(wrapper.find('.am-skeleton').exists()).toBe(false)
    expect(wrapper.find('.real').text()).toBe('content')
  })

  it('passes attrs, rootClass, classes and styles', () => {
    const wrapper = mount(Skeleton, {
      props: {
        avatar: true,
        rootClass: 'root-cls',
        classes: { root: 'sem-root', header: 'h', section: 's', avatar: 'a', title: 't', paragraph: 'p' },
        styles: { title: { height: '20px' } },
      },
      attrs: { 'class': 'custom', 'style': 'margin: 1px', 'data-id': 'x' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'root-cls', 'sem-root']))
    expect(wrapper.attributes('style')).toContain('margin: 1px')
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.find('.am-skeleton-header').classes()).toContain('h')
    expect(wrapper.find('.am-skeleton-section').classes()).toContain('s')
    expect(wrapper.find('.am-skeleton-avatar').classes()).toContain('a')
    expect(wrapper.find('.am-skeleton-title').classes()).toContain('t')
    expect(wrapper.find('.am-skeleton-title').attributes('style')).toContain('height: 20px')
    expect(wrapper.find('.am-skeleton-paragraph').classes()).toContain('p')
  })

  it('exposes static sub components', () => {
    expect(Skeleton.Button).toBe(SkeletonButton)
    expect(Skeleton.Avatar).toBe(SkeletonAvatar)
    expect(Skeleton.Input).toBe(SkeletonInput)
    expect(Skeleton.Image).toBe(SkeletonImage)
    expect(Skeleton.Node).toBe(SkeletonNode)
  })

  it('exposes nativeElement, null when loading is false', async () => {
    const wrapper = mount(Skeleton, { slots: { default: () => h('p', 'content') } })
    const vm = wrapper.vm as unknown as SkeletonRef
    expect(vm.nativeElement).toBe(wrapper.element)
    expect(vm.nativeElement?.classList.contains('am-skeleton')).toBe(true)
    await wrapper.setProps({ loading: false })
    expect(vm.nativeElement).toBeNull()
    await wrapper.setProps({ loading: true })
    expect(vm.nativeElement).toBe(wrapper.element)
  })
})

describe('Skeleton elements', () => {
  it('button: shape / size / block / active', () => {
    const wrapper = mount(SkeletonButton, { props: { shape: 'round', size: 'small', block: true, active: true } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-skeleton', 'am-skeleton-element', 'am-skeleton-block', 'am-skeleton-active']))
    expect(wrapper.find('.am-skeleton-button').classes()).toEqual(expect.arrayContaining(['am-skeleton-button-round', 'am-skeleton-button-sm']))
  })

  it('button / input follow ConfigProvider componentSize', () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentSize: 'large' },
      slots: { default: () => [h(SkeletonButton), h(SkeletonInput)] },
    })
    expect(wrapper.find('.am-skeleton-button').classes()).toContain('am-skeleton-button-lg')
    expect(wrapper.find('.am-skeleton-input').classes()).toContain('am-skeleton-input-lg')
  })

  it('avatar: numeric size and shape', () => {
    const wrapper = mount(SkeletonAvatar, { props: { size: 20, shape: 'square' } })
    const avatar = wrapper.find('.am-skeleton-avatar')
    expect(avatar.classes()).toContain('am-skeleton-avatar-square')
    expect(avatar.attributes('style')).toContain('height: calc(20 * var(--am-design-unit))')
  })

  it('avatar follows ConfigProvider componentSize unless size is given', () => {
    const wrapper = mount(ConfigProvider, {
      props: { componentSize: 'small' },
      slots: {
        default: () => [
          h(SkeletonAvatar, { class: 'ctx' }),
          h(SkeletonAvatar, { class: 'own', size: 'large' }),
          h(SkeletonAvatar, { class: 'num', size: 20 }),
        ],
      },
    })
    expect(wrapper.find('.ctx .am-skeleton-avatar').classes()).toContain('am-skeleton-avatar-sm')
    expect(wrapper.find('.own .am-skeleton-avatar').classes()).toContain('am-skeleton-avatar-lg')
    expect(wrapper.find('.own .am-skeleton-avatar').classes()).not.toContain('am-skeleton-avatar-sm')
    const num = wrapper.find('.num .am-skeleton-avatar')
    expect(num.classes()).not.toContain('am-skeleton-avatar-sm')
    expect(num.attributes('style')).toContain('width: calc(20 * var(--am-design-unit))')
  })

  it('avatar keeps the middle size without ConfigProvider', () => {
    const avatar = mount(SkeletonAvatar).find('.am-skeleton-avatar')
    expect(avatar.classes()).not.toContain('am-skeleton-avatar-sm')
    expect(avatar.classes()).not.toContain('am-skeleton-avatar-lg')
  })

  it('node: default slot, active, attrs and semantic classes / styles', () => {
    const wrapper = mount(SkeletonNode, {
      props: {
        active: true,
        rootClass: 'r',
        classes: { root: 'sem-root', content: 'sem-content' },
        styles: { root: { margin: '1px' }, content: { width: '160px' } },
      },
      attrs: { 'class': 'custom', 'data-id': 'x' },
      slots: { default: () => h('i', { class: 'inner' }, 'play') },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['am-skeleton', 'am-skeleton-element', 'am-skeleton-active', 'custom', 'r', 'sem-root']))
    expect(wrapper.attributes('data-id')).toBe('x')
    expect(wrapper.attributes('style')).toContain('margin: 1px')
    const node = wrapper.find('.am-skeleton-node')
    expect(node.classes()).toContain('sem-content')
    expect(node.attributes('style')).toContain('width: 160px')
    expect(node.find('.inner').text()).toBe('play')
    expect(mount(SkeletonNode).classes()).not.toContain('am-skeleton-active')
  })

  it('image: size and semantic classes', () => {
    const wrapper = mount(SkeletonImage, {
      props: { size: [120, 80], classes: { content: 'img' }, rootClass: 'r' },
      attrs: { class: 'custom' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['custom', 'r']))
    const image = wrapper.find('.am-skeleton-image')
    expect(image.classes()).toContain('img')
    expect(image.attributes('style')).toContain('width: calc(120 * var(--am-design-unit))')
    expect(image.attributes('style')).toContain('height: calc(80 * var(--am-design-unit))')
  })
})
