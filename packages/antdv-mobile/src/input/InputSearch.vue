<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { ButtonSemanticClassNames, ButtonSemanticStyles } from '../button/interface'
import type { InputFocusOptions, InputInstance, InputSearchEmits, InputSearchProps, InputSearchSlots } from './interface'
import { SearchOutlined } from '@antdv-next/icons'
import { computed, ref } from 'vue'
import { Spinner } from '../_base'
import { provideNoCompact, useCompactItemContext } from '../_base/compact'
import { isRenderable } from '../_util'
import { useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useDisabled, useSize } from '../config-provider/context'
import { useLocale } from '../locale'
import Input from './Input.vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmInputSearch', inheritAttrs: false })

const props = withDefaults(defineProps<InputSearchProps>(), {
  value: undefined,
  disabled: undefined,
  allowClear: true,
  clearTrigger: 'always',
  prefix: undefined,
  suffix: undefined,
  variant: undefined,
  showCount: false,
  spellcheck: undefined,
  enterkeyhint: 'search',
  enterButton: undefined,
  searchIcon: undefined,
  cancelText: undefined,
  round: undefined,
})
const emit = defineEmits<InputSearchEmits>()
const slots = defineSlots<InputSearchSlots>()

const locale = useLocale('InputSearch')
const disabled = useDisabled(() => props.disabled)
// The search bar joins a Space.Compact group as one item; its inner Input must not join again.
const compact = useCompactItemContext()
provideNoCompact()
const size = useSize(() => props.size ?? compact.size.value)
// standalone: the filled, pill-shaped mobile search bar; in a group: a bordered segment
const mergedVariant = computed(() => props.variant ?? (compact.inCompact.value ? 'outlined' : 'filled'))
const mergedRound = computed(() => props.round ?? !compact.inCompact.value)
const rootRef = ref<HTMLElement>()
const inputRef = ref<InputInstance>()
const focused = ref(false)

const [rawValue, setRawValue] = useControlled<InputSearchProps, 'value', string | number | null>(props, 'value', {
  defaultValue: () => props.defaultValue ?? '',
  onChange: value => emit('update:value', (value ?? '') as string),
})
const value = computed(() => String(rawValue.value ?? ''))

const hasEnterButton = computed(() => !!slots.enterButton || (isRenderable(props.enterButton)))
const customEnterButton = computed(() => (props.enterButton === true ? undefined : props.enterButton))
const cancelVisible = computed(() => props.showCancel && (focused.value || value.value !== ''))

// `input` is the native control, like PC
const inputClasses = computed(() => {
  const { input, prefix, suffix, clear, count } = props.classes ?? {}
  return { input, prefix, suffix, clear, count }
})
const inputStyles = computed(() => {
  const { input, prefix, suffix, clear, count } = props.styles ?? {}
  return { input, prefix, suffix, clear, count }
})
// `button` is a class / style of the button itself, or the semantic parts of a Button (PC shape)
const buttonClasses = computed<ButtonSemanticClassNames>(() => {
  const button = props.classes?.button
  return typeof button === 'string' ? { root: button } : button ?? {}
})
const buttonStyles = computed<ButtonSemanticStyles>(() => {
  const button = props.styles?.button as Record<string, any> | undefined
  if (!button)
    return {}
  // `content` is also a css property, so only an object value marks the semantic form
  const semantic = 'root' in button || 'icon' in button || (typeof button.content === 'object' && button.content !== null)
  return semantic ? button as ButtonSemanticStyles : { root: button as CSSProperties }
})

// a `number` with `v-model:value.number`
function handleUpdate(next: string | number) {
  if (next !== rawValue.value)
    setRawValue(next)
}

/** With `v-model:value.lazy` the field may hold text that is not committed yet: search what is shown, like PC. */
function getSearchValue() {
  const el = inputRef.value?.input
  if (!props.valueModifiers?.lazy || !el)
    return value.value
  return props.valueModifiers.trim ? el.value.trim() : el.value
}

function triggerSearch(event?: Event, source: 'input' | 'clear' = 'input', nextValue = getSearchValue()) {
  if (disabled.value || props.loading)
    return
  emit('search', nextValue, event, { source })
}

function handlePressEnter(event: KeyboardEvent) {
  emit('pressEnter', event)
  triggerSearch(event)
  // closes the virtual keyboard
  inputRef.value?.blur()
}

function handleClear() {
  emit('clear')
  triggerSearch(undefined, 'clear', '')
}

function handleFocus(event: FocusEvent) {
  focused.value = true
  emit('focus', event)
}

function handleBlur(event: FocusEvent) {
  focused.value = false
  emit('blur', event)
}

function handleCancel() {
  // an uncommitted `lazy` draft must not be committed by the blur below
  const el = inputRef.value?.input
  if (el && props.valueModifiers?.lazy)
    el.value = ''
  if (value.value !== '')
    setRawValue('')
  inputRef.value?.blur()
  emit('cancel')
}

const classNames = computed(() => [
  'am-input-search',
  {
    'am-input-search-sm': size.value === 'small',
    'am-input-search-lg': size.value === 'large',
    'am-input-search-round': mergedRound.value,
    'am-input-search-focused': focused.value,
    'am-input-search-disabled': disabled.value,
  },
  compact.classes.value,
  props.rootClass,
  props.classes?.root,
])

defineExpose({
  focus: (options?: InputFocusOptions) => inputRef.value?.focus(options),
  blur: () => inputRef.value?.blur(),
  select: () => inputRef.value?.select(),
  setSelectionRange: (start: number, end: number, direction?: 'forward' | 'backward' | 'none') =>
    inputRef.value?.setSelectionRange(start, end, direction),
  get input() {
    return inputRef.value?.input
  },
  get nativeElement() {
    return rootRef.value
  },
})
</script>

<template>
  <div ref="rootRef" v-bind="$attrs" :class="classNames" :style="styles?.root" role="search">
    <Input
      :id="id"
      ref="inputRef"
      class="am-input-search-input"
      :classes="inputClasses"
      :styles="inputStyles"
      type="search"
      :value="value"
      :placeholder="placeholder ?? locale.placeholder"
      :disabled="disabled"
      :read-only="readOnly || readonly"
      :maxlength="maxlength"
      :allow-clear="allowClear"
      :clear-trigger="clearTrigger"
      :suffix="suffix"
      :size="size"
      :status="status"
      :variant="mergedVariant"
      :input-mode="inputMode ?? inputmode ?? 'search'"
      :enterkeyhint="enterkeyhint"
      :auto-focus="autoFocus || autofocus"
      :auto-complete="autoComplete ?? autocomplete"
      :minlength="minlength"
      :pattern="pattern"
      :autocapitalize="autocapitalize"
      :autocorrect="autocorrect"
      :spellcheck="spellcheck"
      :tabindex="tabindex"
      :change-on-composing="changeOnComposing"
      :value-modifiers="valueModifiers"
      :count="count"
      :show-count="showCount"
      :align="align"
      :name="name"
      @update:value="handleUpdate"
      @change="emit('change', $event)"
      @input="emit('input', $event)"
      @press-enter="handlePressEnter"
      @focus="handleFocus"
      @blur="handleBlur"
      @clear="handleClear"
      @keydown="emit('keydown', $event)"
      @keyup="emit('keyup', $event)"
      @compositionstart="emit('compositionstart', $event)"
      @compositionend="emit('compositionend', $event)"
    >
      <template #prefix>
        <slot name="prefix">
          <RenderNode v-if="isRenderable(prefix)" :node="prefix" />
          <span v-else class="am-input-search-icon">
            <Spinner v-if="loading" />
            <slot v-else name="searchIcon">
              <RenderNode v-if="isRenderable(searchIcon)" :node="searchIcon" />
              <SearchOutlined v-else />
            </slot>
          </span>
        </slot>
      </template>
      <template v-if="$slots.suffix" #suffix>
        <slot name="suffix" />
      </template>
      <template v-if="$slots.clearIcon" #clearIcon>
        <slot name="clearIcon" />
      </template>
    </Input>
    <button
      v-if="hasEnterButton"
      type="button"
      class="am-input-search-button"
      :class="buttonClasses.root"
      :style="buttonStyles.root"
      :disabled="disabled || loading"
      @mousedown.prevent
      @click="triggerSearch($event)"
    >
      <slot name="enterButton">
        <span
          v-if="customEnterButton !== undefined"
          class="am-input-search-button-content"
          :class="buttonClasses.content"
          :style="buttonStyles.content"
        >
          <RenderNode :node="customEnterButton" />
        </span>
        <span v-else class="am-input-search-button-icon" :class="buttonClasses.icon" :style="buttonStyles.icon">
          <slot name="searchIcon">
            <RenderNode v-if="isRenderable(searchIcon)" :node="searchIcon" />
            <SearchOutlined v-else />
          </slot>
        </span>
      </slot>
    </button>
    <button
      v-if="cancelVisible"
      type="button"
      class="am-input-search-cancel"
      :class="classes?.cancel"
      :style="styles?.cancel"
      @mousedown.prevent
      @click="handleCancel"
    >
      <slot name="cancelText">
        <RenderNode v-if="isRenderable(cancelText)" :node="cancelText" />
        <template v-else>
          {{ locale.cancelText }}
        </template>
      </slot>
    </button>
  </div>
</template>
