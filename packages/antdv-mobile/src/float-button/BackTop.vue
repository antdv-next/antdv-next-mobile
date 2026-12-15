<script setup lang="ts">
import type { BackTopEmits, BackTopProps, BackTopSlots } from './interface'
import { VerticalAlignTopOutlined } from '@antdv-next/icons'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { cancelRaf, getScrollTop, isRenderable, isWindow, raf, setScrollTop } from '../_util'
import { useEventListener } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import FloatButton from './FloatButton.vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmBackTop', inheritAttrs: false })

const props = withDefaults(defineProps<BackTopProps>(), {
  glass: undefined,
  visibilityHeight: 400,
  duration: 450,
  icon: undefined,
  content: undefined,
  type: 'default',
  showProgress: false,
  disabled: undefined,
})
const emit = defineEmits<BackTopEmits>()
defineSlots<BackTopSlots>()

const visible = ref(false)
const progress = ref(0)
const buttonRef = ref<InstanceType<typeof FloatButton> | null>(null)
const scrollTarget = shallowRef<HTMLElement | Window>()
let rafId = -1

/** `document` (a common PC value) scrolls through its window */
function getTarget(): HTMLElement | Window {
  const target = props.target?.() ?? window
  // `nodeType` instead of `instanceof`: the document may belong to another realm (iframe)
  return (target as Node).nodeType === 9 ? (target as Document).defaultView ?? window : target as HTMLElement | Window
}

function getProgress(target: HTMLElement | Window) {
  const el = isWindow(target) ? target.document.documentElement : target
  const max = el.scrollHeight - el.clientHeight
  return max > 0 ? Math.min(Math.max(getScrollTop(target) / max, 0), 1) : 0
}

function onScroll() {
  const target = scrollTarget.value
  if (!target)
    return
  visible.value = getScrollTop(target) >= props.visibilityHeight
  if (props.showProgress)
    progress.value = getProgress(target)
}

const progressStyle = computed(() => (props.showProgress ? { '--am-float-button-progress': `${progress.value}turn` } : undefined))

useEventListener('scroll', onScroll, { target: scrollTarget, passive: true })
// the scrollable distance changes with the viewport (rotation, keyboard), same as PC
useEventListener('resize', onScroll, { passive: true })

onMounted(() => {
  scrollTarget.value = getTarget()
  onScroll()
})
watch(() => props.showProgress, onScroll)
onBeforeUnmount(() => cancelRaf(rafId))

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function scrollToTop() {
  const target = scrollTarget.value ?? getTarget()
  const from = getScrollTop(target)
  const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  cancelRaf(rafId)
  if (reduced || props.duration <= 0 || from <= 0) {
    setScrollTop(target, 0)
    return
  }
  const start = Date.now()
  const step = () => {
    const progress = Math.min((Date.now() - start) / props.duration, 1)
    setScrollTop(target, from * (1 - easeInOutCubic(progress)))
    if (progress < 1)
      rafId = raf(step)
  }
  rafId = raf(step)
}

function onClick(event: MouseEvent) {
  scrollToTop()
  emit('click', event)
}

defineExpose({
  nativeElement: computed(() => buttonRef.value?.nativeElement ?? null),
})
</script>

<template>
  <Transition name="am-fade">
    <FloatButton
      v-show="visible"
      ref="buttonRef"
      v-bind="$attrs"
      class="am-back-top"
      :class="{ 'am-float-button-progress': showProgress }"
      :style="progressStyle"
      :type="type"
      :shape="shape"
      :html-type="htmlType"
      :disabled="disabled"
      :glass="glass"
      :badge="badge"
      :content="content"
      :aria-label="ariaLabel"
      :root-class="rootClass"
      :classes="classes"
      :styles="styles"
      @click="onClick"
    >
      <template #icon>
        <slot name="icon">
          <RenderNode v-if="isRenderable(icon)" :node="icon" />
          <VerticalAlignTopOutlined v-else />
        </slot>
      </template>
      <template v-if="$slots.default" #default>
        <slot />
      </template>
    </FloatButton>
  </Transition>
</template>
