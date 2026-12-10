import type { CSSProperties } from 'vue'
import type { SizeType } from '../_util/type'

export type DividerOrientation = 'horizontal' | 'vertical'
export type DividerTitlePlacement = 'start' | 'center' | 'end' | 'left' | 'right'
export type DividerVariant = 'solid' | 'dashed' | 'dotted'

export interface DividerSemanticClassNames {
  root?: string
  /** The line: both rails of a titled divider, the root element otherwise */
  rail?: string
  content?: string
}

export interface DividerSemanticStyles {
  root?: CSSProperties
  rail?: CSSProperties
  content?: CSSProperties
}

export interface DividerProps {
  /** Direction of the line. Wins over `vertical` and `type` when set */
  orientation?: DividerOrientation
  /** @deprecated Use `orientation` instead (legacy alias, lowest priority) */
  type?: DividerOrientation
  /** Shortcut of `orientation="vertical"`; `orientation` wins when both are set */
  vertical?: boolean
  /** Position of the title inside a horizontal divider. `left` / `right` are legacy physical values (mirrored in RTL), prefer `start` / `end` */
  titlePlacement?: DividerTitlePlacement
  /** Shortcut of `variant="dashed"` */
  dashed?: boolean
  variant?: DividerVariant
  /** Vertical spacing of a horizontal divider */
  size?: SizeType
  /** Show the title as plain (secondary, normal weight) text. Defaults to `true` on mobile (PC: `false`) */
  plain?: boolean
  rootClass?: string
  classes?: DividerSemanticClassNames
  styles?: DividerSemanticStyles
}

export interface DividerSlots {
  default?: () => any
}
