<docs lang="zh-CN">
点击 `+N` 会在气泡中展示被折叠的头像。`max.popover` 接受 Popover 的属性，可调整位置，或用 `content` 替换默认的头像列表。
</docs>

<docs lang="en-US">
Tap `+N` to show the folded avatars in a popover. `max.popover` accepts the props of Popover: change the placement, or replace the default list of avatars with `content`.
</docs>

<script setup lang="ts">
const names = ['A', 'K', 'M', 'N', 'S', 'T']
</script>

<template>
  <am-space vertical size="middle">
    <am-avatar-group :max="{ count: 2 }">
      <am-avatar v-for="name in names" :key="name" class="blue">
        {{ name }}
      </am-avatar>
    </am-avatar-group>
    <am-avatar-group :max="{ count: 3, popover: { placement: 'bottomLeft', title: 'Members', content: 'N, S and T' } }">
      <am-avatar v-for="name in names" :key="name" class="green">
        {{ name }}
      </am-avatar>
    </am-avatar-group>
  </am-space>
</template>

<style scoped>
.green {
  --am-avatar-bg: var(--am-color-success);
}

.blue {
  --am-avatar-bg: var(--am-color-primary);
}
</style>
