<docs lang="zh-CN">
通过 `indicator` 设置指示条的宽度与对齐方式：`size` 为函数时参数是当前标签的宽度。`scrollPosition` 决定激活标签滚动到标签栏的哪个位置。
</docs>

<docs lang="en-US">
Use `indicator` to set the width and alignment of the ink bar: when `size` is a function it receives the width of the active tab. `scrollPosition` decides where the active tab is scrolled to in the tab bar.
</docs>

<script setup lang="ts">
import type { TabsIndicator } from '@antdv-next/mobile'

const full: TabsIndicator = { size: origin => origin }
const start: TabsIndicator = { size: origin => origin - 48, align: 'start' }

const items = Array.from({ length: 3 }, (_, i) => ({
  key: i,
  label: `Tab ${i + 1}`,
  content: `Content of tab ${i + 1}`,
}))

const channels = ['Following', 'For you', 'Hot', 'Tech', 'Sports', 'Finance', 'Travel', 'Food', 'Games'].map(label => ({
  key: label,
  label,
  content: `Content of ${label}`,
}))
</script>

<template>
  <am-tabs :items="items" :indicator="full" :styles="{ content: { padding: '16px' } }" />
  <am-tabs
    :items="items"
    :indicator="start"
    :styles="{ content: { padding: '16px' } }"
  />
  <am-tabs
    :items="channels"
    default-active-key="Tech"
    scroll-position="start"
    :indicator="{ size: 12 }"
    :styles="{ content: { padding: '16px' } }"
  />
</template>
