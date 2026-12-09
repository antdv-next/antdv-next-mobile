<script setup lang="ts">
import type { FloatButtonGroupContext } from './context'
import { provide } from 'vue'
import { floatButtonGroupContextKey } from './context'

defineOptions({ name: 'AmFloatButtonGroupContextProvider', inheritAttrs: false })

/** Re-provides the group context for a sub tree (the trigger gets `trigger*` instead of `item*` semantics). */
const props = defineProps<{ value: FloatButtonGroupContext }>()

provide(floatButtonGroupContextKey, props.value)
</script>

<template>
  <slot />
</template>
