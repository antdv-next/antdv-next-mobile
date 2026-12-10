<docs lang="zh-CN">
`circle` 和 `dashboard` 同样支持 `steps`，渲染为分段圆环。`steps.gap` 控制分段间距，`strokeColor` 传入数组可以为每一段设置颜色。
</docs>

<docs lang="en-US">
`circle` and `dashboard` also support `steps` and render a segmented ring. `steps.gap` sets the space between the segments, and an array passed to `strokeColor` gives each segment its own color.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const step = ref(3)
const total = 5
</script>

<template>
  <am-flex vertical gap="middle">
    <am-flex wrap gap="middle" align="center">
      <am-progress type="circle" :percent="50" :steps="8" :size="88" />
      <am-progress type="circle" :percent="75" :steps="{ count: 12, gap: 4 }" :size="88" :stroke-width="10" />
      <am-progress
        type="dashboard"
        :percent="(step / total) * 100"
        :steps="total"
        :size="88"
        :stroke-color="['#52c41a', '#52c41a', '#faad14', '#faad14', '#ff4d4f']"
        :format="() => `${step}/${total}`"
      />
    </am-flex>
    <am-space>
      <am-button size="small" :disabled="step <= 0" @click="step--">
        Prev
      </am-button>
      <am-button size="small" type="primary" :disabled="step >= total" @click="step++">
        Next
      </am-button>
    </am-space>
  </am-flex>
</template>
