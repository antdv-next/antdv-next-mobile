<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { FlexProps, FlexSlots } from './interface'
import { computed } from 'vue'
import { addUnit } from '../_util'
import { useOrientation } from '../_util/hooks'
import { mergeAttrsStyle } from '../_util/vnode'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmFlex', inheritAttrs: false })

const props = withDefaults(defineProps<FlexProps>(), {
  vertical: undefined,
  wrap: undefined,
  component: 'div',
})
defineSlots<FlexSlots>()

const presetGaps = ['small', 'middle', 'medium', 'large']

// same precedence as everywhere else (PC `useOrientation`): `orientation` > `vertical`
const [, isVertical] = useOrientation(() => props.orientation, () => props.vertical)
/** antdv-next calls the 16px preset `medium`; it is the same as `middle`. */
const presetGap = computed(() => {
  if (typeof props.gap !== 'string' || !presetGaps.includes(props.gap))
    return undefined
  return props.gap === 'medium' ? 'middle' : props.gap
})

const classNames = computed(() => [
  'am-flex',
  {
    'am-flex-vertical': isVertical.value,
    'am-flex-wrap': props.wrap === true || props.wrap === 'wrap',
    [`am-flex-gap-${presetGap.value}`]: !!presetGap.value,
  },
  props.rootClass,
])

const mergedStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}
  if (typeof props.wrap === 'string' && props.wrap !== 'wrap')
    style.flexWrap = props.wrap
  if (props.justify)
    style.justifyContent = props.justify
  if (props.align)
    style.alignItems = props.align
  if (props.flex !== undefined)
    style.flex = props.flex
  if (!presetGap.value && props.gap !== undefined && props.gap !== null)
    style.gap = addUnit(props.gap)
  return style
})
</script>

<template>
  <component :is="component" v-bind="$attrs" :class="classNames" :style="mergeAttrsStyle(mergedStyle, $attrs.style)">
    <slot />
  </component>
</template>
