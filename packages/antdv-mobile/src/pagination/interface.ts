import type { CSSProperties, VNodeChild } from 'vue'
import type { SizeType, VueNode } from '../_util/type'

export type PaginationItemType = 'page' | 'prev' | 'next' | 'jump-prev' | 'jump-next'

export interface PaginationSemanticClassNames {
  root?: string
  item?: string
}

export interface PaginationSemanticStyles {
  root?: CSSProperties
  item?: CSSProperties
}

export interface PaginationProps {
  current?: number
  defaultCurrent?: number
  /** Total number of data items */
  total?: number
  pageSize?: number
  /** `prev` / `next` buttons with `current / total` in the middle */
  /** The object form is accepted for PC compatibility; the mobile pager is always read-only */
  simple?: boolean | { readOnly?: boolean }
  disabled?: boolean
  size?: SizeType
  /** Horizontal alignment of the pager; centered when unset */
  align?: 'start' | 'center' | 'end'
  /** Show fewer page items (no siblings around the current page) */
  showLessItems?: boolean
  hideOnSinglePage?: boolean
  showTotal?: (total: number, range: [number, number]) => VueNode
  /** `element` is the resolved default content (never a render function), the result may be any `VueNode` */
  itemRender?: (page: number, type: PaginationItemType, element: VNodeChild) => VueNode
  prevIcon?: VueNode
  nextIcon?: VueNode
  jumpPrevIcon?: VueNode
  jumpNextIcon?: VueNode
  rootClass?: string
  classes?: PaginationSemanticClassNames
  styles?: PaginationSemanticStyles
}

export interface PaginationEmits {
  'update:current': [page: number]
  'change': [page: number, pageSize: number]
}

export interface PaginationSlots {
  itemRender?: (ctx: { page: number, type: PaginationItemType, element: VNodeChild }) => any
  showTotal?: (ctx: { total: number, range: [number, number] }) => any
  prevIcon?: () => any
  nextIcon?: () => any
  jumpPrevIcon?: () => any
  jumpNextIcon?: () => any
}
