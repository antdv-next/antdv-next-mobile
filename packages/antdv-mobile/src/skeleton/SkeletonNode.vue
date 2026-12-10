<script setup lang="ts">
import type { SkeletonNodeProps, SkeletonNodeSlots } from './interface'
import { computed } from 'vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmSkeletonNode', inheritAttrs: false })

const props = defineProps<SkeletonNodeProps>()
defineSlots<SkeletonNodeSlots>()

const classNames = computed(() => [
  'am-skeleton',
  'am-skeleton-element',
  { 'am-skeleton-active': props.active },
  props.rootClass,
  props.classes?.root,
])
</script>

<template>
  <div v-bind="$attrs" :class="classNames" :style="styles?.root">
    <div class="am-skeleton-node" :class="classes?.content" :style="styles?.content">
      <slot />
    </div>
  </div>
</template>
