<script setup lang="ts">
import type { VNode } from 'vue'
import type { SpaceCompactProps, SpaceCompactSlots } from './interface'
import { inject, ref } from 'vue'
import { CompactItem, compactItemContextKey } from '../_base/compact'
import { useOrientation } from '../_util/hooks'
import RenderNode from '../_util/RenderNode'
import { flattenChildren } from '../_util/vnode'
import { useSize } from '../config-provider/context'
import '../style'
import './style/compact.css'

defineOptions({ name: 'AmSpaceCompact', inheritAttrs: false })

const props = withDefaults(defineProps<SpaceCompactProps>(), {
  block: false,
  vertical: undefined,
})
const slots = defineSlots<SpaceCompactSlots>()

// a nested Space.Compact continues the outer group: only its outer edges keep their radius
const parent = inject(compactItemContextKey, null)

const size = useSize(() => props.size ?? parent?.value.size)
// antdv-next precedence: `orientation` > `vertical` > `direction`
const [orientation] = useOrientation(() => props.orientation, () => props.vertical, () => props.direction)

// Slot content is collected while rendering (by the root `v-if`) so that it stays reactive;
// like on PC nothing is rendered without children.
let children: ReturnType<typeof flattenChildren> = []
function collectChildren() {
  children = flattenChildren(slots.default?.())
  return children.length > 0
}
const getChildren = () => children
const getKey = (child: unknown, index: number) => (child as VNode | null)?.key ?? `am-compact-${index}`

const rootRef = ref<HTMLDivElement | null>(null)
defineExpose({
  get nativeElement() {
    return rootRef.value
  },
})
</script>

<template>
  <div
    v-if="collectChildren()"
    ref="rootRef"
    v-bind="$attrs"
    class="am-space-compact"
    :class="[
      {
        'am-space-compact-block': block,
        'am-space-compact-vertical': orientation === 'vertical',
        'am-space-compact-sm': size === 'small',
        'am-space-compact-lg': size === 'large',
      },
      rootClass,
    ]"
  >
    <!-- each child gets its own context with its position in the group -->
    <CompactItem
      v-for="(child, index) in getChildren()"
      :key="getKey(child, index)"
      :size="size"
      :orientation="orientation"
      :is-first-item="index === 0 && (!parent || parent.isFirstItem)"
      :is-last-item="index === getChildren().length - 1 && (!parent || parent.isLastItem)"
    >
      <RenderNode :node="child" />
    </CompactItem>
  </div>
</template>
