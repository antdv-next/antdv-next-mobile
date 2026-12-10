<script setup lang="ts">
import type { VNodeChild } from 'vue'
import type { StepsEmits, StepsIconRenderContext, StepsItem, StepsProps, StepsSlots, StepsStatus } from './interface'
import type { DisplayStep } from './useDisplaySteps'
import { CheckOutlined, CloseOutlined, EllipsisOutlined } from '@antdv-next/icons'
import { computed, getCurrentInstance, h } from 'vue'
import { clamp, isRenderable } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useSize } from '../config-provider/context'
import { canApplyMaxCount, getDisplaySteps } from './useDisplaySteps'
import '../style'
import './style/index.css'

interface RenderStep extends DisplayStep {
  status: StepsStatus
  active: boolean
  clickable: boolean
  custom: boolean
  /** `undefined` for an ellipsis step */
  iconContext?: StepsIconRenderContext
}

defineOptions({ name: 'AmSteps', inheritAttrs: false })

const props = withDefaults(defineProps<StepsProps>(), {
  items: () => [],
  initial: 0,
  status: 'process',
  type: 'default',
  progressDot: false,
})
const emit = defineEmits<StepsEmits>()
const slots = defineSlots<StepsSlots>()

/** Radius of the progress ring inside its `0 0 100 100` view box */
const PROGRESS_RADIUS = 47

const instance = getCurrentInstance()
const contextSize = useSize(() => undefined)

const [current, setCurrent] = useControlled<StepsProps, 'current', number>(props, 'current', {
  defaultValue: 0,
  onChange: (value) => {
    emit('update:current', value)
    emit('change', value)
  },
})

const orientation = computed(() => props.orientation ?? props.direction ?? 'horizontal')
const isDot = computed(() => props.type === 'dot' || props.progressDot)
const titlePlacement = computed(() => {
  if (orientation.value === 'vertical')
    return 'horizontal'
  // dots always put the title below, like antdv-next
  return isDot.value ? 'vertical' : props.titlePlacement ?? props.labelPlacement ?? 'vertical'
})
const isSmall = computed(() => (props.size ? props.size === 'small' : contextSize.value === 'small'))
const variant = computed(() => props.variant ?? 'filled')
const percent = computed(() => (isDot.value || props.percent === undefined ? undefined : clamp(props.percent, 0, 100)))

/** Falsy entries are skipped, like antdv-next, so `cond && { ... }` can be used in `items`. */
const mergedItems = computed(() => (props.items || []).filter(Boolean))
const displaySteps = computed(() => getDisplaySteps(mergedItems.value, current.value - props.initial, props.maxCount))

/** Steps are clickable only when someone listens to `change` (same as antdv-next). */
function isClickable() {
  const vnodeProps = instance?.vnode.props
  return !!(
    vnodeProps?.onChange
    || vnodeProps?.onChangeOnce
    || vnodeProps?.['onUpdate:current']
    || vnodeProps?.['onUpdate:currentOnce']
  )
}

function getStatus(item: StepsItem, index: number): StepsStatus {
  if (item.status)
    return item.status
  const stepNumber = props.initial + index
  if (stepNumber === current.value)
    return props.status
  return stepNumber < current.value ? 'finish' : 'wait'
}

function renderProgress(value: number) {
  return h('svg', {
    'class': 'am-steps-item-progress-icon-svg',
    'viewBox': '0 0 100 100',
    'xmlns': 'http://www.w3.org/2000/svg',
    'role': 'progressbar',
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': value,
  }, [
    h('circle', { class: 'am-steps-item-progress-icon-circle am-steps-item-progress-icon-circle-rail', cx: 50, cy: 50, r: PROGRESS_RADIUS }),
    h('circle', {
      'class': 'am-steps-item-progress-icon-circle am-steps-item-progress-icon-circle-ptg',
      'cx': 50,
      'cy': 50,
      'r': PROGRESS_RADIUS,
      'stroke-dasharray': `${(2 * Math.PI * PROGRESS_RADIUS * value) / 100} 9999`,
      'transform': 'rotate(-90 50 50)',
    }),
  ])
}

/** What sits inside the icon box when nothing is customised. */
function renderIconContent(item: StepsItem, index: number, status: StepsStatus): VNodeChild {
  if (isDot.value)
    return h('span', { class: 'am-steps-item-dot' })
  if (isRenderable(item.icon))
    return h(RenderNode, { node: item.icon })
  if (status === 'finish')
    return h(CheckOutlined)
  if (status === 'error')
    return h(CloseOutlined)
  const stepNumber = props.initial + index + 1
  return status === 'process' && percent.value !== undefined ? [renderProgress(percent.value), stepNumber] : stepNumber
}

/**
 * Called once per render: `oriNode` holds fresh vnodes, so it must not be cached in a computed.
 */
function getSteps(): RenderStep[] {
  const clickable = isClickable()
  const hasIconRender = !!slots.iconRender || !!props.iconRender

  return displaySteps.value.map((step) => {
    const { item, originIndex } = step
    if (step.ellipsis)
      return { ...step, status: item.status!, active: false, clickable: false, custom: false }

    const status = getStatus(item, originIndex)
    const active = props.initial + originIndex === current.value
    const ownIcon = isDot.value || isRenderable(item.icon)
    let oriNode = renderIconContent(item, originIndex, status)
    // a custom renderer gets an unstyled box: the default number / check / close keeps its look
    // through a wrapper, so `oriNode` can be decorated the same way as on antdv-next
    if (hasIconRender && !ownIcon)
      oriNode = h('span', { class: 'am-steps-item-ori-icon' }, [oriNode])

    return {
      ...step,
      status,
      active,
      clickable: !item.disabled && (!!item.onClick || (clickable && !active)),
      custom: !isDot.value && (ownIcon || hasIconRender),
      iconContext: {
        oriNode,
        info: { index: props.initial + originIndex, active, item, status },
        item,
        index: originIndex,
        status,
        active,
      },
    }
  })
}

function handleClick(step: RenderStep, event: MouseEvent) {
  const { item } = step
  if (step.ellipsis || item.disabled)
    return
  item.onClick?.(event)
  const stepNumber = props.initial + step.originIndex
  if (!isClickable() || stepNumber === current.value)
    return
  setCurrent(stepNumber)
}

function handleKeydown(step: RenderStep, event: KeyboardEvent) {
  // keys pressed inside a nested control (a button in `content` ...) are not ours
  if (!step.clickable || event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' '))
    return
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).click()
}

const classNames = computed(() => [
  'am-steps',
  `am-steps-${orientation.value}`,
  `am-steps-title-${titlePlacement.value}`,
  `am-steps-${variant.value}`,
  {
    'am-steps-dot': isDot.value,
    'am-steps-sm': isSmall.value,
    'am-steps-ellipsis': props.ellipsis,
    'am-steps-max-count': canApplyMaxCount(mergedItems.value.length, props.maxCount),
    'am-steps-with-progress': percent.value !== undefined,
  },
  props.rootClass,
  props.classes?.root,
])
</script>

<template>
  <div v-bind="$attrs" :class="classNames" :style="styles?.root">
    <div
      v-for="(step, order) in getSteps()"
      :key="step.key"
      class="am-steps-item"
      :class="[
        `am-steps-item-${step.status}`,
        {
          'am-steps-item-active': step.active,
          'am-steps-item-disabled': step.item.disabled,
          'am-steps-item-clickable': step.clickable,
          'am-steps-item-custom': step.custom,
          'am-steps-item-ellipsis': step.ellipsis,
        },
        classes?.item,
        step.item.class,
        step.item.classes?.root,
      ]"
      :style="[styles?.item, step.item.style, step.item.styles?.root]"
      :aria-current="step.active ? 'step' : undefined"
      :role="step.clickable ? 'button' : undefined"
      :tabindex="step.clickable ? 0 : undefined"
      @click="handleClick(step, $event)"
      @keydown="handleKeydown(step, $event)"
    >
      <div
        class="am-steps-item-icon"
        :class="[classes?.itemIcon, step.item.classes?.icon]"
        :style="[styles?.itemIcon, step.item.styles?.icon]"
      >
        <slot v-if="step.iconContext" name="iconRender" v-bind="step.iconContext">
          <RenderNode v-if="iconRender" :node="iconRender" :params="step.iconContext" />
          <RenderNode v-else :node="step.iconContext.oriNode" />
        </slot>
        <EllipsisOutlined v-else />
      </div>
      <div
        v-if="!step.ellipsis"
        class="am-steps-item-section"
        :class="[classes?.itemSection, step.item.classes?.section]"
        :style="[styles?.itemSection, step.item.styles?.section]"
      >
        <div
          class="am-steps-item-header"
          :class="[classes?.itemHeader, step.item.classes?.header]"
          :style="[styles?.itemHeader, step.item.styles?.header]"
        >
          <div
            v-if="isRenderable(step.item.title)"
            class="am-steps-item-title"
            :class="[classes?.itemTitle, step.item.classes?.title]"
            :style="[styles?.itemTitle, step.item.styles?.title]"
          >
            <RenderNode :node="step.item.title" />
          </div>
          <div
            v-if="isRenderable(step.item.subTitle)"
            class="am-steps-item-subtitle"
            :class="[classes?.itemSubtitle, step.item.classes?.subtitle]"
            :style="[styles?.itemSubtitle, step.item.styles?.subtitle]"
          >
            <RenderNode :node="step.item.subTitle" />
          </div>
        </div>
        <div
          v-if="isRenderable(step.item.content ?? step.item.description)"
          class="am-steps-item-content"
          :class="[classes?.itemContent, step.item.classes?.content]"
          :style="[styles?.itemContent, step.item.styles?.content]"
        >
          <RenderNode :node="step.item.content ?? step.item.description" />
        </div>
      </div>
      <div
        v-if="order < displaySteps.length - 1"
        class="am-steps-item-rail"
        :class="[classes?.itemRail, step.item.classes?.rail]"
        :style="[styles?.itemRail, step.item.styles?.rail]"
      />
    </div>
  </div>
</template>
