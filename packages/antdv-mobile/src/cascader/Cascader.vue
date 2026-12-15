<script setup lang="ts">
import type {
  CascaderEmits,
  CascaderOption,
  CascaderPopupSemanticClassNames,
  CascaderPopupSemanticStyles,
  CascaderProps,
  CascaderSlots,
  CascaderValue,
  CascaderViewExpose,
} from './interface'
import { computed, nextTick, ref, watch } from 'vue'
import { isObject } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useLocale } from '../locale'
import PickerPopup from '../picker/PickerPopup.vue'
import PickerTrigger from '../picker/PickerTrigger.vue'
import { normalizePopupClasses, normalizePopupStyles, usePickerField } from '../picker/usePickerField'
import CascaderView from './CascaderView.vue'
import { getLabels, getSelectedOptions } from './util'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmCascader', inheritAttrs: false })

const props = withDefaults(defineProps<CascaderProps>(), {
  changeOnSelect: false,
  optionRender: undefined,
  notFoundContent: undefined,
  showSearch: false,
  loading: false,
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
})
const emit = defineEmits<CascaderEmits>()
defineSlots<CascaderSlots>()

const locale = useLocale('Cascader')

const { open, setOpen, toggle, disabled, commit, setTriggerRef, expose } = usePickerField(props, (value) => {
  emit('update:open', value)
  emit('openChange', value)
})

const [value, setValue] = useControlled<CascaderProps, 'value', CascaderValue[]>(props, 'value', {
  defaultValue: () => props.defaultValue ?? [],
})

/** path of the popup, committed on confirm (`changeOnSelect`) or when a leaf is selected */
const pending = ref<CascaderValue[]>(value.value.slice())
const viewRef = ref<CascaderViewExpose>()
watch(open, (val) => {
  if (val) {
    pending.value = value.value.slice()
    // the view stays mounted while the popup is hidden: bring the selection back into view
    nextTick(() => nextTick(() => {
      viewRef.value?.scrollToSelected()
      if (isObject(props.showSearch) && props.showSearch.autoFocus)
        viewRef.value?.focusSearch()
    }))
  }
  else {
    viewRef.value?.clearSearch()
  }
})
watch(value, (val) => {
  pending.value = val.slice()
})

const selectedOptions = computed(() => getSelectedOptions(props.options, value.value, props.fieldNames))
const labels = computed(() => getLabels(props.options, value.value, props.fieldNames))
const label = computed(() => labels.value.join(' / '))

// `classes.popup`: a class for the popup body, or one class per part (PC `popup.root / list / listItem`)
const popupClasses = computed(() => normalizePopupClasses<CascaderPopupSemanticClassNames>(props.classes?.popup))
const popupStyles = computed(() => normalizePopupStyles<CascaderPopupSemanticStyles>(props.styles?.popup))
/** parts that live inside the view; `root` / `header` / `title` belong to the popup */
const viewClasses = computed(() => {
  const { search, tabs, tab, list, listItem } = popupClasses.value
  return { search, tabs, tab, list, listItem }
})
const viewStyles = computed(() => {
  const { search, tabs, tab, list, listItem } = popupStyles.value
  return { search, tabs, tab, list, listItem }
})

function update(next: CascaderValue[], selected: CascaderOption[]) {
  setValue(next)
  emit('update:value', next)
  emit('change', next, selected)
  commit()
}

function finish(next: CascaderValue[]) {
  const selected = getSelectedOptions(props.options, next, props.fieldNames)
  const changed = next.length !== value.value.length || next.some((item, index) => item !== value.value[index])
  if (changed)
    update(next, selected)
  emit('confirm', next, selected)
  setOpen(false)
}

function onViewChange(next: CascaderValue[]) {
  pending.value = next
}

function onFinish(next: CascaderValue[]) {
  // without `changeOnSelect` a leaf completes the selection, no confirm button needed
  if (open.value && !props.changeOnSelect)
    finish(next)
}

function onCancel() {
  emit('cancel')
  setOpen(false)
}

function onClear() {
  update([], [])
  emit('clear')
}

defineExpose(expose)
</script>

<template>
  <slot
    v-if="$slots.default"
    :open="open"
    :value="value"
    :label="label"
    :selected-options="selectedOptions"
    :disabled="disabled"
    :toggle="toggle"
  />
  <PickerTrigger
    v-else-if="trigger"
    v-bind="$attrs"
    :id="id"
    :ref="setTriggerRef"
    class="am-cascader"
    :label="label"
    :placeholder="placeholder ?? locale.placeholder"
    :open="open"
    :disabled="disabled"
    :allow-clear="allowClear"
    :loading="loading"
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
    <slot name="displayRender" :labels="labels" :selected-options="selectedOptions">
      <RenderNode v-if="displayRender" :node="displayRender(labels, selectedOptions)" />
      <template v-else>
        {{ label }}
      </template>
    </slot>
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
    :title="title"
    :ok-text="okText"
    :cancel-text="cancelText"
    :show-confirm="changeOnSelect"
    :confirm-disabled="loading || !pending.length"
    :get-container="getContainer"
    :glass="glass"
    :z-index="zIndex"
    :mask-closable="maskClosable"
    :destroy-on-hidden="destroyOnHidden"
    :root-class="rootClass"
    :popup-class="popupClasses"
    :popup-style="popupStyles"
    @confirm="finish(pending)"
    @cancel="onCancel"
  >
    <template v-if="$slots.title" #title>
      <slot name="title" />
    </template>
    <CascaderView
      ref="viewRef"
      :value="pending"
      :options="options"
      :field-names="fieldNames"
      :change-on-select="changeOnSelect"
      :load-data="loadData"
      :option-render="optionRender"
      :not-found-content="notFoundContent"
      :show-search="showSearch"
      :loading="loading"
      :disabled="disabled"
      :classes="viewClasses"
      :styles="viewStyles"
      :virtual="virtual"
      :list-height="listHeight"
      :list-item-height="listItemHeight"
      @change="onViewChange"
      @finish="onFinish"
      @select="(option, level) => emit('select', option, level)"
      @tab-change="emit('tabChange', $event)"
      @search="emit('search', $event)"
    >
      <template v-if="$slots.optionRender" #optionRender="info">
        <slot name="optionRender" v-bind="info" />
      </template>
      <template v-if="$slots.option" #option="info">
        <slot name="option" v-bind="info" />
      </template>
      <template v-if="$slots.notFoundContent" #notFoundContent>
        <slot name="notFoundContent" />
      </template>
    </CascaderView>
  </PickerPopup>
</template>
