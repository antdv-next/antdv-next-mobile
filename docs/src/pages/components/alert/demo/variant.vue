<docs lang="zh-CN">
`variant="filled"` 隐藏边框，仅保留浅色背景。默认的 `outlined` 带有同色边框。
</docs>

<docs lang="en-US">
`variant="filled"` hides the border and keeps the light background only. The default `outlined` has a border of the same color.
</docs>

<template>
  <am-flex vertical gap="small">
    <am-alert variant="filled" title="Success Text" type="success" show-icon />
    <am-alert variant="filled" title="Info Text" type="info" show-icon />
    <am-alert
      variant="filled"
      title="Warning Text"
      description="Further details about this warning."
      type="warning"
      show-icon
    />
    <am-alert variant="outlined" title="Outlined (default)" type="error" show-icon />
  </am-flex>
</template>
