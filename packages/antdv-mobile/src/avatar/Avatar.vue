<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { AvatarEmits, AvatarProps, AvatarRef, AvatarSlots } from './interface'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue'
import { isRenderable, toDesignUnit } from '../_util'
import RenderNode from '../_util/RenderNode'
import { mergeAttrsStyle } from '../_util/vnode'
import { useConfig } from '../config-provider/context'
import { useUnit } from '../config-provider/unit'
import { avatarGroupContextKey } from './context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmAvatar', inheritAttrs: false })

const props = withDefaults(defineProps<AvatarProps>(), {
  draggable: undefined,
})
const emit = defineEmits<AvatarEmits>()
const slots = defineSlots<AvatarSlots>()

const { toPx, designToPx } = useUnit()

const config = useConfig()
const group = inject(avatarGroupContextKey, undefined)

const size = computed(() => props.size ?? group?.size.value ?? config.componentSize.value)
const shape = computed(() => props.shape ?? group?.shape.value ?? 'circle')

// ---------- image ----------
const imageFailed = ref(false)
watch(() => [props.src, props.srcSet], () => {
  imageFailed.value = false
})

const isImageUrl = computed(() => typeof props.src === 'string' && props.src !== '')
const hasImage = computed(() => (isImageUrl.value && !imageFailed.value) || !!slots.src || (isRenderable(props.src) && !isImageUrl.value))
const hasIcon = computed(() => !!slots.icon || isRenderable(props.icon))

function handleImageError(event: Event) {
  imageFailed.value = true
  emit('error', event)
}

// ---------- text auto scale ----------
const rootRef = ref<HTMLSpanElement>()
const textRef = ref<HTMLElement>()
const scale = ref(1)
let observer: ResizeObserver | undefined

function updateScale() {
  const root = rootRef.value
  const text = textRef.value
  if (!root || !text) {
    scale.value = 1
    return
  }
  const textWidth = text.offsetWidth
  const rootWidth = root.offsetWidth
  if (!textWidth || !rootWidth)
    return
  // the default gap is a unit, a given one a number on the design of the user
  const gap = props.gap === undefined ? toPx(4) : designToPx(props.gap)
  const available = rootWidth - gap * 2
  scale.value = available > 0 && available < textWidth ? available / textWidth : 1
}

onMounted(() => {
  updateScale()
  if (typeof ResizeObserver !== 'undefined' && rootRef.value) {
    observer = new ResizeObserver(updateScale)
    observer.observe(rootRef.value)
  }
})
onUpdated(updateScale)
watch(() => [props.gap, size.value], () => nextTick(updateScale))
onBeforeUnmount(() => observer?.disconnect())

// ---------- class / style ----------
const classNames = computed(() => [
  'am-avatar',
  `am-avatar-${shape.value}`,
  {
    'am-avatar-sm': size.value === 'small',
    'am-avatar-lg': size.value === 'large',
    'am-avatar-image': hasImage.value,
    'am-avatar-icon': !hasImage.value && hasIcon.value,
  },
  props.rootClass,
  props.classes?.root,
])

const mergedStyle = computed<CSSProperties>(() => {
  const style: Record<string, string> = {}
  if (typeof size.value === 'number') {
    style['--am-avatar-size'] = toDesignUnit(size.value)
    style['--am-avatar-font-size'] = toDesignUnit(Math.round(size.value * 0.45))
    style['--am-avatar-icon-size'] = toDesignUnit(Math.round(size.value / 2))
  }
  return { ...style, ...props.styles?.root }
})

const textStyle = computed<CSSProperties | undefined>(() => (scale.value !== 1 ? { transform: `scale(${scale.value})` } : undefined))

defineExpose<AvatarRef>({
  get nativeElement() {
    return rootRef.value
  },
})
</script>

<template>
  <span ref="rootRef" v-bind="$attrs" :class="classNames" :style="mergeAttrsStyle(mergedStyle, $attrs.style)">
    <template v-if="hasImage">
      <slot name="src">
        <img
          v-if="isImageUrl"
          class="am-avatar-img"
          :src="(src as string)"
          :srcset="srcSet"
          :alt="alt"
          :draggable="draggable"
          :crossorigin="crossOrigin"
          :style="fit ? { objectFit: fit } : undefined"
          @error="handleImageError"
        >
        <RenderNode v-else :node="src" />
      </slot>
    </template>
    <slot v-else-if="hasIcon" name="icon">
      <RenderNode :node="icon" />
    </slot>
    <span v-else ref="textRef" class="am-avatar-string" :style="textStyle">
      <slot />
    </span>
  </span>
</template>
