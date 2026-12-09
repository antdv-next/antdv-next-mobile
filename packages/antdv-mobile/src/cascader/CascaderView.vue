<script setup lang="ts">
import type { VirtualListExpose } from '../virtual-list/interface'
import type { CascaderOption, CascaderValue, CascaderViewEmits, CascaderViewProps, CascaderViewSlots } from './interface'
import { CheckOutlined, SearchOutlined } from '@antdv-next/icons'
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import { Spinner } from '../_base'
import { addUnit, isObject, isPromise } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useConfig, useDisabled } from '../config-provider/context'
import { useUnit } from '../config-provider/unit'
import { useLocale } from '../locale'
import VirtualList from '../virtual-list/VirtualList.vue'
import { getSelectedOptions, resolveFieldNames, searchPaths, splitKeyword } from './util'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmCascaderView', inheritAttrs: false })

const props = withDefaults(defineProps<CascaderViewProps>(), {
  changeOnSelect: false,
  optionRender: undefined,
  notFoundContent: undefined,
  showSearch: false,
  loading: false,
  disabled: undefined,
  virtual: undefined,
})
const emit = defineEmits<CascaderViewEmits>()
const slots = defineSlots<CascaderViewSlots>()

const locale = useLocale('Cascader')
const emptyLocale = useLocale('Empty')
const searchLocale = useLocale('InputSearch')
const disabled = useDisabled(() => props.disabled)
const config = useConfig()
const names = computed(() => resolveFieldNames(props.fieldNames))

const [value, setValue] = useControlled<CascaderViewProps, 'value', CascaderValue[]>(props, 'value', {
  defaultValue: () => props.defaultValue ?? [],
})

/** path being browsed; only becomes the value on a leaf (or on every level with `changeOnSelect`) */
const path = ref<CascaderValue[]>(value.value.slice())
const selectedOptions = computed(() => getSelectedOptions(props.options, path.value, props.fieldNames))

/** option list of every reachable level */
const levels = computed(() => {
  const list: CascaderOption[][] = [props.options ?? []]
  for (const option of selectedOptions.value) {
    const children = option[names.value.children] as CascaderOption[] | undefined
    if (!children?.length)
      break
    list.push(children)
  }
  return list
})

const tabs = computed(() => levels.value.map((_, index) => {
  const option = selectedOptions.value[index]
  return { selected: !!option, label: option ? String(option[names.value.label] ?? option[names.value.value]) : (props.placeholder ?? locale.value.select) }
}))

const lastLevel = () => Math.min(selectedOptions.value.length, levels.value.length - 1)
const activeTab = ref(lastLevel())

interface LazyLoad {
  path: CascaderValue[]
  level: number
  waitForOptions: boolean
}
const lazyLoading = shallowRef<LazyLoad>()

watch(value, (val) => {
  const same = val.length === path.value.length && val.every((item, index) => item === path.value[index])
  path.value = val.slice()
  if (!same) {
    lazyLoading.value = undefined
    activeTab.value = lastLevel()
  }
})
watch(() => levels.value.length, (length) => {
  if (activeTab.value > length - 1)
    activeTab.value = length - 1
})

function setActiveTab(index: number) {
  if (index === activeTab.value)
    return
  activeTab.value = index
  emit('tabChange', index)
}

// ---------- list (virtualized, one VirtualList per level) ----------
/** fallback of `--am-cascader-view-option-height`, the estimate used before a row is measured */
/** in units; `listItemHeight` is a number on the design of the user */
const DEFAULT_ITEM_HEIGHT = 48
const { unitsToDesign } = useUnit()

const listRef = ref<VirtualListExpose>()
/** rows are measured unless every row is known to be exactly `listItemHeight` tall */
const fixedHeight = computed(() => props.listItemHeight !== undefined && !slots.optionRender && !slots.option && props.optionRender === undefined)
const rootStyle = computed(() => [
  {
    '--am-cascader-view-option-height': addUnit(props.listItemHeight),
    // `listHeight` sizes the list, the view grows around it
    'height': props.listHeight !== undefined ? 'auto' : undefined,
  },
  props.styles?.root,
])
const listStyle = computed(() => [props.listHeight !== undefined ? { flex: 'none' } : undefined, props.styles?.list])

/** brings the selected option of the active level to the middle of the list */
function scrollToSelected() {
  const key = path.value[activeTab.value]
  if (key !== undefined && levels.value[activeTab.value]?.some(option => option[names.value.value] === key))
    listRef.value?.scrollTo({ key, align: 'center' })
}

// the list is re-created per level: runs once the new one is mounted
watch(activeTab, () => nextTick(scrollToSelected), { flush: 'post' })
onMounted(() => nextTick(scrollToSelected))

function commit(next: CascaderValue[], selected: CascaderOption[]) {
  setValue(next)
  emit('update:value', next)
  emit('change', next, selected)
}

// ---------- lazy loading ----------
function isLoading(option: CascaderOption, level: number) {
  return !!lazyLoading.value && lazyLoading.value.level === level && lazyLoading.value.path[level] === option[names.value.value]
}
/** taps on options are ignored */
const blocked = computed(() => disabled.value || props.loading || !!lazyLoading.value)

function finishLoading(current: LazyLoad) {
  if (lazyLoading.value !== current)
    return
  lazyLoading.value = undefined
  // the user may have gone elsewhere... but taps are blocked while loading, so the path is still ours
  const selected = getSelectedOptions(props.options, current.path, props.fieldNames)
  const option = selected[current.level]
  if (!option)
    return
  if (option[names.value.children]?.length) {
    setActiveTab(current.level + 1)
  }
  else {
    // nothing came back: the option is a leaf after all
    if (!props.changeOnSelect)
      commit(current.path, selected)
    emit('finish', current.path, selected)
  }
}

watch(() => props.options, () => {
  const current = lazyLoading.value
  if (!current || !current.waitForOptions)
    return
  const option = getSelectedOptions(props.options, current.path, props.fieldNames)[current.level]
  // `loadData` without a promise: done as soon as the option got children (or turned into a leaf)
  if (!option || option[names.value.children]?.length || option.isLeaf !== false)
    finishLoading(current)
}, { deep: true })

function onSelect(option: CascaderOption, level: number) {
  if (option.disabled || blocked.value)
    return
  const next = [...path.value.slice(0, level), option[names.value.value] as CascaderValue]
  path.value = next
  const selected = selectedOptions.value.slice()
  emit('select', option, level)

  const children = option[names.value.children] as CascaderOption[] | undefined
  const hasChildren = !!children?.length
  const lazy = !hasChildren && !!props.loadData && option.isLeaf === false

  if (props.changeOnSelect || (!hasChildren && !lazy))
    commit(next, selected)

  if (hasChildren) {
    setActiveTab(level + 1)
  }
  else if (lazy) {
    const current: LazyLoad = { path: next, level, waitForOptions: true }
    lazyLoading.value = current
    const fail = () => {
      if (lazyLoading.value === current)
        lazyLoading.value = undefined
    }
    try {
      const result = props.loadData!(selected)
      if (isPromise(result)) {
        current.waitForOptions = false
        result.then(() => finishLoading(current), fail)
      }
    }
    catch {
      fail()
    }
  }
  else {
    emit('finish', next, selected)
  }
}

// ---------- search ----------
const searchConfig = computed(() => (isObject(props.showSearch) ? props.showSearch : {}))
const searchRef = ref<HTMLInputElement>()
const innerSearch = ref('')
const searchValue = computed(() => searchConfig.value.searchValue ?? innerSearch.value)
const keyword = computed(() => searchValue.value.trim())
/** the tabs and levels are replaced by the list of matching paths */
const searching = computed(() => !!props.showSearch && !!keyword.value)

/** PC passes its `prefixCls` to `showSearch.render`; ours is the block the keyword class hangs on */
const SEARCH_PREFIX_CLS = 'am-cascader-view'

function setSearch(next: string) {
  if (next === searchValue.value)
    return
  innerSearch.value = next
  searchConfig.value.onSearch?.(next)
  emit('search', next)
}

function onSearchInput(event: Event) {
  const input = event.target as HTMLInputElement
  setSearch(input.value)
  // controlled: the input keeps showing `searchValue` until the parent accepts the text
  if (input.value !== searchValue.value)
    input.value = searchValue.value
}

const searchRows = computed(() => {
  if (!searching.value || props.loading)
    return []
  const { label, value: valueName } = names.value
  return searchPaths(props.options, keyword.value, props.fieldNames, {
    filter: searchConfig.value.filter,
    sort: searchConfig.value.sort,
    limit: searchConfig.value.limit,
    changeOnSelect: props.changeOnSelect,
    lazy: !!props.loadData,
  }).map((options) => {
    const values = options.map(option => option[valueName] as CascaderValue)
    return {
      key: JSON.stringify(values),
      options,
      values,
      disabled: options.some(option => option.disabled),
      selected: values.length === path.value.length && values.every((item, index) => item === path.value[index]),
      parts: splitKeyword(options.map(option => String(option[label] ?? option[valueName])).join(' / '), keyword.value),
    }
  })
})

function onSearchSelect(row: { options: CascaderOption[], values: CascaderValue[], disabled: boolean }) {
  if (row.disabled || blocked.value)
    return
  const option = row.options[row.options.length - 1]
  path.value = row.values
  emit('select', option, row.options.length - 1)
  commit(row.values, row.options)
  setSearch('')
  setActiveTab(lastLevel())
  // a parent row (`changeOnSelect`) is not a complete path, neither is an option whose children are not loaded yet
  const hasChildren = !!(option[names.value.children] as CascaderOption[] | undefined)?.length
  if (!hasChildren && !(props.loadData && option.isLeaf === false))
    emit('finish', row.values, row.options)
}

function focusSearch(options?: FocusOptions) {
  searchRef.value?.focus(options)
}

// back from the search results: the level list was re-created
watch(searching, val => !val && nextTick(scrollToSelected), { flush: 'post' })
onMounted(() => {
  if (searchConfig.value.autoFocus)
    focusSearch()
})

defineExpose({ scrollToSelected, focusSearch, clearSearch: () => setSearch('') })
</script>

<template>
  <div
    v-bind="$attrs"
    class="am-cascader-view"
    :class="[{ 'am-cascader-view-disabled': disabled }, rootClass, classes?.root]"
    :style="rootStyle"
    :aria-busy="loading || undefined"
  >
    <div v-if="showSearch" class="am-cascader-view-search" :class="classes?.search" :style="styles?.search">
      <SearchOutlined class="am-cascader-view-search-icon" />
      <input
        ref="searchRef"
        class="am-cascader-view-search-input"
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        :value="searchValue"
        :disabled="disabled"
        :placeholder="searchConfig.placeholder ?? searchLocale.placeholder"
        :aria-label="searchConfig.placeholder ?? searchLocale.placeholder"
        @input="onSearchInput"
      >
    </div>
    <VirtualList
      v-if="searching"
      key="search"
      class="am-cascader-view-list am-cascader-view-search-list"
      :class="classes?.list"
      :style="listStyle"
      role="listbox"
      :data="searchRows"
      item-key="key"
      :virtual="virtual"
      :height="listHeight"
      :item-height="listItemHeight ?? unitsToDesign(DEFAULT_ITEM_HEIGHT)"
      :fixed="false"
    >
      <template #default="{ item: row }">
        <div
          class="am-cascader-view-option"
          :class="[
            { 'am-cascader-view-option-selected': row.selected, 'am-cascader-view-option-disabled': row.disabled },
            classes?.listItem,
            classes?.option,
          ]"
          :style="[styles?.listItem, styles?.option]"
          role="option"
          :aria-selected="row.selected"
          :aria-disabled="row.disabled || undefined"
          @click="onSearchSelect(row)"
        >
          <span class="am-cascader-view-option-label">
            <RenderNode v-if="searchConfig.render" :node="searchConfig.render(keyword, row.options, SEARCH_PREFIX_CLS, names)" />
            <template v-for="(part, index) in row.parts" v-else :key="index">
              <span v-if="part.match" class="am-cascader-view-keyword">{{ part.text }}</span>
              <template v-else>
                {{ part.text }}
              </template>
            </template>
          </span>
          <CheckOutlined v-if="row.selected" class="am-cascader-view-option-icon" />
        </div>
      </template>
      <template v-if="loading || !searchRows.length" #footer>
        <div v-if="loading" class="am-cascader-view-loading">
          <Spinner />
        </div>
        <div v-else class="am-cascader-view-empty">
          <slot name="notFoundContent">
            <RenderNode v-if="notFoundContent !== undefined" :node="notFoundContent" />
            <RenderNode v-else-if="config.renderEmpty.value" :node="config.renderEmpty.value('Cascader')" />
            <template v-else>
              {{ emptyLocale.description }}
            </template>
          </slot>
        </div>
      </template>
    </VirtualList>
    <template v-else>
      <div class="am-cascader-view-tabs" :class="classes?.tabs" :style="styles?.tabs" role="tablist">
        <div
          v-for="(tab, index) in tabs"
          :key="index"
          class="am-cascader-view-tab"
          :class="[
            { 'am-cascader-view-tab-active': index === activeTab, 'am-cascader-view-tab-placeholder': !tab.selected },
            classes?.tab,
          ]"
          :style="styles?.tab"
          role="tab"
          :aria-selected="index === activeTab"
          @click="setActiveTab(index)"
        >
          {{ tab.label }}
        </div>
      </div>
      <VirtualList
        :key="activeTab"
        ref="listRef"
        class="am-cascader-view-list"
        :class="classes?.list"
        :style="listStyle"
        role="listbox"
        :data="loading ? [] : levels[activeTab]"
        :item-key="names.value"
        :virtual="virtual"
        :height="listHeight"
        :item-height="listItemHeight ?? unitsToDesign(DEFAULT_ITEM_HEIGHT)"
        :fixed="fixedHeight"
      >
        <template #default="{ item: option }">
          <div
            class="am-cascader-view-option"
            :class="[
              {
                'am-cascader-view-option-selected': path[activeTab] === option[names.value],
                'am-cascader-view-option-disabled': option.disabled,
              },
              classes?.listItem,
              classes?.option,
            ]"
            :style="[styles?.listItem, styles?.option]"
            role="option"
            :aria-selected="path[activeTab] === option[names.value]"
            :aria-disabled="option.disabled || disabled || undefined"
            @click="onSelect(option, activeTab)"
          >
            <span class="am-cascader-view-option-label">
              <slot name="optionRender" :option="option" :level="activeTab" :selected="path[activeTab] === option[names.value]">
                <slot name="option" :option="option" :level="activeTab" :selected="path[activeTab] === option[names.value]">
                  <RenderNode
                    v-if="optionRender !== undefined"
                    :node="optionRender"
                    :params="{ option, level: activeTab, selected: path[activeTab] === option[names.value] }"
                  />
                  <template v-else>
                    {{ option[names.label] ?? option[names.value] }}
                  </template>
                </slot>
              </slot>
            </span>
            <Spinner v-if="isLoading(option, activeTab)" class="am-cascader-view-option-icon" />
            <CheckOutlined v-else-if="path[activeTab] === option[names.value]" class="am-cascader-view-option-icon" />
          </div>
        </template>
        <template v-if="loading || !levels[activeTab]?.length" #footer>
          <div v-if="loading" class="am-cascader-view-loading">
            <Spinner />
          </div>
          <div v-else class="am-cascader-view-empty">
            <slot name="notFoundContent">
              <RenderNode v-if="notFoundContent !== undefined" :node="notFoundContent" />
              <RenderNode v-else-if="config.renderEmpty.value" :node="config.renderEmpty.value('Cascader')" />
              <template v-else>
                {{ emptyLocale.description }}
              </template>
            </slot>
          </div>
        </template>
      </VirtualList>
    </template>
  </div>
</template>
