<script setup lang="ts">
import type { SkeletonAvatarProps } from './interface'
import { computed } from 'vue'
import { getSizeStyle } from '../_util'
import { useSize } from '../config-provider/context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmSkeletonAvatar', inheritAttrs: false })

const props = withDefaults(defineProps<SkeletonAvatarProps>(), { shape: 'circle' })

// A numeric size is a length, everything else falls back to ConfigProvider `componentSize`.
const ctxSize = useSize(() => (typeof props.size === 'number' ? undefined : props.size))
const mergedSize = computed(() => (typeof props.size === 'number' ? props.size : ctxSize.value))

const classNames = computed(() => [
  'am-skeleton',
  'am-skeleton-element',
  { 'am-skeleton-active': props.active },
  props.rootClass,
  props.classes?.root,
])

const contentClass = computed(() => [
  'am-skeleton-avatar',
  `am-skeleton-avatar-${props.shape}`,
  {
    'am-skeleton-avatar-sm': mergedSize.value === 'small',
    'am-skeleton-avatar-lg': mergedSize.value === 'large',
  },
  props.classes?.content,
])

const contentStyle = computed(() => [
  typeof props.size === 'number' ? getSizeStyle(props.size) : undefined,
  props.styles?.content,
])
</script>

<template>
  <div v-bind="$attrs" :class="classNames" :style="styles?.root">
    <span :class="contentClass" :style="contentStyle" />
  </div>
</template>
