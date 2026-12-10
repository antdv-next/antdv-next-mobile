import type { CSSProperties, VNodeChild } from 'vue'
import type { VueNode } from '../_util/type'

export type StepsStatus = 'wait' | 'process' | 'finish' | 'error'
export type StepsOrientation = 'horizontal' | 'vertical'
export type StepsVariant = 'filled' | 'outlined'

export interface StepsItemSemanticClassNames {
  root?: string
  icon?: string
  section?: string
  header?: string
  title?: string
  subtitle?: string
  content?: string
  rail?: string
}

export interface StepsItemSemanticStyles {
  root?: CSSProperties
  icon?: CSSProperties
  section?: CSSProperties
  header?: CSSProperties
  title?: CSSProperties
  subtitle?: CSSProperties
  content?: CSSProperties
  rail?: CSSProperties
}

export interface StepsItem {
  key?: PropertyKey
  title?: VueNode
  subTitle?: VueNode
  content?: VueNode
  /** @deprecated Please use `content` instead */
  description?: VueNode
  icon?: VueNode
  /** Overrides the status derived from `current` */
  status?: StepsStatus
  disabled?: boolean
  class?: string
  style?: CSSProperties
  /** Semantic class names of this step, merged after the ones of `Steps` */
  classes?: StepsItemSemanticClassNames
  /** Semantic styles of this step, merged after the ones of `Steps` */
  styles?: StepsItemSemanticStyles
  /** Called when the step is tapped. Makes the step tappable even without a `change` listener. */
  onClick?: (event: MouseEvent) => void
}

/** Same name as antdv-next */
export type StepItem = StepsItem

export interface StepsSemanticClassNames {
  root?: string
  item?: string
  itemIcon?: string
  itemSection?: string
  itemHeader?: string
  itemTitle?: string
  itemSubtitle?: string
  itemContent?: string
  itemRail?: string
}

export interface StepsSemanticStyles {
  root?: CSSProperties
  item?: CSSProperties
  itemIcon?: CSSProperties
  itemSection?: CSSProperties
  itemHeader?: CSSProperties
  itemTitle?: CSSProperties
  itemSubtitle?: CSSProperties
  itemContent?: CSSProperties
  itemRail?: CSSProperties
}

export interface StepsProps {
  items?: StepsItem[]
  /** Current step, counted from `initial` */
  current?: number
  /** Number of the first step */
  initial?: number
  /** Status of the current step */
  status?: StepsStatus
  orientation?: StepsOrientation
  /** @deprecated Please use `orientation` instead */
  direction?: StepsOrientation
  /** `medium` is the antdv-next name of `middle`. `default` is deprecated, use `middle`. */
  size?: 'small' | 'medium' | 'middle' | 'large' | 'default'
  type?: 'default' | 'dot'
  variant?: StepsVariant
  /** Truncate title, subtitle and content to a single line */
  ellipsis?: boolean
  /** Collapse the steps that do not fit into ellipsis steps. Applies from `3`. */
  maxCount?: number
  /** Progress (0 - 100) drawn around the icon of the step in `process`. Ignored by `type="dot"`. */
  percent?: number
  /** Custom icon renderer. The `iconRender` slot wins. */
  iconRender?: (ctx: StepsIconRenderContext) => VNodeChild
  /** @deprecated Please use `type="dot"` instead */
  progressDot?: boolean
  /** Where the title sits relative to the icon. Defaults to `vertical` for horizontal steps. */
  titlePlacement?: StepsOrientation
  /** @deprecated Please use `titlePlacement` instead */
  labelPlacement?: StepsOrientation
  rootClass?: string
  classes?: StepsSemanticClassNames
  styles?: StepsSemanticStyles
}

export interface StepsEmits {
  'update:current': [current: number]
  'change': [current: number]
}

export interface StepsIconRenderInfo {
  /** Step number counted from `initial` (`initial + index`), same as antdv-next */
  index: number
  active: boolean
  item: StepsItem
  status: StepsStatus
}

export interface StepsIconRenderContext {
  /** The default icon, to wrap it instead of replacing it (same as antdv-next) */
  oriNode: VNodeChild
  /** Same shape as antdv-next */
  info: StepsIconRenderInfo
  /** Mobile shortcut for `info.item` */
  item: StepsItem
  /** Zero based index in `items` (without `initial`) */
  index: number
  /** Mobile shortcut for `info.status` */
  status: StepsStatus
  /** Mobile shortcut for `info.active` */
  active: boolean
}

export interface StepsSlots {
  iconRender?: (ctx: StepsIconRenderContext) => any
}
