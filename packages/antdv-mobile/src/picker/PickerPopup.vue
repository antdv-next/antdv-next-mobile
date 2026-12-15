<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { GetContainer, VueNode } from '../_util/type'
import type { PickerFieldPopupSemanticClassNames, PickerFieldPopupSemanticStyles } from './interface'
import { computed } from 'vue'
import { cls, isRenderable } from '../_util'
import RenderNode from '../_util/RenderNode'
import { useLocale } from '../locale'
import Popup from '../popup/Popup.vue'
import { normalizePopupClasses, normalizePopupStyles } from './usePickerField'
import '../style'
import './style/index.css'

/** Internal: bottom popup with a `cancel · title · confirm` header shared by every picker field. */
defineOptions({ name: 'AmPickerPopup', inheritAttrs: false })

const props = withDefaults(defineProps<{
  open?: boolean
  title?: VueNode
  /** content below the default slot (PC `renderExtraFooter`), the `footer` slot wins */
  footer?: VueNode
  okText?: string
  cancelText?: string
  showConfirm?: boolean
  showCancel?: boolean
  confirmDisabled?: boolean
  getContainer?: GetContainer
  glass?: boolean
  zIndex?: number
  maskClosable?: boolean
  destroyOnHidden?: boolean
  rootClass?: string
  /** `classes.popup` of the field: a class for the popup body, or `{ root, header, title, footer }` */
  popupClass?: string | PickerFieldPopupSemanticClassNames
  /** `styles.popup` of the field: a style for the popup body, or `{ root, header, title, footer }` */
  popupStyle?: CSSProperties | PickerFieldPopupSemanticStyles
}>(), {
  open: false,
  title: undefined,
  footer: undefined,
  showConfirm: true,
  showCancel: true,
  confirmDisabled: false,
  getContainer: undefined,
  glass: undefined,
  maskClosable: true,
  destroyOnHidden: false,
})
const emit = defineEmits<{ confirm: [], cancel: [], afterOpenChange: [open: boolean] }>()
defineSlots<{ default?: () => any, title?: () => any, footer?: () => any }>()

const locale = useLocale('Picker')
const popupClasses = computed(() => normalizePopupClasses(props.popupClass))
const popupStyles = computed(() => normalizePopupStyles(props.popupStyle))
</script>

<template>
  <Popup
    :open="open"
    placement="bottom"
    round
    :get-container="getContainer"
    :glass="glass"
    :z-index="zIndex"
    :mask-closable="maskClosable"
    :destroy-on-hidden="destroyOnHidden"
    :root-class="cls('am-picker-popup-root', rootClass)"
    :classes="{ body: cls('am-picker-popup', popupClasses.root) }"
    :styles="{ body: popupStyles.root }"
    @close="emit('cancel')"
    @after-open-change="emit('afterOpenChange', $event)"
  >
    <div class="am-picker-popup-header" :class="popupClasses.header" :style="popupStyles.header">
      <button v-if="showCancel" type="button" class="am-picker-popup-button am-picker-popup-cancel" @click="emit('cancel')">
        {{ cancelText ?? locale.cancelText }}
      </button>
      <div class="am-picker-popup-title" :class="popupClasses.title" :style="popupStyles.title">
        <slot name="title">
          <RenderNode :node="title" />
        </slot>
      </div>
      <button
        v-if="showConfirm"
        type="button"
        class="am-picker-popup-button am-picker-popup-confirm"
        :disabled="confirmDisabled"
        @click="emit('confirm')"
      >
        {{ okText ?? locale.okText }}
      </button>
    </div>
    <slot />
    <div
      v-if="$slots.footer || isRenderable(footer)"
      class="am-picker-popup-footer"
      :class="popupClasses.footer"
      :style="popupStyles.footer"
    >
      <slot name="footer">
        <RenderNode :node="footer" />
      </slot>
    </div>
  </Popup>
</template>
