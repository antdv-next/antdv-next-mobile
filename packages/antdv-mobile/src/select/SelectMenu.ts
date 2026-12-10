import type { PropType, VNode, VNodeChild } from 'vue'
import { defineComponent, Fragment, h } from 'vue'

/**
 * Internal render helper of `popupRender`: hands the option list (its default slot) to the
 * render function as a VNode, like PC does.
 */
export default defineComponent({
  name: 'AmSelectMenu',
  inheritAttrs: false,
  props: {
    render: { type: Function as PropType<(menu: VNode) => VNodeChild>, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const children = slots.default?.() ?? []
      if (!props.render)
        return children
      return props.render(children.length === 1 ? children[0] : h(Fragment, null, children))
    }
  },
})
