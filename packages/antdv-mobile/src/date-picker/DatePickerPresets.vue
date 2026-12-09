<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { VueNode } from '../_util/type'
import RenderNode from '../_util/RenderNode'
import Button from '../button/Button.vue'
import '../style'
import './style/index.css'

/** Internal: the shortcut row of DatePicker / RangePicker (`presets`). */
defineOptions({ name: 'AmDatePickerPresets', inheritAttrs: false })

defineProps<{
  presets: { label: VueNode }[]
  rootClass?: string
  rootStyle?: CSSProperties
}>()
const emit = defineEmits<{ select: [index: number] }>()
</script>

<template>
  <div class="am-date-picker-presets" :class="rootClass" :style="rootStyle">
    <Button
      v-for="(preset, index) in presets"
      :key="index"
      class="am-date-picker-preset"
      color="default"
      variant="filled"
      shape="round"
      size="small"
      @click="emit('select', index)"
    >
      <RenderNode :node="preset.label" />
    </Button>
  </div>
</template>
