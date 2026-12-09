<docs lang="zh-CN">
`TimePicker.RangePicker`（`<am-time-range-picker>`）与 PC 端一致，`v-model:value` 绑定 `[开始, 结束]`。点击触发器的开始或结束部分，弹层会停在对应的页签；`disabledTime` 的第二个参数是当前所在的一端。
</docs>

<docs lang="en-US">
`TimePicker.RangePicker` (`<am-time-range-picker>`) is the same as PC: `v-model:value` binds `[start, end]`. Tap the start or the end part of the trigger and the popup lands on that tab; the second argument of `disabledTime` is the side being selected.
</docs>

<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import { ClockCircleOutlined } from '@antdv-next/icons'
import { ref } from 'vue'

const range = (start: number, end: number) => Array.from({ length: end - start }, (_, index) => start + index)

// opens between 8:00 and 12:00, closes between 13:00 and 22:00
function disabledTime(_date: Dayjs, side: 'start' | 'end') {
  return { disabledHours: () => (side === 'start' ? range(13, 24) : [...range(0, 13), 23]) }
}

const a = ref<[Dayjs | null, Dayjs | null] | null>(null)
const b = ref<[string | null, string | null] | null>(['09:00', '18:00'])
</script>

<template>
  <am-flex vertical gap="small">
    <am-time-range-picker v-model:value="a" title="Do not disturb" allow-clear />
    <am-time-range-picker
      v-model:value="b"
      format="HH:mm"
      value-format="HH:mm"
      :minute-step="30"
      :disabled-time="disabledTime"
      hide-disabled-options
      title="Business hours"
    >
      <template #prefix>
        <ClockCircleOutlined />
      </template>
    </am-time-range-picker>
    <div class="demo-result">
      {{ b ? b.map(time => time ?? '-').join(' ~ ') : 'Not selected' }}
    </div>
  </am-flex>
</template>

<style scoped>
.demo-result {
  color: var(--am-color-text-tertiary);
  font-size: 13px;
}
</style>
