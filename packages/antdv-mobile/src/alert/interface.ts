import type { AriaAttributes, CSSProperties } from 'vue'
import type { VueNode } from '../_util/type'

export type AlertType = 'success' | 'info' | 'warning' | 'error'
export type AlertVariant = 'filled' | 'outlined'

/**
 * Every `aria-*` and `data-*` key is forwarded to the close button,
 * `aria-label` falls back to the locale text.
 */
export interface AlertClosableConfig extends AriaAttributes {
  /** Custom close icon, wins over the `closeIcon` prop */
  closeIcon?: VueNode
  disabled?: boolean
  /** Called when the close button is tapped. Same as antdv-next: when set, the `close` event is not emitted */
  onClose?: (event?: MouseEvent) => void
  /** Called when the close animation ends. Same as antdv-next: when set, the `afterClose` event is not emitted */
  afterClose?: () => void
  [key: `data-${string}`]: unknown
}

export type AlertClosableType = boolean | AlertClosableConfig

export interface AlertSemanticClassNames {
  root?: string
  icon?: string
  section?: string
  title?: string
  description?: string
  actions?: string
  close?: string
}

export interface AlertSemanticStyles {
  root?: CSSProperties
  icon?: CSSProperties
  section?: CSSProperties
  title?: CSSProperties
  description?: CSSProperties
  actions?: CSSProperties
  close?: CSSProperties
}

export interface AlertProps {
  /** Type of Alert styles, `info` by default (`warning` in banner mode) */
  type?: AlertType
  /** `outlined` (default) draws the tinted background with a colored border, `filled` hides the border */
  variant?: AlertVariant
  /** Content of Alert */
  title?: VueNode
  /** @deprecated Please use `title` instead */
  message?: VueNode
  /** Additional content of Alert */
  description?: VueNode
  /** Whether to show icon, `true` by default in banner mode */
  showIcon?: boolean
  icon?: VueNode
  closable?: AlertClosableType
  closeIcon?: VueNode
  /** Action area, e.g. a small button */
  action?: VueNode
  /** Edge-to-edge banner: no border, no radius */
  banner?: boolean
  role?: string
  rootClass?: string
  classes?: AlertSemanticClassNames
  styles?: AlertSemanticStyles
}

export interface AlertExpose {
  /** The root element, `undefined` once the alert is closed */
  nativeElement: HTMLElement | undefined
}

export interface AlertEmits {
  close: [event: MouseEvent]
  afterClose: []
}

export interface AlertSlots {
  default?: () => any
  title?: () => any
  /** @deprecated Please use `title` instead */
  message?: () => any
  description?: () => any
  icon?: () => any
  closeIcon?: () => any
  action?: () => any
}
