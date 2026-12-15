<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import type {
  DatePickerEmits,
  DatePickerPopupSemanticClassNames,
  DatePickerPopupSemanticStyles,
  DatePickerProps,
  DatePickerSlots,
  DatePickerValue,
} from './interface'
import { computed, markRaw, shallowRef, watch } from 'vue'
import { isRenderable } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useLocale } from '../locale'
import PickerPopup from '../picker/PickerPopup.vue'
import PickerTrigger from '../picker/PickerTrigger.vue'
import { normalizePopupClasses, normalizePopupStyles, usePickerField } from '../picker/usePickerField'
import DatePickerPresets from './DatePickerPresets.vue'
import DatePickerView from './DatePickerView.vue'
import { createDateContext, formatDate, getOpenDate, isDateSelectable, settleDate, toDayjs, toValue } from './util'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmDatePicker', inheritAttrs: false })

const props = withDefaults(defineProps<DatePickerProps>(), {
  picker: 'date',
  showTime: false,
  use12Hours: undefined,
  hideDisabledOptions: undefined,
  open: undefined,
  defaultOpen: false,
  disabled: undefined,
  allowClear: false,
  trigger: true,
  prefix: undefined,
  suffix: undefined,
  suffixIcon: undefined,
  renderExtraFooter: undefined,
  getContainer: undefined,
  glass: undefined,
  maskClosable: true,
  destroyOnHidden: false,
  virtual: undefined,
})
const emit = defineEmits<DatePickerEmits>()
defineSlots<DatePickerSlots>()

const locale = useLocale('DatePicker')
const timeLocale = useLocale('TimePicker')
const ctx = computed(() => createDateContext(props, locale.value))
const fallbackFormat = computed(() => (typeof ctx.value.format === 'string' ? ctx.value.format : undefined))
const parse = (value: DatePickerValue | null | undefined) => toDayjs(value, props.valueFormat, fallbackFormat.value)

const { open, setOpen, toggle, disabled, commit, setTriggerRef, expose } = usePickerField(props, (value) => {
  emit('update:open', value)
  emit('openChange', value)
})

const [value, setValue] = useControlled<DatePickerProps, 'value', DatePickerValue | null>(props, 'value', {
  defaultValue: () => props.defaultValue ?? null,
})

const valueDate = computed(() => parse(value.value))
const label = computed(() => formatDate(ctx.value, valueDate.value))

/** date of the wheels while the popup is open */
const pending = shallowRef<Dayjs>()
const initialDate = () => settleDate(ctx.value, valueDate.value ?? getOpenDate(props, fallbackFormat.value))
const confirmDate = computed(() => pending.value && settleDate(ctx.value, pending.value))
const canConfirm = computed(() => !!confirmDate.value && isDateSelectable(ctx.value, confirmDate.value))

watch(open, (val) => {
  if (val)
    pending.value = initialDate()
}, { immediate: true })
watch(valueDate, () => {
  if (open.value)
    pending.value = initialDate()
})

function update(date: Dayjs | null) {
  const next = date ? toValue(ctx.value, markRaw(date)) : null
  setValue(next)
  emit('update:value', next)
  emit('change', next, formatDate(ctx.value, date ?? undefined))
  commit()
}

function select(date: Dayjs) {
  pending.value = date
  const next = toValue(ctx.value, date)
  const text = formatDate(ctx.value, date)
  emit('select', next, text)
  emit('calendarChange', next, text)
}

function onSelect(next: DatePickerValue) {
  select(next as Dayjs)
}

/** a preset moves the wheels, the value is committed on confirm */
function onPreset(index: number) {
  const preset = props.presets?.[index]
  const date = parse(typeof preset?.value === 'function' ? preset.value() : preset?.value)
  if (date)
    select(settleDate(ctx.value, date))
}

function onConfirm() {
  const date = confirmDate.value
  if (!date || !canConfirm.value)
    return
  if (!valueDate.value || !valueDate.value.isSame(date))
    update(date)
  emit('ok', toValue(ctx.value, date))
  emit('confirm', toValue(ctx.value, date), formatDate(ctx.value, date))
  setOpen(false)
}

function onCancel() {
  emit('cancel')
  setOpen(false)
}

function onClear() {
  update(null)
  emit('clear')
}

const popupClasses = computed(() => normalizePopupClasses<DatePickerPopupSemanticClassNames>(props.classes?.popup))
const popupStyles = computed(() => normalizePopupStyles<DatePickerPopupSemanticStyles>(props.styles?.popup))

defineExpose(expose)
</script>

<template>
  <slot v-if="$slots.default" :open="open" :value="value" :label="label" :disabled="disabled" :toggle="toggle" />
  <PickerTrigger
    v-else-if="trigger"
    v-bind="$attrs"
    :id="id"
    :ref="setTriggerRef"
    class="am-date-picker"
    :label="label"
    :placeholder="placeholder ?? (picker === 'time' ? timeLocale.placeholder : locale.placeholder)"
    :open="open"
    :disabled="disabled"
    :allow-clear="allowClear"
    :status="status"
    :variant="variant"
    :size="size"
    :prefix="prefix"
    :suffix="suffix"
    :suffix-icon="suffixIcon"
    :root-class="rootClass"
    :classes="classes"
    :styles="styles"
    @click="toggle()"
    @clear="onClear"
  >
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix" />
    </template>
    <template v-if="$slots.suffix" #suffix="info">
      <slot name="suffix" v-bind="info" />
    </template>
    <template v-if="$slots.suffixIcon" #suffixIcon>
      <slot name="suffixIcon" />
    </template>
  </PickerTrigger>
  <PickerPopup
    :open="open"
    :confirm-disabled="!canConfirm"
    :title="title"
    :ok-text="okText"
    :cancel-text="cancelText"
    :get-container="getContainer"
    :glass="glass"
    :z-index="zIndex"
    :mask-closable="maskClosable"
    :destroy-on-hidden="destroyOnHidden"
    :root-class="rootClass"
    :popup-class="classes?.popup"
    :popup-style="styles?.popup"
    @confirm="onConfirm"
    @cancel="onCancel"
  >
    <template v-if="$slots.title" #title>
      <slot name="title" />
    </template>
    <slot name="header" />
    <DatePickerPresets
      v-if="presets?.length"
      :presets="presets"
      :root-class="popupClasses.presets"
      :root-style="popupStyles.presets"
      @select="onPreset"
    />
    <DatePickerView
      :value="pending"
      :picker="picker"
      :show-time="showTime"
      :format="format"
      :min-date="ctx.min"
      :max-date="ctx.max"
      :disabled-date="disabledDate"
      :disabled-time="disabledTime"
      :use12-hours="use12Hours"
      :hour-step="hourStep"
      :minute-step="minuteStep"
      :second-step="secondStep"
      :hide-disabled-options="hideDisabledOptions"
      :filter="filter"
      :render-label="renderLabel"
      :item-height="itemHeight"
      :visible-item-count="visibleItemCount"
      :virtual="virtual"
      :classes="{ root: popupClasses.content, item: popupClasses.item }"
      :styles="{ root: popupStyles.content, item: popupStyles.item }"
      @change="onSelect"
    />
    <slot name="footer" />
    <template v-if="$slots.renderExtraFooter || isRenderable(renderExtraFooter)" #footer>
      <slot name="renderExtraFooter" :mode="picker">
        <RenderNode :node="renderExtraFooter" :params="picker" />
      </slot>
    </template>
  </PickerPopup>
</template>
