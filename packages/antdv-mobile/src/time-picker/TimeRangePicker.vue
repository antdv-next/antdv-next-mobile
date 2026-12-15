<script setup lang="ts">
import type { RenderNodeFn } from '../_util/type'
import type { DatePickerMode, DatePickerShowTime } from '../date-picker/interface'
import type { PickerOption } from '../picker-view/interface'
import type {
  TimePickerColumnType,
  TimeRangePickerEmits,
  TimeRangePickerExpose,
  TimeRangePickerProps,
  TimeRangePickerRange,
  TimeRangePickerSlots,
  TimeRangePickerValue,
} from './interface'
import { computed, shallowRef } from 'vue'
import { cls } from '../_util'
import RangePicker from '../date-picker/RangePicker.vue'
import { getDefaultTimeFormat } from './util'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmTimeRangePicker', inheritAttrs: false })

const props = withDefaults(defineProps<TimeRangePickerProps>(), {
  use12Hours: undefined,
  showHour: undefined,
  showMinute: undefined,
  showSecond: undefined,
  hideDisabledOptions: false,
  separator: undefined,
  allowEmpty: false,
  open: undefined,
  defaultOpen: false,
  disabled: undefined,
  allowClear: false,
  trigger: true,
  prefix: undefined,
  suffix: undefined,
  suffixIcon: undefined,
  getContainer: undefined,
  glass: undefined,
  maskClosable: true,
  destroyOnHidden: false,
  virtual: undefined,
  renderExtraFooter: undefined,
})
const emit = defineEmits<TimeRangePickerEmits>()
defineSlots<TimeRangePickerSlots>()

/** the RangePicker instance: `toggle`, `focus`, `blur`, `nativeElement` */
const pickerRef = shallowRef<Partial<TimeRangePickerExpose> | null>()

const defaultFormat = computed(() => getDefaultTimeFormat(props))

/** RangePicker in `time` mode does the work; `showTime` carries the column switches. */
const showTime = computed<DatePickerShowTime>(() => ({
  showHour: props.showHour,
  showMinute: props.showMinute,
  showSecond: props.showSecond,
}))

const filter = computed(() => {
  const fn = props.filter
  return fn ? (type: string, options: PickerOption[]) => fn(type as TimePickerColumnType, options) : undefined
})
/** the mode the date picker passes is always `'time'` here */
const extraFooter = computed(() => props.renderExtraFooter as RenderNodeFn<DatePickerMode>)
const renderLabel = computed(() => {
  const fn = props.renderLabel
  return fn ? (type: string, value: number) => fn(type as TimePickerColumnType, value) : undefined
})

/** `confirm` is the mobile picker event, `ok` the PC name of the same moment */
function onConfirm(times: TimeRangePickerValue, timeStrings: [string, string]) {
  emit('ok', times)
  emit('confirm', times, timeStrings)
}

const expose: TimeRangePickerExpose = {
  toggle: (open?: boolean, range?: TimeRangePickerRange) => pickerRef.value?.toggle?.(open, range),
  focus: (options?: FocusOptions) => pickerRef.value?.focus?.(options),
  blur: () => pickerRef.value?.blur?.(),
  get nativeElement() {
    return pickerRef.value?.nativeElement ?? null
  },
}
defineExpose(expose)
</script>

<template>
  <RangePicker
    v-bind="$attrs"
    :id="id"
    ref="pickerRef"
    class="am-time-picker am-time-range-picker"
    picker="time"
    :value="value"
    :default-value="defaultValue"
    :value-format="valueFormat"
    :format="format ?? defaultFormat"
    :show-time="showTime"
    :use12-hours="use12Hours"
    :hour-step="hourStep"
    :minute-step="minuteStep"
    :second-step="secondStep"
    :disabled-time="disabledTime"
    :hide-disabled-options="hideDisabledOptions"
    :default-picker-value="defaultOpenValue"
    :filter="filter"
    :render-label="renderLabel"
    :item-height="itemHeight"
    :visible-item-count="visibleItemCount"
    :virtual="virtual"
    :render-extra-footer="extraFooter"
    :placeholder="placeholder"
    :separator="separator"
    :allow-empty="allowEmpty"
    :open="open"
    :default-open="defaultOpen"
    :disabled="disabled"
    :allow-clear="allowClear"
    :status="status"
    :variant="variant"
    :size="size"
    :trigger="trigger"
    :prefix="prefix"
    :suffix="suffix"
    :suffix-icon="suffixIcon"
    :title="title"
    :ok-text="okText"
    :cancel-text="cancelText"
    :get-container="getContainer"
    :glass="glass"
    :z-index="zIndex"
    :mask-closable="maskClosable"
    :destroy-on-hidden="destroyOnHidden"
    :root-class="cls('am-time-picker-root', rootClass)"
    :classes="classes"
    :styles="styles"
    @update:value="emit('update:value', $event)"
    @update:open="emit('update:open', $event)"
    @open-change="emit('openChange', $event)"
    @change="(times, timeStrings) => emit('change', times, timeStrings)"
    @calendar-change="(times, timeStrings, info) => emit('calendarChange', times, timeStrings, info)"
    @confirm="onConfirm"
    @cancel="emit('cancel')"
    @clear="emit('clear')"
  >
    <template v-if="$slots.default" #default="slotProps">
      <slot v-bind="slotProps" />
    </template>
    <template v-if="$slots.title" #title>
      <slot name="title" />
    </template>
    <template v-if="$slots.prefix" #prefix>
      <slot name="prefix" />
    </template>
    <template v-if="$slots.suffix" #suffix="info">
      <slot name="suffix" v-bind="info" />
    </template>
    <template v-if="$slots.suffixIcon" #suffixIcon>
      <slot name="suffixIcon" />
    </template>
    <template v-if="$slots.separator" #separator>
      <slot name="separator" />
    </template>
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
    <template v-if="$slots.renderExtraFooter" #renderExtraFooter>
      <slot name="renderExtraFooter" mode="time" />
    </template>
  </RangePicker>
</template>
