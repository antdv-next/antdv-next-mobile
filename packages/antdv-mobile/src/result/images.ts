import type { FunctionalComponent } from 'vue'
import { h } from 'vue'
import ExceptionImage from './ExceptionImage.vue'

/**
 * Render functions, so that every usage gets its own vnode. They work as a render prop (`:icon`, `:image`)
 * and as a component (`<component :is>`), where every attr lands on the svg.
 */
function createImage(status: string) {
  const Image: FunctionalComponent = (_props, ctx) => h(ExceptionImage, { ...ctx?.attrs, status })
  Image.inheritAttrs = false
  Image.displayName = `AmResultImage${status}`
  return Image as FunctionalComponent & (() => ReturnType<typeof h>)
}

/** Built-in 403 illustration. */
export const PRESENTED_IMAGE_403 = createImage('403')
/** Built-in 404 illustration. */
export const PRESENTED_IMAGE_404 = createImage('404')
/** Built-in 500 illustration. */
export const PRESENTED_IMAGE_500 = createImage('500')
