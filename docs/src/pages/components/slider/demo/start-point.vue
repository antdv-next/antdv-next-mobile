<docs lang="zh-CN">
通过 `startPoint` 设置已选轨道的起点，适合以某个值为中心向两侧调节的场景。
</docs>

<docs lang="en-US">
Use `startPoint` to set where the selected track starts, which suits values adjusted in both directions around a center.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref(20)
</script>

<template>
  <am-slider v-model:value="value" :min="-50" :max="50" :start-point="0" :marks="{ 0: '0' }" />
  <div class="demo-slider-text">
    Exposure: {{ value > 0 ? '+' : '' }}{{ value }}
  </div>
</template>

<style scoped>
.demo-slider-text {
  color: var(--am-color-text-secondary);
  font-size: var(--am-font-size);
}
</style>
