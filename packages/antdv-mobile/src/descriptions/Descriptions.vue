<script setup lang="ts">
import type { VueNode } from '../_util/type'
import type { DescriptionsItemType, DescriptionsProps, DescriptionsRenderItem, DescriptionsRenderParams, DescriptionsSlots } from './interface'
import { camelize, computed, isVNode, shallowRef } from 'vue'
import { clamp, isRenderable } from '../_util'
import RenderNode from '../_util/RenderNode'
import { flattenChildren } from '../_util/vnode'
import { useSize } from '../config-provider/context'
import DescriptionsItem from './DescriptionsItem.vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmDescriptions', inheritAttrs: false })

const props = withDefaults(defineProps<DescriptionsProps>(), {
  column: 1,
  layout: 'horizontal',
  colon: true,
  contentAlign: 'start',
})
const slots = defineSlots<DescriptionsSlots>()

interface InternalItem {
  key: string | number
  item: DescriptionsItemType
  index: number
  content: VueNode
  span: number
  /** `false`: no label at all, the label cell (and its colon) is dropped unless bordered */
  hasLabel: boolean
}

const rootRef = shallowRef<HTMLDivElement>()

const size = useSize(() => props.size)

const hasTitle = computed(() => !!slots.title || isRenderable(props.title))
const hasExtra = computed(() => !!slots.extra || isRenderable(props.extra))

const mergedColumn = computed(() => {
  const column = Math.floor(Number(props.column))
  return column >= 1 ? column : 1
})

/** Reads the `Descriptions.Item` children of the default slot as items (PC template authoring). */
function resolveSlotItems(): DescriptionsItemType[] {
  const list: DescriptionsItemType[] = []
  flattenChildren(slots.default?.()).forEach((child) => {
    if (!isVNode(child) || child.type !== DescriptionsItem)
      return
    const item: Record<string, any> = {}
    Object.keys(child.props ?? {}).forEach((name) => {
      item[camelize(name)] = child.props![name]
    })
    // slots object (templates), or plain children (`h(Descriptions.Item, props, 'text' | [nodes])`, JSX)
    const raw = child.children
    const children = (raw && typeof raw === 'object' && !Array.isArray(raw)
      ? raw
      : isRenderable(raw) ? { default: typeof raw === 'function' ? raw : () => raw } : {}) as Record<string, any>
    list.push({
      key: child.key ?? undefined,
      span: item.span,
      class: item.class,
      style: item.style,
      classes: item.classes,
      styles: item.styles,
      label: children.label ?? item.label,
      content: children.content ?? children.default ?? item.content,
    } as DescriptionsItemType)
  })
  return list
}

/**
 * Resolves every item's span so that each row is completely filled (needed by the bordered grid).
 * Called while rendering (not a computed) because the items may come from the default slot.
 */
function resolveItems(): InternalItem[] {
  const column = mergedColumn.value
  const customLabel = !!slots.labelRender || !!props.labelRender
  const list: InternalItem[] = []
  let rest = column

  const fillPrevious = () => {
    const last = list[list.length - 1]
    if (last && rest > 0 && rest < column)
      last.span += rest
    rest = column
  }

  ;(props.items ?? resolveSlotItems()).forEach((item, index) => {
    let span: number
    if (item.span === 'filled') {
      span = rest
    }
    else {
      span = clamp(Math.floor(Number(item.span)) || 1, 1, column)
      if (span > rest) {
        fillPrevious()
      }
    }
    list.push({
      key: item.key ?? index,
      item,
      index,
      content: isRenderable(item.content) ? item.content : item.children,
      span,
      hasLabel: customLabel || isRenderable(item.label),
    })
    rest -= span
    if (rest <= 0)
      rest = column
  })
  fillPrevious()
  return list
}

/**
 * `labelRender` / `contentRender` props: like PC (`render(params) ?? value`), `undefined` / `null`
 * keeps the original label / content, so a render can customise some items only.
 * Anything else is rendered as is: `''` still empties the cell, as in 0.2.0.
 */
function renderCell(render: DescriptionsRenderItem | undefined, params: DescriptionsRenderParams) {
  if (render) {
    const result = render(params)
    if (result !== undefined && result !== null)
      return result
  }
  const { value } = params
  if (typeof value === 'function')
    return value()
  return typeof value === 'boolean' ? null : value
}

defineExpose({
  /** the root element */
  nativeElement: rootRef,
})

const classNames = computed(() => [
  'am-descriptions',
  `am-descriptions-${props.layout}`,
  {
    'am-descriptions-bordered': props.bordered,
    'am-descriptions-sm': size.value === 'small',
    'am-descriptions-lg': size.value === 'large',
    'am-descriptions-content-end': props.contentAlign === 'end' && props.layout === 'horizontal',
  },
  props.rootClass,
  props.classes?.root,
])
</script>

<template>
  <div v-bind="$attrs" ref="rootRef" :class="classNames" :style="styles?.root">
    <div v-if="hasTitle || hasExtra" class="am-descriptions-header" :class="classes?.header" :style="styles?.header">
      <div v-if="hasTitle" class="am-descriptions-title" :class="classes?.title" :style="styles?.title">
        <slot name="title">
          <RenderNode :node="title" />
        </slot>
      </div>
      <div v-if="hasExtra" class="am-descriptions-extra" :class="classes?.extra" :style="styles?.extra">
        <slot name="extra">
          <RenderNode :node="extra" />
        </slot>
      </div>
    </div>
    <div class="am-descriptions-view" :style="{ gridTemplateColumns: `repeat(${mergedColumn}, minmax(0, 1fr))` }">
      <div
        v-for="node in resolveItems()"
        :key="node.key"
        class="am-descriptions-item"
        :class="node.item.class"
        :style="[{ gridColumn: `span ${node.span}` }, node.item.style]"
      >
        <span
          v-if="node.hasLabel || bordered"
          class="am-descriptions-item-label"
          :class="[{ 'am-descriptions-item-no-colon': !colon }, classes?.label, node.item.classes?.label]"
          :style="[styles?.label, node.item.styles?.label]"
        >
          <slot name="labelRender" :item="node.item" :index="node.index" :value="node.item.label">
            <RenderNode :node="() => renderCell(labelRender, { item: node.item, index: node.index, value: node.item.label })" />
          </slot>
        </span>
        <span
          class="am-descriptions-item-content"
          :class="[classes?.content, node.item.classes?.content]"
          :style="[styles?.content, node.item.styles?.content]"
        >
          <slot name="contentRender" :item="node.item" :index="node.index" :value="node.content">
            <RenderNode :node="() => renderCell(contentRender, { item: node.item, index: node.index, value: node.content })" />
          </slot>
        </span>
      </div>
    </div>
  </div>
</template>
