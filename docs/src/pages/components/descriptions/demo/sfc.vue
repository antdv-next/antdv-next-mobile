<docs lang="zh-CN">
不设置 `items` 时，可以在模板中用 `am-descriptions-item` 声明每一项，默认插槽为内容，`label` 插槽为标签。没有标签的项只展示内容。
</docs>

<docs lang="en-US">
Without `items`, declare each field in the template with `am-descriptions-item`: the default slot is the content and the `label` slot is the label. An item without label only shows its content.
</docs>

<script setup lang="ts">
import { ref } from 'vue'

const paid = ref(false)
</script>

<template>
  <am-descriptions title="Order Info" content-align="end">
    <template #extra>
      <am-switch v-model:checked="paid" size="small" />
    </template>
    <am-descriptions-item label="Product">
      Cloud Database
    </am-descriptions-item>
    <am-descriptions-item label="Status">
      <am-tag :color="paid ? 'success' : 'warning'">
        {{ paid ? 'Paid' : 'Unpaid' }}
      </am-tag>
    </am-descriptions-item>
    <am-descriptions-item v-if="paid" label="Paid at">
      2026-01-01 18:00
    </am-descriptions-item>
    <am-descriptions-item>
      <template #label>
        <b>Amount</b>
      </template>
      <b>$60.00</b>
    </am-descriptions-item>
    <am-descriptions-item>
      <am-button block :type="paid ? 'default' : 'primary'" @click="paid = !paid">
        {{ paid ? 'Refund' : 'Pay now' }}
      </am-button>
    </am-descriptions-item>
  </am-descriptions>
</template>
