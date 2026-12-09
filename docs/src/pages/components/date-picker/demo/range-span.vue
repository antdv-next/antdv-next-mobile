<docs lang="zh-CN">
与 PC 端一致，`disabledDate` 的 `info.from` 是本次选择中已选的开始日期（仅在结束滚轮上提供），可用来限制范围的跨度。`showTime.defaultOpenValue` 设置没有值时两端滚轮停靠的时间。
</docs>

<docs lang="en-US">
Same as PC, `info.from` of `disabledDate` is the start chosen in this selection (given on the end wheel only), which makes it easy to limit the span of the range. `showTime.defaultOpenValue` sets the time both wheels open on when there is no value.
</docs>

<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import { ref } from 'vue'

type RangeValue = [Dayjs | null, Dayjs | null] | null

const week = ref<RangeValue>(null)
const days = ref<RangeValue>(null)

// the end is at most 6 days after the start
function disabledDate(current: Dayjs, info: { from?: Dayjs }) {
  return !!info.from && current.diff(info.from, 'day') > 6
}
</script>

<template>
  <am-flex vertical gap="small">
    <am-range-picker v-model:value="week" :disabled-date="disabledDate" title="Up to 7 days" />
    <am-range-picker
      v-model:value="days"
      :show-time="{ format: 'HH:mm', defaultOpenValue: ['00:00', '23:59'] }"
      title="Whole days"
    />
  </am-flex>
</template>
