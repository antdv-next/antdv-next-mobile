<script setup lang="ts">
import type { TypographyBaseEmits, TypographyBaseSlots, TypographyLinkProps } from './interface'
import { computed } from 'vue'
import TypographyBase from './TypographyBase.vue'

defineOptions({ name: 'AmTypographyLink' })

const props = withDefaults(defineProps<TypographyLinkProps>(), { ellipsis: false, copyable: false })
const emit = defineEmits<TypographyBaseEmits>()
defineSlots<TypographyBaseSlots>()

// href / target / rel are not props of the base: they land on the root `<a>` as attrs
const mergedRel = computed(() => (props.rel === undefined && props.target === '_blank' ? 'noopener noreferrer' : props.rel))
</script>

<template>
  <TypographyBase
    v-bind="props"
    kind="link"
    component="a"
    :ellipsis="!!ellipsis"
    :href="disabled ? undefined : href"
    :rel="mergedRel"
    @ellipsis="value => emit('ellipsis', value)"
    @expand="(expanded, event) => emit('expand', expanded, event)"
    @update:expanded="expanded => emit('update:expanded', expanded)"
    @copy="event => emit('copy', event)"
  >
    <slot />
    <template v-if="$slots.ellipsisSymbol" #ellipsisSymbol="ctx">
      <slot name="ellipsisSymbol" v-bind="ctx" />
    </template>
    <template v-if="$slots.copyIcon" #copyIcon="ctx">
      <slot name="copyIcon" v-bind="ctx" />
    </template>
  </TypographyBase>
</template>
