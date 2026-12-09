<script setup lang="ts">
import type { Key } from '../_util/type'
import type { TabsEmits, TabsExtraContent, TabsItem, TabsProps, TabsSlots } from './interface'
import { computed, isVNode, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { addUnit, doubleRaf, isRenderable, preventDefault } from '../_util'
import { useControlled, useTouch } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useConfig, useSize } from '../config-provider/context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmTabs', inheritAttrs: false })

const props = withDefaults(defineProps<TabsProps>(), {
  items: () => [],
  type: 'line',
  centered: false,
  animated: undefined,
  destroyOnHidden: false,
  swipeable: false,
  sticky: false,
  offsetTop: 0,
  stretch: undefined,
  tabBarExtraContent: undefined,
})
const emit = defineEmits<TabsEmits>()
const slots = defineSlots<TabsSlots>()

const config = useConfig()
const size = useSize(() => props.size)
const isRtl = computed(() => config.direction.value === 'rtl')

const rootRef = ref<HTMLElement>()

const [activeKey, updateActiveKey] = useControlled<TabsProps, 'activeKey', Key | undefined>(props, 'activeKey', {
  defaultValue: () => props.defaultActiveKey,
})

watch([() => props.activeKey, () => props.items.filter(item => !item.disabled).map(item => item.key)], ([controlled, keys]) => {
  if (controlled !== undefined)
    return
  const preferred = activeKey.value ?? props.defaultActiveKey
  updateActiveKey(preferred !== undefined && keys.includes(preferred) ? preferred : keys[0])
}, { immediate: true })

function setActiveKey(key: Key) {
  updateActiveKey(key)
  emit('update:activeKey', key)
  emit('change', key)
}

const activeIndex = computed(() => props.items.findIndex(item => item.key === activeKey.value))
const placement = computed(() => props.tabPlacement ?? props.tabPosition ?? 'top')
const stretch = computed(() => props.stretch ?? (!props.centered && props.items.length <= 4))

const animated = computed(() => {
  const { animated } = props
  if (typeof animated === 'object' && animated)
    return { inkBar: animated.inkBar ?? true, tabPane: animated.tabPane ?? false }
  return { inkBar: animated ?? true, tabPane: animated ?? false }
})
/** `tabBarExtraContent`: a plain node is the right side, like antdv-next */
const extra = computed<TabsExtraContent>(() => {
  const content = props.tabBarExtraContent
  if (content && typeof content === 'object' && !Array.isArray(content) && !isVNode(content))
    return content as TabsExtraContent
  return { right: content as TabsExtraContent['right'] }
})

// ---------- controlled: ask the parent for a new key when the active tab was removed ----------
let lastActiveIndex = -1
watch(activeIndex, (index) => {
  if (index > -1)
    lastActiveIndex = index
}, { immediate: true })

watch(
  () => props.items.map(item => item.key).join('_'),
  () => {
    const { items } = props
    // uncontrolled tabs are reconciled silently by the watcher above
    if (props.activeKey === undefined || !items.length || activeIndex.value > -1)
      return
    // only when the active tab was removed, or nothing could be selected yet (items arrived later)
    if (activeKey.value !== undefined && lastActiveIndex < 0)
      return
    const start = Math.max(0, Math.min(lastActiveIndex, items.length - 1))
    const target = items.slice(start).find(item => !item.disabled)
      ?? items.slice(0, start).reverse().find(item => !item.disabled)
    // not a user switch: keep `v-model:activeKey` in sync without `change` (same as PC)
    if (target) {
      updateActiveKey(target.key)
      emit('update:activeKey', target.key)
    }
  },
)

/** panes sit side by side on a sliding track */
const trackMode = computed(() => props.swipeable || animated.value.tabPane)

// ---------- lazy panes ----------
const visited = ref<Key[]>([])
watch(
  activeKey,
  (key) => {
    if (key !== undefined && !visited.value.includes(key))
      visited.value.push(key)
  },
  { immediate: true },
)

function shouldRender(item: TabsItem) {
  if (item.key === activeKey.value || item.forceRender)
    return true
  return visited.value.includes(item.key) && !(item.destroyOnHidden ?? props.destroyOnHidden)
}

// ---------- ink bar & auto centering ----------
const navRef = ref<HTMLElement>()
const listRef = ref<HTMLElement>()
/** left edge and width of the active tab, measured */
const inkX = ref<number>()
const inkOrigin = ref(0)
const inkAnimated = ref(false)

function getActiveTab() {
  return activeIndex.value > -1 ? (listRef.value?.children[activeIndex.value] as HTMLElement | undefined) : undefined
}

function updateInk() {
  const tab = getActiveTab()
  inkX.value = tab?.offsetLeft
  inkOrigin.value = tab?.offsetWidth ?? 0
}

function scrollIntoView(immediate?: boolean) {
  const nav = navRef.value
  const tab = getActiveTab()
  if (!nav || !tab)
    return
  // measured against the viewport of the tab bar, so the same maths works in RTL (negative scrollLeft)
  const navRect = nav.getBoundingClientRect()
  const tabRect = tab.getBoundingClientRect()
  const toLeft = tabRect.left - navRect.left
  const toRight = tabRect.right - navRect.right
  const position = props.scrollPosition ?? 'center'
  // 0 ~ 1: the point of the tab, and of the tab bar, that are lined up (same as antdv-next)
  let ratio: number | undefined
  if (position === 'start')
    ratio = 0
  else if (position === 'center')
    ratio = 0.5
  else if (position === 'end')
    ratio = 1
  else if (typeof position === 'number' && !Number.isNaN(position))
    ratio = Math.min(1, Math.max(0, position))
  let delta: number
  if (ratio === undefined) {
    // auto: only when the tab is not fully visible, to the nearest edge
    if (toLeft < 0)
      delta = toLeft
    else if (toRight > 0)
      delta = toRight
    else
      return
  }
  else {
    if (isRtl.value)
      ratio = 1 - ratio
    delta = toLeft * (1 - ratio) + toRight * ratio
  }
  const left = nav.scrollLeft + delta
  if (immediate || typeof nav.scrollTo !== 'function')
    nav.scrollLeft = left
  else
    nav.scrollTo({ left, behavior: 'smooth' })
}

let resizeObserver: ResizeObserver | undefined

onMounted(() => {
  updateInk()
  scrollIntoView(true)
  // enable the transition after the first paint so the bar does not slide in from the edge
  doubleRaf(() => {
    inkAnimated.value = true
  })
  if (typeof ResizeObserver !== 'undefined' && listRef.value) {
    resizeObserver = new ResizeObserver(() => updateInk())
    resizeObserver.observe(listRef.value)
  }
})
onBeforeUnmount(() => resizeObserver?.disconnect())

watch(activeKey, () => nextTick(() => {
  updateInk()
  scrollIntoView()
}), { flush: 'post' })

watch(
  () => [props.items, size.value, props.type, stretch.value, props.centered, isRtl.value],
  () => nextTick(updateInk),
  { flush: 'post' },
)

const inkWidth = computed(() => {
  const size = props.indicator?.size
  if (typeof size === 'function')
    return `${size(inkOrigin.value)}px`
  return size === undefined ? undefined : addUnit(size)
})

const inkStyle = computed(() => {
  if (inkX.value === undefined)
    return [{ display: 'none' }, props.styles?.indicator]
  let align = props.indicator?.align ?? 'center'
  if (isRtl.value && align !== 'center')
    align = align === 'start' ? 'end' : 'start'
  // 0 / 0.5 / 1: the point of the tab, and of the bar, that are lined up
  const ratio = align === 'start' ? 0 : align === 'end' ? 1 : 0.5
  const x = inkX.value + inkOrigin.value * ratio
  return [
    { transform: `translate3d(${x}px, 0, 0) translateX(${ratio ? `${-ratio * 100}%` : '0'})`, width: inkWidth.value },
    props.styles?.indicator,
  ]
})

// ---------- switching ----------
function handleTabClick(item: TabsItem, event: MouseEvent | KeyboardEvent) {
  emit('tabClick', item.key, event)
  if (item.disabled || item.key === activeKey.value)
    return
  setActiveKey(item.key)
}

/** nearest enabled tab in the given direction */
function findSibling(step: 1 | -1) {
  let index = activeIndex.value + step
  while (index >= 0 && index < props.items.length) {
    if (!props.items[index].disabled)
      return props.items[index]
    index += step
  }
  return undefined
}

// ---------- swipe ----------
const bodyRef = ref<HTMLElement>()
const touch = useTouch()
const dragging = ref(false)
const dragOffset = ref(0)

function handleTouchStart(event: TouchEvent) {
  if (!props.swipeable)
    return
  touch.start(event)
}

function handleTouchMove(event: TouchEvent) {
  if (!props.swipeable)
    return
  touch.move(event)
  if (!touch.isHorizontal())
    return
  preventDefault(event)
  dragging.value = true
  const delta = touch.deltaX.value
  const step = (delta < 0 ? 1 : -1) * (isRtl.value ? -1 : 1)
  // rubber band at both ends
  dragOffset.value = findSibling(step as 1 | -1) ? delta : delta / 3
}

function handleTouchEnd() {
  if (!dragging.value)
    return
  const delta = touch.deltaX.value
  const width = bodyRef.value?.offsetWidth ?? 0
  const threshold = width ? width / 4 : 50
  const quick = Date.now() - touch.startTime.value < 300 && touch.offsetX.value > 30
  if (Math.abs(delta) > threshold || quick) {
    const step = (delta < 0 ? 1 : -1) * (isRtl.value ? -1 : 1)
    const target = findSibling(step as 1 | -1)
    if (target)
      setActiveKey(target.key)
  }
  dragging.value = false
  dragOffset.value = 0
}

const trackStyle = computed(() => {
  if (!trackMode.value)
    return undefined
  const index = Math.max(activeIndex.value, 0)
  const percent = index * 100 * (isRtl.value ? 1 : -1)
  return { transform: `translate3d(calc(${percent}% + ${dragOffset.value}px), 0, 0)` }
})

const classNames = computed(() => [
  'am-tabs',
  `am-tabs-${placement.value}`,
  `am-tabs-${props.type}`,
  {
    'am-tabs-sm': size.value === 'small',
    'am-tabs-lg': size.value === 'large',
    'am-tabs-centered': props.centered,
    'am-tabs-stretch': stretch.value,
    'am-tabs-sticky': props.sticky,
    'am-tabs-swipeable': props.swipeable,
  },
  props.rootClass,
  props.classes?.root,
])

defineExpose({
  /** the root element */
  nativeElement: rootRef,
})
</script>

<template>
  <div ref="rootRef" v-bind="$attrs" :class="classNames" :style="styles?.root">
    <div
      class="am-tabs-header"
      :class="classes?.header"
      :style="[sticky ? { top: addUnit(offsetTop) } : undefined, styles?.header]"
    >
      <div v-if="slots.leftExtra || isRenderable(extra.left)" class="am-tabs-extra">
        <slot name="leftExtra">
          <RenderNode :node="extra.left" />
        </slot>
      </div>
      <div ref="navRef" class="am-tabs-nav">
        <div ref="listRef" class="am-tabs-nav-list" role="tablist">
          <div
            v-for="(item, index) in items"
            :key="item.key"
            class="am-tabs-tab"
            :class="[
              { 'am-tabs-tab-active': item.key === activeKey, 'am-tabs-tab-disabled': item.disabled },
              classes?.item,
            ]"
            :style="styles?.item"
            role="tab"
            :tabindex="item.disabled ? -1 : 0"
            :aria-selected="item.key === activeKey"
            :aria-disabled="item.disabled || undefined"
            @click="handleTabClick(item, $event)"
            @keydown.enter="handleTabClick(item, $event)"
          >
            <span v-if="isRenderable(item.icon)" class="am-tabs-tab-icon">
              <RenderNode :node="item.icon" />
            </span>
            <span class="am-tabs-tab-label">
              <slot name="labelRender" :item="item" :index="index">
                <RenderNode :node="item.label" />
              </slot>
            </span>
          </div>
          <div
            v-if="type === 'line'"
            class="am-tabs-ink-bar"
            :class="[{ 'am-tabs-ink-bar-animated': inkAnimated && animated.inkBar }, classes?.indicator]"
            :style="inkStyle"
          />
        </div>
      </div>
      <div v-if="slots.rightExtra || isRenderable(extra.right)" class="am-tabs-extra">
        <slot name="rightExtra">
          <RenderNode :node="extra.right" />
        </slot>
      </div>
    </div>
    <div
      ref="bodyRef"
      class="am-tabs-body"
      :class="classes?.body"
      :style="styles?.body"
      @touchstart="handleTouchStart"
      @touchmove="handleTouchMove"
      @touchend="handleTouchEnd"
      @touchcancel="handleTouchEnd"
    >
      <div
        class="am-tabs-content"
        :class="{ 'am-tabs-content-track': trackMode, 'am-tabs-content-dragging': dragging }"
        :style="trackStyle"
      >
        <div
          v-for="(item, index) in items"
          :key="item.key"
          class="am-tabs-tabpane"
          :class="[{ 'am-tabs-tabpane-active': item.key === activeKey }, classes?.content, item.class]"
          :style="[styles?.content, item.style]"
          role="tabpanel"
          :aria-hidden="item.key !== activeKey"
        >
          <template v-if="shouldRender(item)">
            <slot name="contentRender" :item="item" :index="index">
              <RenderNode v-if="isRenderable(item.content ?? item.children)" :node="item.content ?? item.children" />
              <slot v-else :item="item" :index="index" />
            </slot>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
