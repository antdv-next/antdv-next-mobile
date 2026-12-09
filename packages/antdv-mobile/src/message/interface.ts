import type { AppContext, Component, CSSProperties, MaybeRef } from 'vue'
import type { Key, Numeric, VueNode } from '../_util/type'

export type MessageNoticeType = 'info' | 'success' | 'error' | 'warning' | 'loading'

export interface MessageSemanticClassNames {
  /** The holder of all messages (config level only) */
  list?: string
  /** One message row */
  root?: string
  /** The visible capsule */
  wrapper?: string
  icon?: string
  /** The content */
  title?: string
}

export interface MessageSemanticStyles {
  /** The holder of all messages (config level only) */
  list?: CSSProperties
  /** One message row */
  root?: CSSProperties
  /** The visible capsule */
  wrapper?: CSSProperties
  icon?: CSSProperties
  /** The content */
  title?: CSSProperties
}

export type MessageSemanticName = keyof MessageSemanticClassNames & keyof MessageSemanticStyles

/** Semantic class names: an object, or a function of the merged message props */
export type MessageArgsClassNamesType
  = | MessageSemanticClassNames
    | ((info: { props: MessageArgsProps }) => MessageSemanticClassNames)

/** Semantic styles: an object, or a function of the merged message props */
export type MessageArgsStylesType
  = | MessageSemanticStyles
    | ((info: { props: MessageArgsProps }) => MessageSemanticStyles)

export interface MessageConfigOptions {
  /** Distance from the top of the viewport (the safe area is added automatically) */
  top?: Numeric
  /** Default duration in seconds */
  duration?: number
  /** Max messages shown at once; the earliest one is closed when exceeded */
  maxCount?: number
  getContainer?: () => HTMLElement
  /** Pause the timer while a message is touched (or hovered with a mouse), default `true` */
  pauseOnHover?: boolean
  /** Semantic class names of every message */
  classes?: MessageArgsClassNamesType
  /** Semantic styles of every message */
  styles?: MessageArgsStylesType
  /** App context for globally registered components / provides inside the content (static usage) */
  appContext?: AppContext
}

export interface MessageArgsProps {
  content: VueNode
  /** Seconds before the message closes itself, `0` keeps it open */
  duration?: number
  type?: MessageNoticeType
  icon?: VueNode
  /** Messages with the same key are updated in place */
  key?: Key
  class?: string
  style?: CSSProperties
  classes?: MessageArgsClassNamesType
  styles?: MessageArgsStylesType
  /** Pause the timer while the message is touched (or hovered with a mouse), default `true` */
  pauseOnHover?: boolean
  onClose?: () => void
  onClick?: (event: MouseEvent) => void
}

export type MessageJointContent = VueNode | MessageArgsProps

/** Close handle: call it to close the message, `then` it to wait until it is closed. */
export interface MessageType extends PromiseLike<boolean> {
  (): void
}

export type MessageTypeOpen = (
  content: MessageJointContent,
  /** Seconds, or the `onClose` callback */
  duration?: number | (() => void),
  onClose?: () => void,
) => MessageType

export interface MessageInstance {
  info: MessageTypeOpen
  success: MessageTypeOpen
  error: MessageTypeOpen
  warning: MessageTypeOpen
  loading: MessageTypeOpen
  open: (args: MessageArgsProps) => MessageType
  /** Close one message by key, or all of them */
  destroy: (key?: Key) => void
}

export interface MessageApi extends MessageInstance {
  /** Global config of the static methods */
  config: (options: MessageConfigOptions) => void
  /** `const [messageApi, ContextHolder] = message.useMessage()` */
  useMessage: (config?: MaybeRef<MessageConfigOptions>) => [MessageInstance, Component]
}

/** One rendered message (internal contract between the api and the holder component) */
export interface MessageNotice {
  id: number
  key: Key
  content: VueNode
  type?: MessageNoticeType
  icon?: VueNode
  class?: string
  style?: CSSProperties
  /** resolved semantic class names / styles (config + message) */
  classes?: MessageSemanticClassNames
  styles?: MessageSemanticStyles
  onClick?: (event: MouseEvent) => void
  /** pause / resume the close timer (set when `pauseOnHover` is on) */
  onHold?: () => void
  onRelease?: () => void
}

export interface MessageHolderProps {
  notices?: MessageNotice[]
  /** only the `list` key is read here, the other keys travel with each notice */
  classes?: MessageSemanticClassNames
  styles?: MessageSemanticStyles
  top?: Numeric
  zIndex?: number
  getContainer?: () => HTMLElement
}
