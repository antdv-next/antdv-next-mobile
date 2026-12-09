<docs lang="zh-CN">
设置 `range.draggableTrack` 后，按住两个滑块之间的轨道可以整体拖动，区间宽度保持不变。
</docs>

<docs lang="en-US">
With `range.draggableTrack`, press the track between the two handles to drag the whole range. Its width stays the same.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<[number, number]>([8, 12])
</script>

<template>
  <am-slider v-model:value="value" :range="{ draggableTrack: true }" :min="0" :max="24" />
  <div class="demo-slider-text">
    Time window: {{ value[0] }}:00 - {{ value[1] }}:00
  </div>
</template>

<style scoped>
.demo-slider-text {
  color: var(--am-color-text-secondary);
  font-size: var(--am-font-size);
}
</style>
