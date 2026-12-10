<docs lang="zh-CN">
`content` 传入数组即可指定多行文字水印；数组项为 `{ text, font }` 对象时，可为该行单独设置字体样式（与组件级 `font` 合并）。
</docs>

<docs lang="en-US">
Pass an array to `content` to specify a multi-line text watermark. An item of the form `{ text, font }` gives that line its own font (merged over the component level `font`).
</docs>

<script setup lang="ts">
import type { WatermarkContent } from '@antdv-next/mobile'

const lines: WatermarkContent[] = [
  { text: 'Antdv Mobile', font: { fontWeight: 'bold', fontSize: 18 } },
  { text: 'ID 10086', font: { fontSize: 12 } },
]
</script>

<template>
  <am-flex vertical gap="middle">
    <am-watermark :content="['Antdv Mobile', 'Happy Working']" :gap="[60, 80]">
      <div style="height: 160px" />
    </am-watermark>
    <am-watermark :content="lines" :gap="[60, 80]">
      <div style="height: 160px" />
    </am-watermark>
  </am-flex>
</template>
