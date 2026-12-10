import type { CSSProperties } from 'vue'
import type { SizeType, ValidateStatus, VueNode } from '../_util/type'
import type { Variant } from '../form/context'

/** `medium` is the antdv-next name of `middle`; both are accepted. */
export type SpaceSize = SizeType | 'medium' | number | string
export type SpaceOrientation = 'horizontal' | 'vertical'
export type SpaceAlign = 'start' | 'end' | 'center' | 'baseline' | 'stretch'

export interface SpaceSemanticClassNames {
  root?: string
  item?: string
  separator?: string
}

export interface SpaceSemanticStyles {
  root?: CSSProperties
  item?: CSSProperties
  separator?: CSSProperties
}

export interface SpaceProps {
  /** `small` (8px) / `middle` or `medium` (16px) / `large` (24px), a number (px), a CSS length or `[horizontal, vertical]` */
  size?: SpaceSize | [SpaceSize, SpaceSize]
  /** Wins over `vertical`, which wins over `direction` */
  orientation?: SpaceOrientation
  /** @deprecated use `orientation` instead */
  direction?: SpaceOrientation
  /** Shortcut of `orientation="vertical"`; `orientation` wins when both are set */
  vertical?: boolean
  align?: SpaceAlign
  /** Auto wrap line, only for horizontal */
  wrap?: boolean
  /** Node rendered between items */
  separator?: VueNode
  /** Mobile only: take the full width of the parent */
  block?: boolean
  rootClass?: string
  classes?: SpaceSemanticClassNames
  styles?: SpaceSemanticStyles
}

export interface SpaceSlots {
  default?: () => any
  separator?: () => any
}

export interface SpaceCompactProps {
  /** Size of every item in the group. Items without their own `size` follow it. */
  size?: SizeType
  /** Wins over `vertical`, which wins over `direction` */
  orientation?: SpaceOrientation
  /** @deprecated use `orientation` instead */
  direction?: SpaceOrientation
  /** Shortcut of `orientation="vertical"`; `orientation` wins when both are set */
  vertical?: boolean
  /** Take the full width of the parent; inputs and picker fields share the remaining space */
  block?: boolean
  rootClass?: string
}

export interface SpaceCompactSlots {
  default?: () => any
}

export interface SpaceCompactRef {
  /** Root element, `null` while the group has no children (nothing is rendered) */
  nativeElement: HTMLDivElement | null
}

export interface SpaceAddonProps {
  /** `outlined` (default, bordered with a tinted background), `filled`, `borderless` or `underlined` */
  variant?: Variant
  /** Validate status; follows the surrounding `Form.Item` by default. `error` / `warning` recolour the block */
  status?: ValidateStatus
  size?: SizeType
  disabled?: boolean
  rootClass?: string
}

export interface SpaceAddonSlots {
  default?: () => any
}
