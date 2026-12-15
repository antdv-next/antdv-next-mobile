<script setup lang="ts">
import type { FloatButtonElement, FloatButtonEmits, FloatButtonProps, FloatButtonSlots } from './interface'
import { FileTextOutlined } from '@antdv-next/icons'
import { computed, inject, ref } from 'vue'
import { BaseBadge } from '../_base'
import { glassClass, isRenderable } from '../_util'
import { useDraggable } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useDisabled } from '../config-provider/context'
import { floatButtonGroupContextKey } from './context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmFloatButton', inheritAttrs: false })

const props = withDefaults(defineProps<FloatButtonProps>(), {
  glass: undefined,
  icon: undefined,
  content: undefined,
  description: undefined,
  type: 'default',
  htmlType: 'button',
  disabled: undefined,
  draggable: false,
  axis: 'xy',
  gap: 16,
})
const emit = defineEmits<FloatButtonEmits>()
const slots = defineSlots<FloatButtonSlots>()

const group = inject(floatButtonGroupContextKey, null)
const rootRef = ref<HTMLElement>()
const mergedDisabled = useDisabled(() => props.disabled)
const isLink = computed(() => props.href !== undefined)

const mergedShape = computed(() => group?.shape.value ?? props.shape ?? 'circle')
const mergedContent = computed(() => (isRenderable(props.content) ? props.content : props.description))
const hasContent = computed(() => !!slots.default || isRenderable(mergedContent.value))
const hasIcon = computed(() => !!slots.icon || isRenderable(props.icon))
const canDrag = computed(() => props.draggable && !group && !mergedDisabled.value)

// the group hands down `item*` (or `trigger*`) semantics, the button's own ones are added on top
const groupClasses = computed(() => group?.classNames?.value)
const groupStyles = computed(() => group?.styles?.value)

// ---------- drag ----------
const drag = useDraggable(rootRef, {
  disabled: () => !canDrag.value,
  axis: () => props.axis,
  magnetic: () => props.magnetic,
  gap: () => props.gap,
  offset: () => props.offset,
  onEnd(offset) {
    emit('update:offset', offset)
    emit('offsetChange', offset)
  },
})
const dragging = drag.dragging
const positionStyle = computed(() => (group ? undefined : drag.style.value))

function onClick(event: MouseEvent) {
  if (mergedDisabled.value) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  if (drag.consumeClick()) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}

defineExpose({
  nativeElement: computed(() => (rootRef.value ?? null) as FloatButtonElement | null),
})
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    ref="rootRef"
    v-bind="$attrs"
    class="am-float-button"
    :class="[
      `am-float-button-${type}`,
      `am-float-button-${mergedShape}`,
      {
        'am-float-button-in-group': !!group,
        'am-float-button-with-content': hasContent,
        'am-float-button-draggable': canDrag,
        'am-float-button-dragging': dragging,
        'am-float-button-disabled': mergedDisabled,
      },
      glassClass(glass),
      rootClass,
      groupClasses?.root,
      classes?.root,
    ]"
    :style="[positionStyle, groupStyles?.root, styles?.root]"
    :type="isLink ? undefined : htmlType"
    :href="mergedDisabled ? undefined : href"
    :target="isLink && !mergedDisabled ? target : undefined"
    :disabled="!isLink && mergedDisabled ? true : undefined"
    :aria-disabled="mergedDisabled ? true : undefined"
    :aria-label="ariaLabel"
    @click="onClick"
    @mousedown="drag.onMouseDown"
    @touchstart="drag.onTouchStart"
    @touchmove="drag.onTouchMove"
    @touchend="drag.onTouchEnd"
    @touchcancel="drag.onTouchEnd"
  >
    <BaseBadge
      v-if="badge"
      :count="badge.count"
      :dot="badge.dot"
      :overflow-count="badge.overflowCount"
      :show-zero="badge.showZero"
      :color="badge.color"
      class="am-float-button-badge"
      :class="[classes?.badge, { 'am-float-button-badge-dot': badge.dot }]"
      :style="styles?.badge"
    />
    <span class="am-float-button-body">
      <span v-if="hasIcon || !hasContent" class="am-float-button-icon" :class="[groupClasses?.icon, classes?.icon]" :style="[groupStyles?.icon, styles?.icon]">
        <slot name="icon">
          <RenderNode v-if="isRenderable(icon)" :node="icon" />
          <FileTextOutlined v-else />
        </slot>
      </span>
      <span v-if="hasContent" class="am-float-button-content" :class="[groupClasses?.content, classes?.content]" :style="[groupStyles?.content, styles?.content]">
        <slot>
          <RenderNode :node="mergedContent" />
        </slot>
      </span>
    </span>
  </component>
</template>
