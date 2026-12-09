<docs lang="zh-CN">
`openFileDialogOnClick` 设为 `false` 后点击上传按钮不再直接打开文件选择，可以先弹出动作面板让用户选择来源，再调用 `chooseFile()`。`accept` 传入 `{ format, filter }` 可以在原生 `accept` 不生效的 WebView 中用函数过滤文件。
</docs>

<docs lang="en-US">
With `openFileDialogOnClick` set to `false`, tapping the upload button no longer opens the file chooser, so an action sheet can ask for the source first and then call `chooseFile()`. Passing `{ format, filter }` to `accept` filters the files with a function in WebViews that ignore the native `accept`.
</docs>

<script setup lang="ts">
import type { ActionSheetAction, UploadAcceptConfig, UploadFile, UploadRef } from '@antdv-next/mobile'
import { nextTick, ref } from 'vue'

const fileList = ref<UploadFile[]>([])
const uploadRef = ref<UploadRef>()
const open = ref(false)
const capture = ref<'environment'>()

const accept: UploadAcceptConfig = {
  format: 'image/*',
  filter: file => file.type.startsWith('image/'),
}
const actions: ActionSheetAction[] = [
  { key: 'camera', text: 'Take photo' },
  { key: 'album', text: 'Choose from album' },
]

function onClick(event: MouseEvent) {
  // only the upload button asks for the source
  if ((event.target as HTMLElement).closest('.am-upload-trigger'))
    open.value = true
}

async function onAction(action: ActionSheetAction) {
  capture.value = action.key === 'camera' ? 'environment' : undefined
  await nextTick()
  uploadRef.value?.chooseFile()
}
</script>

<template>
  <div @click="onClick">
    <am-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :accept="accept"
      :capture="capture"
      :open-file-dialog-on-click="false"
    />
  </div>
  <am-action-sheet v-model:open="open" :actions="actions" cancel-text="Cancel" @action="onAction" />
</template>
