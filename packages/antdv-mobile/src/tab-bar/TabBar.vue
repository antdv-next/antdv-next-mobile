<script setup lang="ts">
import type { Key } from '../_util/type'
import type { TabBarEmits, TabBarItem, TabBarProps, TabBarSlots } from './interface'
import { computed, ref, shallowRef } from 'vue'
import { BaseBadge } from '../_base'
import { isRenderable } from '../_util'
import { useControlled, useEventListener, useTouch } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmTabBar', inheritAttrs: false })

const props = withDefaults(defineProps<TabBarProps>(), {
  items: () => [],
  fixed: false,
  floating: false,
  glass: undefined,
  placeholder: false,
  safeArea: true,
  bordered: true,
})
const emit = defineEmits<TabBarEmits>()
const slots = defineSlots<TabBarSlots>()

const [activeKey, setActiveKey] = useControlled<TabBarProps, 'activeKey', Key | undefined>(props, 'activeKey', {
  defaultValue: () => props.defaultActiveKey ?? props.items[0]?.key,
  onChange: (key) => {
    emit('update:activeKey', key as Key)
    emit('change', key as Key)
  },
})

// ---------- floating: sliding indicator ----------
const contentRef = ref<HTMLElement>()
const touch = useTouch()
/**
 * The node under the finger. Touch events keep going to the node the touch started on, and dragging
 * replaces it when the icon depends on the active state: a removed node no longer bubbles to the bar,
 * so the rest of the gesture is listened to on the node itself.
 */
const touchTarget = shallowRef<EventTarget | null>()
/** Position of the indicator in items while a finger drags it, e.g. `1.4` */
const dragOffset = ref<number>()

const activeIndex = computed(() => props.items.findIndex(item => item.key === activeKey.value))
/** The item under the finger looks active while dragging, it is only selected on release */
const highlightIndex = computed(() => {
  const index = dragOffset.value === undefined ? -1 : Math.round(dragOffset.value)
  return index < 0 || !props.items[index] || props.items[index].disabled ? activeIndex.value : index
})

/** Center of the indicator at `clientX`, in items. They all have the same width. */
function getOffset(clientX: number) {
  const tabs = contentRef.value!.querySelectorAll(':scope > .am-tab-bar-item')
  const first = tabs[0].getBoundingClientRect()
  const last = tabs[tabs.length - 1].getBoundingClientRect()
  const rtl = first.left > last.left
  const distance = rtl ? first.right - clientX : clientX - first.left
  return Math.min(Math.max(distance / (first.width || 1) - 0.5, 0), tabs.length - 1)
}

function onTouchStart(event: TouchEvent) {
  dragOffset.value = undefined
  if (!props.floating || props.items.length < 2)
    return
  touch.start(event)
  touchTarget.value = event.target
}

function onTouchMove(event: TouchEvent) {
  touch.move(event)
  if (dragOffset.value === undefined && (touch.isTap.value || !touch.isHorizontal()))
    return
  if (event.cancelable)
    event.preventDefault()
  dragOffset.value = getOffset(event.touches[0].clientX)
}

function onTouchEnd() {
  touchTarget.value = undefined
  if (dragOffset.value === undefined)
    return
  const item = props.items[highlightIndex.value]
  dragOffset.value = undefined
  if (item)
    handleClick(item)
}

function onTouchCancel() {
  touchTarget.value = undefined
  dragOffset.value = undefined
}

useEventListener('touchmove', onTouchMove, { target: touchTarget })
useEventListener('touchend', onTouchEnd, { target: touchTarget })
useEventListener('touchcancel', onTouchCancel, { target: touchTarget })

const classNames = computed(() => [
  'am-tab-bar',
  {
    'am-tab-bar-fixed': props.fixed,
    'am-tab-bar-placeholder': props.fixed && props.placeholder,
    'am-tab-bar-safe-area': props.safeArea,
    'am-tab-bar-bordered': props.bordered && !props.floating,
    'am-tab-bar-floating': props.floating,
    'am-tab-bar-dragging': dragOffset.value !== undefined,
    // the switch of `theme.token.glass`, scoped to this bar
    'am-theme-glass': props.glass === true,
    'am-theme-glass-off': props.glass === false,
  },
  props.rootClass,
  props.classes?.root,
])

const hasIcon = (item: TabBarItem) => !!slots.icon || isRenderable(item.icon)
const hasTitle = (item: TabBarItem) => !!slots.title || isRenderable(item.title)

function handleClick(item: TabBarItem) {
  if (item.disabled || item.key === activeKey.value)
    return
  setActiveKey(item.key)
}
</script>

<template>
  <div v-bind="$attrs" :class="classNames" :style="styles?.root">
    <div
      ref="contentRef"
      class="am-tab-bar-content"
      :class="classes?.content"
      :style="[
        zIndex !== undefined ? { zIndex } : undefined,
        floating ? { '--am-tab-bar-count': items.length } : undefined,
        styles?.content,
      ]"
      role="tablist"
      @touchstart="onTouchStart"
    >
      <div
        v-if="floating && activeIndex > -1"
        class="am-tab-bar-indicator"
        :class="classes?.indicator"
        :style="[{ '--am-tab-bar-indicator-offset': dragOffset ?? activeIndex }, styles?.indicator]"
        role="presentation"
      />
      <div
        v-for="(item, index) in items"
        :key="item.key"
        class="am-tab-bar-item"
        :class="[
          { 'am-tab-bar-item-active': index === highlightIndex, 'am-tab-bar-item-disabled': item.disabled },
          classes?.item,
          item.class,
        ]"
        :style="[styles?.item, item.style]"
        role="tab"
        :tabindex="item.disabled ? -1 : 0"
        :aria-selected="item.key === activeKey"
        :aria-disabled="item.disabled || undefined"
        @click="handleClick(item)"
        @keydown.enter="handleClick(item)"
      >
        <div v-if="hasIcon(item)" class="am-tab-bar-item-icon" :class="classes?.icon" :style="styles?.icon">
          <slot name="icon" :item="item" :index="index" :active="index === highlightIndex">
            <RenderNode :node="item.icon" :params="index === highlightIndex" />
          </slot>
          <BaseBadge
            :count="item.badge"
            :overflow-count="Infinity"
            class="am-tab-bar-badge"
            :class="[{ 'am-tab-bar-badge-dot': item.badge === true }, classes?.badge]"
            :style="styles?.badge"
          />
        </div>
        <div v-if="hasTitle(item)" class="am-tab-bar-item-title" :class="classes?.title" :style="styles?.title">
          <slot name="title" :item="item" :index="index" :active="index === highlightIndex">
            <RenderNode :node="item.title" />
          </slot>
          <BaseBadge
            v-if="!hasIcon(item)"
            :count="item.badge"
            :overflow-count="Infinity"
            class="am-tab-bar-badge"
            :class="[{ 'am-tab-bar-badge-dot': item.badge === true }, classes?.badge]"
            :style="styles?.badge"
          />
        </div>
      </div>
    </div>
  </div>
</template>
