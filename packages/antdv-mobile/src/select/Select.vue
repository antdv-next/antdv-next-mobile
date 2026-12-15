<script setup lang="ts">
import type { VirtualListExpose, VirtualListScrollToConfig } from '../virtual-list/interface'
import type {
  SelectEmits,
  SelectExpose,
  SelectFieldNames,
  SelectFilterOption,
  SelectLabeledValue,
  SelectOption,
  SelectOptionRenderInfo,
  SelectPopupSemanticClassNames,
  SelectPopupSemanticStyles,
  SelectProps,
  SelectSlots,
  SelectValue,
  SelectValueType,
} from './interface'
import { CheckOutlined, SearchOutlined } from '@antdv-next/icons'
import { computed, nextTick, ref, watch } from 'vue'
import { Spinner } from '../_base'
import { addUnit, isObject, isRenderable, toArray } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useConfig } from '../config-provider/context'
import { useUnit } from '../config-provider/unit'
import { useLocale } from '../locale'
import PickerPopup from '../picker/PickerPopup.vue'
import PickerTrigger from '../picker/PickerTrigger.vue'
import { normalizePopupClasses, normalizePopupStyles, usePickerField } from '../picker/usePickerField'
import VirtualList from '../virtual-list/VirtualList.vue'
import SelectMenu from './SelectMenu'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmSelect', inheritAttrs: false })

const props = withDefaults(defineProps<SelectProps>(), {
  labelInValue: false,
  showSearch: false,
  filterOption: undefined,
  optionRender: undefined,
  labelRender: undefined,
  notFoundContent: undefined,
  maxTagPlaceholder: undefined,
  menuItemSelectedIcon: undefined,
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
const emit = defineEmits<SelectEmits>()
const slots = defineSlots<SelectSlots>()

const locale = useLocale('Select')
const searchLocale = useLocale('InputSearch')
const config = useConfig()

const { open, setOpen, toggle, disabled, commit, setTriggerRef, expose } = usePickerField(props, (value) => {
  emit('update:open', value)
  emit('openChange', value)
})

const multiple = computed(() => props.mode === 'multiple')
const names = computed<Required<Omit<SelectFieldNames, 'groupLabel'>> & Pick<SelectFieldNames, 'groupLabel'>>(() => ({ label: 'label', value: 'value', options: 'options', ...props.fieldNames }))

// ---------- options ----------
interface FlatItem {
  group: boolean
  key: string
  /** key of the group the item sits in */
  parent?: string
  label: string
  value?: SelectValue
  disabled: boolean
  option: SelectOption
}

function flatten(options: SelectOption[] | undefined, parentDisabled = false, prefix = '', parent?: string): FlatItem[] {
  const list: FlatItem[] = []
  ;(options ?? []).forEach((option, index) => {
    const children = option[names.value.options] as SelectOption[] | undefined
    const key = `${prefix}${index}`
    if (Array.isArray(children)) {
      list.push({ group: true, key: `g-${key}`, parent, label: String(option[names.value.groupLabel ?? names.value.label] ?? ''), disabled: true, option })
      list.push(...flatten(children, parentDisabled || !!option.disabled, `${key}-`, `g-${key}`))
    }
    else {
      const value = option[names.value.value] as SelectValue
      list.push({ group: false, key: `o-${key}`, parent, label: String(option[names.value.label] ?? value ?? ''), value, disabled: parentDisabled || !!option.disabled, option })
    }
  })
  return list
}

const flatItems = computed(() => flatten(props.options))
const optionMap = computed(() => {
  const map = new Map<SelectValue, FlatItem>()
  flatItems.value.forEach((item) => {
    if (!item.group && item.value !== undefined && !map.has(item.value))
      map.set(item.value, item)
  })
  return map
})

// ---------- value ----------
const [value, setValue] = useControlled<SelectProps, 'value', SelectValueType | null>(props, 'value', {
  defaultValue: () => props.defaultValue ?? null,
})

const isLabeled = (item: unknown): item is SelectLabeledValue => isObject(item) && 'value' in item

/** committed values with their labels: option label > `labelInValue` label > the value itself */
const selectedItems = computed<SelectLabeledValue[]>(() =>
  toArray(value.value as SelectValue | SelectLabeledValue | (SelectValue | SelectLabeledValue)[] | null)
    .filter(item => item !== undefined && item !== null && item !== '')
    .map((item) => {
      const raw = isLabeled(item) ? item.value : item
      return { value: raw, label: optionMap.value.get(raw)?.label ?? (isLabeled(item) ? item.label : String(raw)) }
    }),
)
const selectedValues = computed(() => selectedItems.value.map(item => item.value))

/** checked values of the popup in multiple mode, committed on confirm */
const pending = ref<SelectValue[]>(selectedValues.value.slice())
watch(open, (val) => {
  if (val)
    pending.value = selectedValues.value.slice()
})
watch(selectedValues, (val) => {
  pending.value = val.slice()
})

const activeValues = computed(() => (multiple.value ? pending.value : selectedValues.value))
const isSelected = (item: FlatItem) => item.value !== undefined && activeValues.value.includes(item.value)
const reachedMax = computed(() => multiple.value && props.maxCount !== undefined && pending.value.length >= props.maxCount)
const isDisabled = (item: FlatItem) => item.disabled || (reachedMax.value && !isSelected(item))

function toOutput(values: SelectValue[]): SelectValueType | null {
  const items = values.map((val) => {
    if (!props.labelInValue)
      return val
    const known = selectedItems.value.find(item => item.value === val)
    return { value: val, label: optionMap.value.get(val)?.label ?? known?.label ?? String(val) }
  })
  if (multiple.value)
    return items as SelectValueType
  return items[0] ?? null
}

function update(values: SelectValue[]) {
  const next = toOutput(values)
  const options = values.map(val => optionMap.value.get(val)?.option).filter((option): option is SelectOption => !!option)
  setValue(next)
  emit('update:value', next)
  emit('change', next, multiple.value ? options : options[0])
  commit()
}

const sameValues = (a: SelectValue[], b: SelectValue[]) => a.length === b.length && a.every((val, index) => val === b[index])

// ---------- label of the trigger ----------
const separator = computed(() => (config.locale.value.locale.startsWith('zh') ? '、' : ', '))
const shownItems = computed(() => {
  const items = selectedItems.value
  return multiple.value && props.maxTagCount !== undefined ? items.slice(0, Math.max(props.maxTagCount, 0)) : items
})
const omittedItems = computed(() => selectedItems.value.slice(shownItems.value.length))
const omittedText = computed(() => (omittedItems.value.length ? `+${omittedItems.value.length}...` : ''))
const label = computed(() => {
  const text = shownItems.value.map(item => item.label).join(separator.value)
  if (!omittedItems.value.length)
    return text
  return text ? `${text} ${omittedText.value}` : omittedText.value
})
/** the `maxTagPlaceholder` slot receives the omitted values themselves, like PC */
const omittedRender = computed(() => slots.maxTagPlaceholder ?? props.maxTagPlaceholder)
const customLabel = computed(() => !!slots.labelRender || props.labelRender !== undefined || omittedRender.value !== undefined)

// ---------- search ----------
const searchConfig = computed(() => (isObject(props.showSearch) ? props.showSearch : {}))
/**
 * `showSearch.searchValue` > `searchValue`. Same semantics as PC (`@v-c/select`): the prop sets the text
 * whenever it changes, typing always updates it, so the box never fights the keyboard (IME, caret).
 */
const searchValueProp = computed(() => searchConfig.value.searchValue ?? props.searchValue)
const searchValue = ref(searchValueProp.value ?? '')
watch(searchValueProp, (val) => {
  if (val !== undefined)
    searchValue.value = val
})
function setSearchValue(val: string) {
  searchValue.value = val
  emit('update:searchValue', val)
  emit('search', val)
}
const searchRef = ref<HTMLInputElement>()

const filteredItems = computed(() => {
  const input = searchValue.value.trim()
  const filter: SelectFilterOption = searchConfig.value.filterOption ?? props.filterOption ?? true
  if (!props.showSearch || !input || filter === false)
    return flatItems.value
  const keyword = input.toLowerCase()
  // like PC (`@v-c/select`): an empty `optionFilterProp` (`''` / `[]`) means "not set", the default match applies
  const filterProp = searchConfig.value.optionFilterProp ?? props.optionFilterProp
  const filterKeys = filterProp ? toArray(filterProp) : []
  const includes = (text: unknown) => String(text ?? '').toLowerCase().includes(keyword)
  const match = (item: FlatItem) => {
    if (typeof filter === 'function')
      return filter(input, item.option)
    if (filterKeys.length)
      return filterKeys.some(key => includes(item.option[key]))
    return includes(item.label) || includes(item.option.description)
  }
  const matched = flatItems.value.filter(item => item.group || match(item))
  // drop group titles that lost all of their options
  return matched.filter((item, index) => !item.group || (matched[index + 1] && !matched[index + 1].group))
})

interface SortNode {
  item: FlatItem
  children: SortNode[]
}

/** like PC: `filterSort` orders the top level (options and groups) and the options inside every group */
const visibleItems = computed(() => {
  const filterSort = searchConfig.value.filterSort ?? props.filterSort
  if (!filterSort)
    return filteredItems.value
  const info = { searchValue: searchValue.value }
  const roots: SortNode[] = []
  const groups = new Map<string, SortNode>()
  filteredItems.value.forEach((item) => {
    const node: SortNode = { item, children: [] }
    if (item.group)
      groups.set(item.key, node)
    const siblings = (item.parent !== undefined && groups.get(item.parent)?.children) || roots
    siblings.push(node)
  })
  const sorted: FlatItem[] = []
  const walk = (nodes: SortNode[]) => {
    nodes.sort((a, b) => filterSort(a.item.option, b.item.option, info)).forEach((node) => {
      sorted.push(node.item)
      walk(node.children)
    })
  }
  walk(roots)
  return sorted
})
const isEmpty = computed(() => !visibleItems.value.some(item => !item.group))

// ---------- list (virtualized) ----------
/** fallback of `--am-select-option-height`, the estimate used before a row is measured */
/** in units; `listItemHeight` is a number on the design of the user */
const DEFAULT_ITEM_HEIGHT = 48
const { unitsToDesign } = useUnit()

const listRef = ref<VirtualListExpose>()
const listData = computed(() => (props.loading ? [] : visibleItems.value))
/** rows are measured unless every row is known to be exactly `listItemHeight` tall */
const fixedHeight = computed(() =>
  props.listItemHeight !== undefined
  && !slots.optionRender
  && !slots.option
  && props.optionRender === undefined
  && !flatItems.value.some(item => item.group || item.option.description),
)
function optionInfo(item: FlatItem, index: number): SelectOptionRenderInfo {
  return { option: item.option, info: { index }, index, selected: isSelected(item) }
}

const popupClasses = computed(() => normalizePopupClasses<SelectPopupSemanticClassNames>(props.classes?.popup))
const popupStyles = computed(() => normalizePopupStyles<SelectPopupSemanticStyles>(props.styles?.popup))
const menuRender = computed(() => slots.popupRender ?? props.popupRender)
const panelStyle = computed(() => ({
  '--am-select-list-max-height': addUnit(props.listHeight),
  '--am-select-option-height': addUnit(props.listItemHeight),
}))

/** brings the (first) selected option to the middle of the list, or resets the scroll position */
function scrollToSelected() {
  const list = listRef.value
  if (!list)
    return false
  const first = activeValues.value[0]
  const key = first === undefined ? undefined : optionMap.value.get(first)?.key
  if (key !== undefined && visibleItems.value.some(item => item.key === key))
    list.scrollTo({ key, align: 'center' })
  else
    list.scrollTo(0)
  return true
}

let pendingScroll = false
function onAfterOpenChange(val: boolean) {
  // the list was not mounted yet when the popup opened
  if (val && pendingScroll)
    scrollToSelected()
  pendingScroll = false
}

function onSearch(event: Event) {
  setSearchValue((event.target as HTMLInputElement).value)
  listRef.value?.scrollTo(0)
}

watch(open, (val) => {
  if (val) {
    nextTick(() => {
      pendingScroll = !scrollToSelected()
    })
    if (searchConfig.value.autoFocus)
      nextTick(() => searchRef.value?.focus())
  }
  else if (searchValue.value) {
    setSearchValue('')
  }
})

// ---------- interactions ----------
function onOptionClick(item: FlatItem) {
  if (item.group || item.value === undefined || isDisabled(item) || props.loading)
    return
  if (!multiple.value) {
    emit('select', item.value, item.option)
    if (!sameValues([item.value], selectedValues.value))
      update([item.value])
    emit('confirm', toOutput([item.value]))
    setOpen(false)
    return
  }
  if (pending.value.includes(item.value)) {
    pending.value = pending.value.filter(val => val !== item.value)
    emit('deselect', item.value, item.option)
  }
  else {
    pending.value = [...pending.value, item.value]
    emit('select', item.value, item.option)
  }
}

function onConfirm() {
  if (!sameValues(pending.value, selectedValues.value))
    update(pending.value.slice())
  emit('confirm', toOutput(pending.value))
  setOpen(false)
}

function onCancel() {
  emit('cancel')
  setOpen(false)
}

function onClear() {
  update([])
  emit('clear')
}

/** `key` is the value of an option, like PC */
function scrollTo(target: number | VirtualListScrollToConfig) {
  if (typeof target === 'object' && target.key !== undefined)
    listRef.value?.scrollTo({ ...target, key: optionMap.value.get(target.key)?.key ?? target.key })
  else
    listRef.value?.scrollTo(target)
}

defineExpose<SelectExpose>(Object.assign(expose, { scrollTo }))
</script>

<template>
  <slot v-if="$slots.default" :open="open" :value="value" :label="label" :disabled="disabled" :toggle="toggle" />
  <PickerTrigger
    v-else-if="trigger"
    v-bind="$attrs"
    :id="id"
    :ref="setTriggerRef"
    class="am-select"
    :label="label"
    :placeholder="placeholder ?? locale.placeholder"
    :open="open"
    :disabled="disabled"
    :allow-clear="allowClear"
    :status="status"
    :variant="variant"
    :size="size"
    :loading="loading"
    :prefix="prefix"
    :suffix="suffix"
    :suffix-icon="suffixIcon"
    :root-class="rootClass"
    :classes="classes"
    :styles="styles"
    @click="toggle()"
    @clear="onClear"
  >
    <template v-if="customLabel" #default>
      <template v-for="(item, index) in shownItems" :key="item.value">
        <template v-if="index">
          {{ separator }}
        </template>
        <slot name="labelRender" v-bind="item">
          <RenderNode v-if="labelRender !== undefined" :node="labelRender" :params="item" />
          <template v-else>
            {{ item.label }}
          </template>
        </slot>
      </template>
      <span v-if="omittedItems.length" class="am-select-omitted">
        <RenderNode v-if="omittedRender !== undefined" :node="omittedRender" :params="omittedItems" />
        <template v-else>{{ omittedText }}</template>
      </span>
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
  </PickerTrigger>
  <PickerPopup
    :open="open"
    :title="title"
    :ok-text="okText"
    :cancel-text="cancelText"
    :show-confirm="multiple"
    :confirm-disabled="loading"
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
    @after-open-change="onAfterOpenChange"
  >
    <template v-if="$slots.title" #title>
      <slot name="title" />
    </template>
    <div class="am-select-panel" :class="{ 'am-select-panel-multiple': multiple }" :style="panelStyle">
      <div v-if="showSearch" class="am-select-search">
        <SearchOutlined class="am-select-search-icon" />
        <input
          ref="searchRef"
          class="am-select-search-input"
          type="search"
          enterkeyhint="search"
          autocomplete="off"
          :value="searchValue"
          :placeholder="searchConfig.placeholder ?? searchLocale.placeholder"
          :aria-label="searchConfig.placeholder ?? searchLocale.placeholder"
          @input="onSearch"
        >
      </div>
      <SelectMenu :render="menuRender">
        <VirtualList
          ref="listRef"
          class="am-select-list"
          :class="popupClasses.list"
          :style="popupStyles.list"
          role="listbox"
          :aria-multiselectable="multiple || undefined"
          :data="listData"
          item-key="key"
          :virtual="virtual"
          :item-height="listItemHeight ?? unitsToDesign(DEFAULT_ITEM_HEIGHT)"
          :fixed="fixedHeight"
          @scroll="emit('popupScroll', $event)"
        >
          <template #default="{ item, index }">
            <div v-if="item.group" class="am-select-group">
              {{ item.label }}
            </div>
            <div
              v-else
              class="am-select-option"
              :class="[popupClasses.listItem, { 'am-select-option-selected': isSelected(item), 'am-select-option-disabled': isDisabled(item) }]"
              :style="popupStyles.listItem"
              role="option"
              :aria-selected="isSelected(item)"
              :aria-disabled="isDisabled(item) || undefined"
              @click="onOptionClick(item)"
            >
              <div class="am-select-option-content">
                <slot name="optionRender" v-bind="optionInfo(item, index)">
                  <slot name="option" v-bind="optionInfo(item, index)">
                    <RenderNode v-if="optionRender !== undefined" :node="optionRender" :params="optionInfo(item, index)" />
                    <template v-else>
                      <div class="am-select-option-label">
                        {{ item.label }}
                      </div>
                      <div v-if="item.option.description" class="am-select-option-description">
                        {{ item.option.description }}
                      </div>
                    </template>
                  </slot>
                </slot>
              </div>
              <span v-if="multiple" class="am-select-option-check">
                <slot v-if="isSelected(item)" name="menuItemSelectedIcon">
                  <RenderNode v-if="menuItemSelectedIcon !== undefined" :node="menuItemSelectedIcon" />
                  <CheckOutlined v-else />
                </slot>
              </span>
              <template v-else-if="isSelected(item)">
                <span v-if="$slots.menuItemSelectedIcon || isRenderable(menuItemSelectedIcon)" class="am-select-option-icon">
                  <slot name="menuItemSelectedIcon">
                    <RenderNode :node="menuItemSelectedIcon" />
                  </slot>
                </span>
                <!-- default icon: the class sits on the icon itself, as it always did -->
                <CheckOutlined v-else-if="menuItemSelectedIcon === undefined" class="am-select-option-icon" />
              </template>
            </div>
          </template>
          <template v-if="loading || isEmpty" #footer>
            <div v-if="loading" class="am-select-loading">
              <Spinner />
            </div>
            <div v-else class="am-select-empty">
              <slot name="notFoundContent">
                <RenderNode v-if="notFoundContent !== undefined" :node="notFoundContent" />
                <RenderNode v-else-if="config.renderEmpty.value" :node="config.renderEmpty.value('Select')" />
                <template v-else>
                  {{ locale.notFoundContent }}
                </template>
              </slot>
            </div>
          </template>
        </VirtualList>
      </SelectMenu>
    </div>
  </PickerPopup>
</template>
