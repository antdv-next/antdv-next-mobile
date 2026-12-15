<script setup lang="ts">
import type { ButtonColorType } from '../button/interface'
import type { ModalAction, ModalClosableConfig, ModalEmits, ModalProps, ModalSlots } from './interface'
import { CloseOutlined } from '@antdv-next/icons'
import { computed, reactive, useId } from 'vue'
import { Spinner } from '../_base'
import { cls, isPromise, isRenderable } from '../_util'
import RenderNode from '../_util/RenderNode'
import Button from '../button/Button.vue'
import { useLocale } from '../locale'
import Popup from '../popup/Popup.vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmModal', inheritAttrs: false })

const props = withDefaults(defineProps<ModalProps>(), {
  open: false,
  title: undefined,
  content: undefined,
  footer: undefined,
  okText: undefined,
  cancelText: undefined,
  closeIcon: undefined,
  okType: 'primary',
  confirmLoading: false,
  okCancel: true,
  closable: false,
  mask: true,
  maskClosable: undefined,
  centered: true,
  keyboard: true,
  destroyOnHidden: false,
  forceRender: false,
  getContainer: undefined,
  glass: undefined,
  scrollLock: true,
  loading: false,
  closeOnAction: false,
})
const emit = defineEmits<ModalEmits>()
const slots = defineSlots<ModalSlots>()

const locale = useLocale('Modal')
const commonLocale = useLocale('common')
const titleId = useId()

const hasTitle = computed(() => !!slots.title || isRenderable(props.title))
const hasBody = computed(() => props.loading || !!slots.default || isRenderable(props.content))
const hasHeader = computed(() => !!slots.header || !!props.image)

/** `closable: true` is `{}`; `null` when there is no close button */
const closableConfig = computed<ModalClosableConfig | null>(() => {
  if (!props.closable)
    return null
  return typeof props.closable === 'object' ? props.closable : {}
})
const mergedCloseIcon = computed(() => closableConfig.value?.closeIcon ?? props.closeIcon)
const showClose = computed(() => !!closableConfig.value && mergedCloseIcon.value !== null && mergedCloseIcon.value !== false)

// same precedence as the PC `useMergedMask`: mask.closable > maskClosable > true
const maskConfig = computed(() => (props.mask !== null && typeof props.mask === 'object' ? props.mask : undefined))
const mergedMask = computed(() => (maskConfig.value ? maskConfig.value.enabled !== false : !!props.mask))
const mergedMaskClosable = computed(() => maskConfig.value?.closable ?? props.maskClosable ?? true)
const maskClass = computed(() => cls({ 'am-modal-mask-blur': !!maskConfig.value?.blur }, props.classes?.mask))

const hasActions = computed(() => Array.isArray(props.actions) && props.actions.length > 0)
/** `footer: null | false` removes the footer; `undefined` renders the default buttons */
const footerMode = computed<'none' | 'custom' | 'actions' | 'default'>(() => {
  // same as PC: no footer while the content is loading
  if (props.loading)
    return 'none'
  if (slots.footer)
    return 'custom'
  if (props.footer === null || props.footer === false)
    return 'none'
  if (props.footer !== undefined)
    return 'custom'
  return hasActions.value ? 'actions' : 'default'
})
const verticalActions = computed(() => (props.actions?.length ?? 0) > 2)

const okColor = computed<ButtonColorType>(() => {
  if (props.okType === 'danger')
    return 'danger'
  return props.okType === 'primary' || props.okType === 'link' ? 'primary' : 'default'
})

function handleCancel(event?: Event) {
  // same as PC: the dialog can not be dismissed while the ok request is in flight
  if (props.confirmLoading)
    return
  emit('cancel', event)
  emit('update:open', false)
  closableConfig.value?.onClose?.()
}

function handleClose(event: MouseEvent) {
  if (!closableConfig.value?.disabled)
    handleCancel(event)
}

function handleOk(event: MouseEvent) {
  emit('ok', event)
  closableConfig.value?.onClose?.()
}

// ---------- actions ----------
const actionLoading = reactive<Record<string, boolean>>({})

function handleAction(action: ModalAction, index: number) {
  if (action.disabled || actionLoading[String(action.key)])
    return
  const finish = () => {
    emit('action', action, index)
    if (props.closeOnAction)
      emit('update:open', false)
  }
  const result = action.onClick?.(action)
  if (isPromise(result)) {
    const key = String(action.key)
    actionLoading[key] = true
    result.then(
      () => {
        actionLoading[key] = false
        finish()
      },
      () => {
        actionLoading[key] = false
      },
    )
  }
  else {
    finish()
  }
}

function getActionColor(action: ModalAction): ButtonColorType {
  if (action.danger)
    return 'danger'
  return action.bold ? 'primary' : 'default'
}

function onAfterOpenChange(open: boolean) {
  emit('afterOpenChange', open)
  if (!open) {
    emit('afterClose')
    closableConfig.value?.afterClose?.()
  }
}
</script>

<template>
  <Popup
    v-bind="$attrs"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby ?? (hasTitle && !ariaLabel ? titleId : undefined)"
    :aria-describedby="ariaDescribedby"
    :open="open"
    placement="center"
    :mask="mergedMask"
    :mask-closable="mergedMaskClosable"
    :keyboard="keyboard"
    :lock-scroll="scrollLock"
    :destroy-on-hidden="destroyOnHidden"
    :force-render="forceRender"
    :get-container="getContainer"
    :glass="glass"
    :z-index="zIndex"
    :width="width"
    :root-class="cls('am-modal-root', rootClass)"
    :classes="{ root: classes?.root, mask: maskClass, body: cls('am-modal', classes?.container) }"
    :styles="{ root: { ...rootStyle, ...styles?.root }, mask: styles?.mask, body: styles?.container }"
    @close="handleCancel"
    @after-open-change="onAfterOpenChange"
  >
    <button
      v-if="showClose"
      type="button"
      class="am-modal-close"
      :class="[classes?.close, { 'am-modal-close-disabled': closableConfig?.disabled }]"
      :style="styles?.close"
      :aria-label="commonLocale.close"
      :disabled="closableConfig?.disabled || undefined"
      @click="handleClose"
    >
      <slot name="closeIcon">
        <RenderNode v-if="isRenderable(mergedCloseIcon)" :node="mergedCloseIcon" />
        <CloseOutlined v-else />
      </slot>
    </button>
    <div class="am-modal-content">
      <div v-if="hasHeader" class="am-modal-header" :class="classes?.header" :style="styles?.header">
        <slot name="header">
          <img class="am-modal-image" :src="image" alt="">
        </slot>
      </div>
      <div v-if="hasTitle" :id="titleId" class="am-modal-title" :class="classes?.title" :style="styles?.title">
        <slot name="title">
          <RenderNode :node="title" />
        </slot>
      </div>
      <div v-if="hasBody" class="am-modal-body" :class="classes?.body" :style="styles?.body">
        <div v-if="loading" class="am-modal-loading" role="status" :aria-label="commonLocale.loading">
          <Spinner />
        </div>
        <slot v-else>
          <RenderNode :node="content" />
        </slot>
      </div>
    </div>
    <div
      v-if="footerMode !== 'none'"
      class="am-modal-footer"
      :class="[
        classes?.footer,
        {
          'am-modal-footer-custom': footerMode === 'custom',
          'am-modal-footer-vertical': footerMode === 'actions' && verticalActions,
        },
      ]"
      :style="styles?.footer"
    >
      <slot
        v-if="footerMode === 'custom'"
        name="footer"
        :ok="handleOk"
        :cancel="handleCancel"
        :confirm-loading="confirmLoading"
      >
        <RenderNode :node="footer" />
      </slot>
      <template v-else-if="footerMode === 'actions'">
        <Button
          v-for="(action, index) in actions"
          :key="action.key"
          class="am-modal-action"
          :class="{ 'am-modal-action-bold': action.bold }"
          variant="text"
          :color="getActionColor(action)"
          :disabled="action.disabled"
          :loading="!!actionLoading[String(action.key)]"
          @click="handleAction(action, index)"
        >
          <RenderNode :node="action.text" />
        </Button>
      </template>
      <template v-else>
        <Button
          v-if="okCancel"
          class="am-modal-action am-modal-action-cancel"
          variant="text"
          color="default"
          v-bind="cancelButtonProps"
          @click="handleCancel"
        >
          <slot name="cancelText">
            <RenderNode v-if="isRenderable(cancelText)" :node="cancelText" />
            <template v-else>
              {{ locale.cancelText }}
            </template>
          </slot>
        </Button>
        <Button
          class="am-modal-action am-modal-action-ok am-modal-action-bold"
          variant="text"
          :color="okColor"
          v-bind="okButtonProps"
          :loading="confirmLoading || okButtonProps?.loading"
          @click="handleOk"
        >
          <slot name="okText">
            <RenderNode v-if="isRenderable(okText)" :node="okText" />
            <template v-else>
              {{ okCancel ? locale.okText : locale.justOkText }}
            </template>
          </slot>
        </Button>
      </template>
    </div>
  </Popup>
</template>
