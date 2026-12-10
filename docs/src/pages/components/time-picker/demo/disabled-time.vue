<docs lang="zh-CN">
`disabledTime` 与 PC 端用法一致，返回不可选的时、分、秒，对应选项置灰且会被自动跳过。设置 `hideDisabledOptions` 可以直接隐藏这些选项。
</docs>

<docs lang="en-US">
`disabledTime` works the same as on PC: it returns the hours, minutes and seconds that cannot be selected, and the corresponding options are grayed out and skipped automatically. Set `hideDisabledOptions` to hide these options instead.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const range = (start: number, end: number) => Array.from({ length: end - start }, (_, index) => start + index)

function disabledTime() {
  return {
  // only 9:00 - 18:00 is selectable, 12:00 is the lunch break
    disabledHours: () => [...range(0, 9), 12, ...range(19, 24)],
    disabledMinutes: (hour: number) => (hour === 18 ? range(1, 60) : []),
  }
}

const a = ref(null)
const b = ref(null)
</script>

<template>
  <am-flex vertical gap="small">
    <am-time-picker v-model:value="a" format="HH:mm" :disabled-time="disabledTime" placeholder="Disabled hours grayed out" />
    <am-time-picker v-model:value="b" format="HH:mm" :disabled-time="disabledTime" hide-disabled-options placeholder="Off-hours hidden" />
  </am-flex>
</template>
