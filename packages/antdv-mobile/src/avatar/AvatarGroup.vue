<script setup lang="ts">
import type { VNodeChild } from 'vue'
import type { AvatarGroupProps, AvatarGroupRef, AvatarGroupSlots } from './interface'
import { computed, provide, ref } from 'vue'
import { isRenderable } from '../_util'
import RenderNode from '../_util/RenderNode'
import { flattenChildren, mergeAttrsStyle } from '../_util/vnode'
import Popover from '../popover/Popover.vue'
import Avatar from './Avatar.vue'
import { avatarGroupContextKey } from './context'
import '../style'
import './style/index.css'

defineOptions({ name: 'AmAvatarGroup', inheritAttrs: false })

const props = defineProps<AvatarGroupProps>()
const slots = defineSlots<AvatarGroupSlots>()

provide(avatarGroupContextKey, {
  size: computed(() => props.size),
  shape: computed(() => props.shape),
})

const rootRef = ref<HTMLDivElement>()

// Slot content is collected while rendering (by the first `v-for`) so that it stays reactive.
let hidden: VNodeChild[] = []
function collectChildren() {
  const children = flattenChildren(slots.default?.())
  const count = props.max?.count
  // same as PC: a falsy count (0 included) folds nothing
  if (typeof count === 'number' && count > 0 && children.length > count) {
    hidden = children.slice(count)
    return children.slice(0, count)
  }
  hidden = []
  return children
}
const getHidden = () => hidden

// ---------- popover of the folded avatars ----------
const popoverProps = computed(() => {
  const popover = props.max?.popover
  return {
    ...popover,
    // an explicit `undefined` must not turn the default off
    destroyOnHidden: popover?.destroyOnHidden ?? true,
    placement: popover?.placement ?? 'top',
    trigger: popover?.trigger ?? 'click',
    rootClass: ['am-avatar-group-popover', popover?.rootClass].filter(Boolean).join(' '),
  }
})
/** `max.popover.content` replaces the folded avatars, as on PC */
const hasCustomContent = computed(() => isRenderable(props.max?.popover?.content))

defineExpose<AvatarGroupRef>({
  get nativeElement() {
    return rootRef.value
  },
})
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="am-avatar-group"
    :class="[rootClass, classes?.root]"
    :style="mergeAttrsStyle(styles?.root, $attrs.style)"
  >
    <RenderNode v-for="(child, index) in collectChildren()" :key="index" :node="child" />
    <Popover v-if="getHidden().length > 0" v-bind="popoverProps">
      <Avatar class="am-avatar-group-overflow" :style="max?.style">
        <slot name="overflow" :count="getHidden().length">
          +{{ getHidden().length }}
        </slot>
      </Avatar>
      <template v-if="!hasCustomContent" #content>
        <div class="am-avatar-group-popover-content">
          <RenderNode v-for="(child, index) in getHidden()" :key="index" :node="child" />
        </div>
      </template>
    </Popover>
  </div>
</template>
