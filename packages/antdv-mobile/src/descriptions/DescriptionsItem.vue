<script setup lang="ts">
import type { DescriptionsItemProps, DescriptionsItemSlots } from './interface'

/**
 * Declarative item of `Descriptions`. It renders nothing by itself:
 * the parent reads its props and slots from the default slot and lays the cells out.
 */
defineOptions({ name: 'AmDescriptionsItem', inheritAttrs: false })

defineProps<DescriptionsItemProps>()
defineSlots<DescriptionsItemSlots>()
</script>

<template>
  <slot v-if="false" />
</template>
