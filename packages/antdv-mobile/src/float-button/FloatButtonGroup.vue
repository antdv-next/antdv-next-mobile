<script setup lang="ts">
import type { FloatButtonGroupContext } from './context'
import type { FloatButtonGroupEmits, FloatButtonGroupProps, FloatButtonGroupSlots } from './interface'
import { CloseOutlined, FileTextOutlined } from '@antdv-next/icons'
import { computed, provide, ref } from 'vue'
import { glassClass, isRenderable } from '../_util'
import { useClickAway, useControlled } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { useDisabled } from '../config-provider/context'
import { floatButtonGroupContextKey } from './context'
import FloatButton from './FloatButton.vue'
import GroupContextProvider from './GroupContextProvider.vue'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmFloatButtonGroup', inheritAttrs: false })

const props = withDefaults(defineProps<FloatButtonGroupProps>(), {
  glass: undefined,
  shape: 'circle',
  open: undefined,
  defaultOpen: false,
  placement: 'top',
  closeIcon: undefined,
  icon: undefined,
  content: undefined,
  type: 'default',
  disabled: undefined,
})
const emit = defineEmits<FloatButtonGroupEmits>()
defineSlots<FloatButtonGroupSlots>()

const [open, setOpen] = useControlled(props, 'open', {
  defaultValue: () => props.defaultOpen,
  onChange: (value, prev) => {
    if (value === prev)
      return
    emit('update:open', value)
    emit('openChange', value)
  },
})

const rootRef = ref<HTMLDivElement | null>(null)
const isMenu = computed(() => props.trigger === 'click')
const mergedDisabled = useDisabled(() => props.disabled)
const groupShape = computed(() => props.shape)

// buttons of the list get the `item*` semantics
provide(floatButtonGroupContextKey, {
  shape: groupShape,
  classNames: computed(() => ({
    root: props.classes?.item,
    icon: props.classes?.itemIcon,
    content: props.classes?.itemContent,
  })),
  styles: computed(() => ({
    root: props.styles?.item,
    icon: props.styles?.itemIcon,
    content: props.styles?.itemContent,
  })),
})

// the trigger gets `trigger*` instead (its root class / style are bound directly)
const triggerContext: FloatButtonGroupContext = {
  shape: groupShape,
  classNames: computed(() => ({
    icon: props.classes?.triggerIcon,
    content: props.classes?.triggerContent,
  })),
  styles: computed(() => ({
    icon: props.styles?.triggerIcon,
    content: props.styles?.triggerContent,
  })),
}

function onTriggerClick(event: MouseEvent) {
  if (mergedDisabled.value)
    return
  setOpen(!open.value)
  emit('click', event)
}

// same as PC: a tap outside the group closes the menu (a disabled group keeps its state)
useClickAway(rootRef, () => setOpen(false), {
  enabled: () => isMenu.value && open.value && !mergedDisabled.value,
})

defineExpose({
  nativeElement: rootRef,
})
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="am-float-button-group"
    :class="[
      `am-float-button-group-${shape}`,
      `am-float-button-group-${placement}`,
      {
        'am-float-button-group-menu': isMenu,
        'am-float-button-group-open': isMenu && open,
      },
      // the switch on the root reaches the list, its buttons and the trigger
      glassClass(glass),
      rootClass,
      classes?.root,
    ]"
    :style="styles?.root"
    :aria-label="isMenu ? undefined : ariaLabel"
  >
    <template v-if="isMenu">
      <Transition name="am-zoom-big">
        <div v-show="open" class="am-float-button-group-list" :class="classes?.list" :style="styles?.list">
          <slot />
        </div>
      </Transition>
      <GroupContextProvider :value="triggerContext">
        <FloatButton
          class="am-float-button-group-trigger"
          :class="classes?.trigger"
          :style="styles?.trigger"
          :type="type"
          :badge="badge"
          :content="open ? undefined : content"
          :disabled="mergedDisabled"
          :aria-label="ariaLabel"
          :aria-expanded="open"
          @click="onTriggerClick"
        >
          <template #icon>
            <slot v-if="open" name="closeIcon">
              <RenderNode v-if="isRenderable(closeIcon)" :node="closeIcon" />
              <CloseOutlined v-else />
            </slot>
            <slot v-else name="icon">
              <RenderNode v-if="isRenderable(icon)" :node="icon" />
              <FileTextOutlined v-else />
            </slot>
          </template>
        </FloatButton>
      </GroupContextProvider>
    </template>
    <div v-else class="am-float-button-group-list" :class="classes?.list" :style="styles?.list">
      <slot />
    </div>
  </div>
</template>
