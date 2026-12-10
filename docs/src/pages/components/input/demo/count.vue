<docs lang="zh-CN">
`count` 定制计数：`max` 是软上限，超出后计数变红但不阻止输入；`strategy` 自定义计数方式；`exceedFormatter` 在超出时裁剪。`v-model:value` 支持 `.trim` / `.number` / `.lazy` 修饰符。
</docs>

<docs lang="en-US">
`count` customizes counting: `max` is a soft limit that turns the counter red without blocking the keyboard, `strategy` changes how characters are counted and `exceedFormatter` cuts the overflow. `v-model:value` supports the `.trim` / `.number` / `.lazy` modifiers.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const nickname = ref('Ant Design Mobile')
const emoji = ref('🔥🔥🔥')
const note = ref('')
const amount = ref<string | number>('')
const name = ref('')

// counts by code point, so an emoji is one character
const emojiCount = {
  show: true,
  max: 5,
  strategy: (text: string) => Array.from(text).length,
  exceedFormatter: (text: string, { max }: { max: number }) => Array.from(text).slice(0, max).join(''),
}
const noteCount = {
  max: 20,
  show: ({ count, maxLength }: { count: number, maxLength?: number }) => `${(maxLength ?? 0) - count} left`,
}
</script>

<template>
  <am-flex vertical gap="small">
    <am-input v-model:value="nickname" placeholder="Soft limit" :count="{ show: true, max: 10 }" />
    <am-input
      v-model:value="emoji"
      placeholder="Emoji counts as one"
      :count="emojiCount"
    />
    <am-textarea
      v-model:value="note"
      placeholder="Feedback"
      :count="noteCount"
    />
    <am-input v-model:value.number="amount" placeholder="Amount (.number)" input-mode="decimal" :suffix="typeof amount" />
    <am-input v-model:value.trim.lazy="name" placeholder="Name (.trim.lazy)" :suffix="`'${name}'`" />
  </am-flex>
</template>
