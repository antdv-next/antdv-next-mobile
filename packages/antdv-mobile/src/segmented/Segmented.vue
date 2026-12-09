<script setup lang="ts">
import type { CSSProperties, VNodeChild } from 'vue'
import type { SegmentedEmits, SegmentedLabeledOption, SegmentedProps, SegmentedSlots, SegmentedValue } from './interface'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { doubleRaf, isRenderable } from '../_util'
import { useControlled, useOrientation } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { flattenChildren } from '../_util/vnode'
import { useDisabled, useSize } from '../config-provider/context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmSegmented', inheritAttrs: false })

const props = withDefaults(defineProps<SegmentedProps>(), {
  options: () => [],
  block: false,
  disabled: undefined,
  shape: 'default',
  vertical: undefined,
})
const emit = defineEmits<SegmentedEmits>()
const slots = defineSlots<SegmentedSlots>()

const size = useSize(() => props.size)
const disabled = useDisabled(() => props.disabled)

const options = computed<SegmentedLabeledOption[]>(() =>
  props.options.map(option => (typeof option === 'object' && option !== null ? option : { label: option, value: option })),
)

const [value, setValue] = useControlled<SegmentedProps, 'value', SegmentedValue | undefined>(props, 'value', {
  defaultValue: () => props.defaultValue ?? options.value[0]?.value,
  onChange: (val) => {
    emit('update:value', val as SegmentedValue)
    emit('change', val as SegmentedValue)
  },
})

const selectedIndex = computed(() => options.value.findIndex(option => option.value === value.value))
const [, vertical] = useOrientation(() => props.orientation, () => props.vertical)

// slot > render prop > option field; a render that returns nothing falls back to the option (same as antdv-next)
function resolveNode(render: ((option: SegmentedLabeledOption) => any) | undefined, option: SegmentedLabeledOption, fallback: VNodeChild | (() => VNodeChild)) {
  const custom = render ? flattenChildren(render(option)) : []
  if (custom.length)
    return custom
  return isRenderable(fallback) ? fallback : undefined
}

/** Called while rendering, so the slots stay reactive */
function getItems() {
  const iconRender = slots.iconRender || props.iconRender
  const labelRender = slots.labelRender || props.labelRender
  return options.value.map(option => ({
    option,
    icon: resolveNode(iconRender, option, option.icon),
    label: resolveNode(labelRender, option, option.label),
  }))
}

function handleSelect(option: SegmentedLabeledOption) {
  if (disabled.value || option.disabled || option.value === value.value)
    return
  setValue(option.value)
}

// ---------- sliding thumb ----------
const groupRef = ref<HTMLElement>()
const thumbStyle = ref<CSSProperties>()
const thumbAnimated = ref(false)

function updateThumb() {
  const item = selectedIndex.value > -1
    ? groupRef.value?.querySelectorAll<HTMLElement>(':scope > .am-segmented-item')[selectedIndex.value]
    : undefined
  // nothing measurable (SSR / hidden): the selected item paints its own background instead
  if (!item || !item.offsetWidth) {
    thumbStyle.value = undefined
    return
  }
  thumbStyle.value = {
    width: `${item.offsetWidth}px`,
    height: `${item.offsetHeight}px`,
    transform: `translate3d(${item.offsetLeft}px, ${item.offsetTop}px, 0)`,
  }
}

let resizeObserver: ResizeObserver | undefined

onMounted(() => {
  updateThumb()
  doubleRaf(() => {
    thumbAnimated.value = true
  })
  if (typeof ResizeObserver !== 'undefined' && groupRef.value) {
    resizeObserver = new ResizeObserver(() => updateThumb())
    resizeObserver.observe(groupRef.value)
  }
})
onBeforeUnmount(() => resizeObserver?.disconnect())

watch(
  () => [value.value, options.value, size.value, vertical.value, props.block, props.shape],
  () => nextTick(updateThumb),
  { flush: 'post' },
)

const classNames = computed(() => [
  'am-segmented',
  {
    'am-segmented-sm': size.value === 'small',
    'am-segmented-lg': size.value === 'large',
    'am-segmented-block': props.block,
    'am-segmented-round': props.shape === 'round',
    'am-segmented-vertical': vertical.value,
    'am-segmented-disabled': disabled.value,
    'am-segmented-with-thumb': !!thumbStyle.value,
  },
  props.rootClass,
  props.classes?.root,
])
</script>

<template>
  <div
    v-bind="$attrs"
    :class="classNames"
    :style="styles?.root"
    role="radiogroup"
    :aria-orientation="vertical ? 'vertical' : 'horizontal'"
    :aria-disabled="disabled || undefined"
  >
    <div ref="groupRef" class="am-segmented-group">
      <div
        v-if="thumbStyle"
        class="am-segmented-thumb"
        :class="{ 'am-segmented-thumb-animated': thumbAnimated }"
        :style="thumbStyle"
      />
      <div
        v-for="({ option, icon, label }, index) in getItems()"
        :key="option.value"
        class="am-segmented-item"
        :class="[
          {
            'am-segmented-item-selected': index === selectedIndex,
            'am-segmented-item-disabled': disabled || option.disabled,
          },
          classes?.item,
          option.class,
          option.className,
        ]"
        :style="styles?.item"
        role="radio"
        :tabindex="disabled || option.disabled ? -1 : 0"
        :aria-checked="index === selectedIndex"
        :aria-disabled="disabled || option.disabled || undefined"
        @click="handleSelect(option)"
        @keydown.enter="handleSelect(option)"
      >
        <span v-if="icon !== undefined" class="am-segmented-item-icon" :class="classes?.icon" :style="styles?.icon">
          <RenderNode :node="icon" />
        </span>
        <span v-if="label !== undefined" class="am-segmented-item-label" :class="classes?.label" :style="styles?.label">
          <RenderNode :node="label" />
        </span>
      </div>
    </div>
  </div>
</template>
