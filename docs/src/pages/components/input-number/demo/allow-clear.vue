<docs lang="zh-CN">
`allowClear` 在有内容时显示清除按钮，清空后的值为 `null`，适合选填的数值字段。`decimalSeparator` 设置展示与输入时使用的小数点分隔符，例如使用逗号的地区。
</docs>

<docs lang="en-US">
`allowClear` shows a clear button when there is content; the cleared value is `null`, which suits optional numeric fields. `decimalSeparator` sets the decimal separator used when displaying and typing, e.g. for locales that use a comma.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const amount = ref<number | null>(1280)
const weight = ref<number | null>(1.5)
</script>

<template>
  <am-flex vertical gap="middle">
    <am-input-number v-model:value="amount" mode="input" allow-clear :min="0" prefix="¥" placeholder="Optional amount" />
    <am-input-number v-model:value="weight" mode="input" allow-clear decimal-separator="," :step="0.5" suffix="kg" placeholder="Weight" />
    <am-flex align="center" gap="middle">
      <am-input-number v-model:value="weight" decimal-separator="," :step="0.5" :min="0" />
      <span>{{ weight ?? 'empty' }}</span>
    </am-flex>
  </am-flex>
</template>
