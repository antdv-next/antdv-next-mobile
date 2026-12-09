<script setup lang="ts">
import type { DividerProps, DividerSlots } from './interface'
import { computed } from 'vue'
import { useOrientation } from '../_util/hooks'
import { flattenChildren } from '../_util/vnode'
import { useConfig, useSize } from '../config-provider/context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmDivider', inheritAttrs: false })

const props = withDefaults(defineProps<DividerProps>(), {
  titlePlacement: 'center',
  vertical: undefined,
  dashed: false,
  plain: true,
})
const slots = defineSlots<DividerSlots>()

const size = useSize(() => props.size)
const { direction } = useConfig()

// same precedence as PC `useOrientation`: orientation > vertical > type (legacy)
const [, isVertical] = useOrientation(() => props.orientation, () => props.vertical, () => props.type)
const variant = computed(() => props.variant ?? (props.dashed ? 'dashed' : 'solid'))
// `left` / `right` are physical (legacy) values: mirrored in RTL, as on PC
const placement = computed(() => {
  const rtl = direction.value === 'rtl'
  if (props.titlePlacement === 'left')
    return rtl ? 'end' : 'start'
  if (props.titlePlacement === 'right')
    return rtl ? 'start' : 'end'
  return props.titlePlacement
})

// Slot content is inspected while rendering (by the root `:class`) so that it stays reactive:
// a slot that only yields comments (`v-if`) or blank text is a plain line, as on PC (`filterEmpty`).
let hasText = false
function collectText() {
  hasText = !isVertical.value && flattenChildren(slots.default?.()).length > 0
  return hasText
}
const getHasText = () => hasText

function getClassNames(withText: boolean) {
  return [
    'am-divider',
    isVertical.value ? 'am-divider-vertical' : 'am-divider-horizontal',
    `am-divider-${variant.value}`,
    {
      'am-divider-with-text': withText,
      [`am-divider-with-text-${placement.value}`]: withText,
      'am-divider-plain': props.plain,
      'am-divider-sm': size.value === 'small',
      'am-divider-md': size.value === 'middle',
    },
    props.rootClass,
    // same as PC: without a title the root is the rail
    !withText && props.classes?.rail,
    props.classes?.root,
  ]
}
</script>

<template>
  <div
    v-bind="$attrs"
    :class="getClassNames(collectText())"
    :style="getHasText() ? styles?.root : [styles?.root, styles?.rail]"
    role="separator"
    :aria-orientation="isVertical ? 'vertical' : 'horizontal'"
  >
    <template v-if="getHasText()">
      <div class="am-divider-rail am-divider-rail-start" :class="classes?.rail" :style="styles?.rail" />
      <span class="am-divider-content" :class="classes?.content" :style="styles?.content">
        <slot />
      </span>
      <div class="am-divider-rail am-divider-rail-end" :class="classes?.rail" :style="styles?.rail" />
    </template>
  </div>
</template>
