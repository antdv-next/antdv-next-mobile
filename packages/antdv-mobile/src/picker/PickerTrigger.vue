<script setup lang="ts">
import type { RenderNodeFn, SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { Variant } from '../form/context'
import type {
  PickerAllowClearConfig,
  PickerFieldSemanticClassNames,
  PickerFieldSemanticStyles,
  PickerSuffixRenderInfo,
} from './interface'
import { CloseCircleFilled, DownOutlined, RightOutlined } from '@antdv-next/icons'
import { computed, ref } from 'vue'
import { useCompactItemContext } from '../_base/compact'
import Spinner from '../_base/Spinner.vue'
import { isObject, isRenderable } from '../_util'
import RenderNode from '../_util/RenderNode'
import { useDisabled, useSize } from '../config-provider/context'
import { useFormItemInputContext, useMergedStatus, useVariant } from '../form/context'
import { useLocale } from '../locale'
import '../style'
import './style/index.css'

/** Internal: the input-like trigger shared by every picker field. */
defineOptions({ name: 'AmPickerTrigger', inheritAttrs: false })

const props = withDefaults(defineProps<{
  /** text of the current value, empty -> placeholder */
  label?: VueNode
  placeholder?: string
  open?: boolean
  disabled?: boolean
  /** `true`, or `{ clearIcon, disabled, label }` */
  allowClear?: boolean | PickerAllowClearConfig
  /** show a spinner instead of the default suffix icon */
  loading?: boolean
  status?: ValidateStatus
  variant?: Variant
  size?: SizeType
  /** content before the value, the `prefix` slot wins */
  prefix?: VueNode
  /** suffix, the `suffix` slot wins. `null` / `false` hides it */
  suffix?: RenderNodeFn<PickerSuffixRenderInfo>
  /** @deprecated use `suffix` */
  suffixIcon?: VueNode
  id?: string
  rootClass?: string
  classes?: PickerFieldSemanticClassNames
  styles?: PickerFieldSemanticStyles
}>(), {
  disabled: undefined,
  allowClear: false,
  loading: false,
  prefix: undefined,
  suffix: undefined,
  suffixIcon: undefined,
})
const emit = defineEmits<{ click: [event: Event], clear: [event: MouseEvent] }>()
const slots = defineSlots<{
  default?: () => any
  prefix?: () => any
  suffix?: (info: PickerSuffixRenderInfo) => any
  /** @deprecated use `suffix` */
  suffixIcon?: () => any
}>()

const rootRef = ref<HTMLElement | null>(null)
const formItem = useFormItemInputContext()
const inputLocale = useLocale('Input')
const compact = useCompactItemContext()
const size = useSize(() => props.size ?? compact.size.value)
const disabled = useDisabled(() => props.disabled)
const status = useMergedStatus(() => props.status)
const variant = useVariant(() => props.variant)

const hasValue = computed(() => isRenderable(props.label))
const clearConfig = computed<PickerAllowClearConfig>(() => isObject(props.allowClear) ? props.allowClear : {})
const showClear = computed(() => !!props.allowClear && !clearConfig.value.disabled && hasValue.value && !disabled.value)

/** `suffix` is the PC name, `suffixIcon` its deprecated alias */
const mergedSuffix = computed(() => props.suffix !== undefined ? props.suffix : props.suffixIcon)
const suffixInfo = computed<PickerSuffixRenderInfo>(() => ({ open: !!props.open, loading: props.loading }))
const showSuffix = computed(() => !!slots.suffix || !!slots.suffixIcon || (mergedSuffix.value !== null && mergedSuffix.value !== false))

const classNames = computed(() => [
  'am-picker-trigger',
  `am-picker-trigger-${variant.value}`,
  {
    'am-picker-trigger-sm': size.value === 'small',
    'am-picker-trigger-lg': size.value === 'large',
    'am-picker-trigger-open': props.open,
    'am-picker-trigger-disabled': disabled.value,
    'am-picker-trigger-loading': props.loading,
    [`am-picker-trigger-status-${status.value}`]: status.value === 'error' || status.value === 'warning',
  },
  compact.classes.value,
  props.rootClass,
  props.classes?.root,
])

function onClick(event: Event) {
  if (!disabled.value)
    emit('click', event)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    onClick(event)
  }
}

function onClear(event: MouseEvent) {
  event.stopPropagation()
  emit('clear', event)
}

defineExpose({
  focus: (options?: FocusOptions) => rootRef.value?.focus(options),
  blur: () => rootRef.value?.blur(),
  /** root element of the trigger */
  nativeElement: rootRef,
})
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id ?? formItem.id.value"
    ref="rootRef"
    :class="classNames"
    :style="styles?.root"
    role="combobox"
    aria-haspopup="dialog"
    :aria-expanded="!!open"
    :aria-disabled="disabled || undefined"
    :aria-busy="loading || undefined"
    :tabindex="disabled ? -1 : 0"
    @click="onClick"
    @keydown="onKeydown"
  >
    <span
      v-if="$slots.prefix || isRenderable(prefix)"
      class="am-picker-trigger-prefix"
      :class="classes?.prefix"
      :style="styles?.prefix"
    >
      <slot name="prefix">
        <RenderNode :node="prefix" />
      </slot>
    </span>
    <span
      class="am-picker-trigger-content"
      :class="[classes?.content, !hasValue && ['am-picker-trigger-placeholder', classes?.placeholder]]"
      :style="[styles?.content, !hasValue && styles?.placeholder]"
    >
      <template v-if="hasValue">
        <slot>
          <RenderNode :node="label" />
        </slot>
      </template>
      <template v-else>{{ placeholder }}</template>
    </span>
    <span
      v-if="showClear"
      class="am-picker-trigger-suffix am-picker-trigger-clear"
      :class="[classes?.suffix, classes?.clear]"
      :style="[styles?.suffix, styles?.clear]"
      role="button"
      :aria-label="clearConfig.label ?? inputLocale.clear"
      @click="onClear"
    >
      <RenderNode v-if="isRenderable(clearConfig.clearIcon)" :node="clearConfig.clearIcon" />
      <CloseCircleFilled v-else />
    </span>
    <span
      v-else-if="showSuffix"
      class="am-picker-trigger-suffix"
      :class="classes?.suffix"
      :style="styles?.suffix"
    >
      <slot name="suffix" v-bind="suffixInfo">
        <RenderNode v-if="suffix !== undefined" :node="suffix" :params="suffixInfo" />
        <slot v-else name="suffixIcon">
          <RenderNode v-if="suffixIcon !== undefined" :node="suffixIcon" />
          <Spinner v-else-if="loading" />
          <!-- a borderless field sits in a list cell: use the cell arrow -->
          <RightOutlined v-else-if="variant === 'borderless'" />
          <DownOutlined v-else />
        </slot>
      </slot>
    </span>
  </div>
</template>
