<docs lang="zh-CN">
`showSearch` 在弹层顶部显示搜索框：输入后列出匹配的完整路径，点击即可直接选中。传入 `prefix` 可以在触发器前显示图标。
</docs>

<docs lang="en-US">
`showSearch` shows a search input at the top of the popup: typing lists the matching full paths, and tapping one selects it directly. Use `prefix` to show an icon before the value of the trigger.
</docs>

<script setup lang="ts">
import { EnvironmentOutlined } from '@antdv-next/icons'
import { h, ref } from 'vue'
import { regions } from './data'

const value = ref<string[]>([])
const prefix = h(EnvironmentOutlined)
</script>

<template>
  <am-cascader
    v-model:value="value"
    :options="regions"
    :show-search="{ placeholder: 'Search a district' }"
    :prefix="prefix"
    title="Region"
    allow-clear
  />
</template>
