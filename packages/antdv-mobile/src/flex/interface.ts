import type { Component, CSSProperties } from 'vue'
import type { SizeType } from '../_util/type'

/** `medium` is the antdv-next name of `middle`; both are accepted. */
export type FlexGap = SizeType | 'medium' | number | string

export interface FlexProps {
  /** `flex-direction: column`; `orientation` wins when both are set */
  vertical?: boolean
  /** Direction of the main axis. Wins over `vertical` when set */
  orientation?: 'horizontal' | 'vertical'
  /** `true` equals `wrap`, or any `flex-wrap` value */
  wrap?: boolean | CSSProperties['flexWrap']
  justify?: CSSProperties['justifyContent']
  align?: CSSProperties['alignItems']
  /** `flex` shorthand of the container itself */
  flex?: CSSProperties['flex']
  /** `small` (8px) / `middle` or `medium` (16px) / `large` (24px), a number (scaled with the design unit) or any CSS length */
  gap?: FlexGap
  /** Root element / component */
  component?: string | Component
  rootClass?: string
}

export interface FlexSlots {
  default?: () => any
}
