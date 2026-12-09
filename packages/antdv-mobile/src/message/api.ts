import type { Component, MaybeRef } from 'vue'
import type { Key } from '../_util/type'
import type {
  MessageApi,
  MessageArgsClassNamesType,
  MessageArgsProps,
  MessageArgsStylesType,
  MessageConfigOptions,
  MessageInstance,
  MessageJointContent,
  MessageNotice,
  MessageNoticeType,
  MessageSemanticClassNames,
  MessageSemanticStyles,
  MessageType,
  MessageTypeOpen,
} from './interface'
import { defineComponent, h, isVNode, shallowReactive, shallowRef, unref } from 'vue'
import { inBrowser } from '../_util'
import { nextZIndex } from '../_util/hooks'
import { mountComponent } from '../_util/mount'
import MessageVue from './Message.vue'

const DEFAULT_DURATION = 3

interface NoticeRecord {
  notice: MessageNotice
  onClose?: () => void
  resolvers: Array<(value: boolean) => void>
  timer?: ReturnType<typeof setTimeout>
  /** when the running timer was started */
  startedAt: number
  /** milliseconds left when the timer is (re)started */
  remaining: number
  paused: boolean
}

interface Manager extends MessageInstance {
  /** props for the holder component */
  holderProps: () => Record<string, any>
}

let seed = 0

function isArgsProps(content: MessageJointContent): content is MessageArgsProps {
  return typeof content === 'object' && content !== null && !Array.isArray(content) && !isVNode(content) && 'content' in content
}

const SEMANTIC_KEYS = ['list', 'root', 'wrapper', 'icon', 'title'] as const

function resolveSemantic<T extends object>(value: T | ((info: { props: MessageArgsProps }) => T) | undefined, props: MessageArgsProps): T | undefined {
  return typeof value === 'function' ? value({ props }) : value
}

/** config level first, message level second: class names are joined, styles are merged per key */
function mergeSemantic(
  props: MessageArgsProps,
  classesList: Array<MessageArgsClassNamesType | undefined>,
  stylesList: Array<MessageArgsStylesType | undefined>,
) {
  const classes: MessageSemanticClassNames = {}
  const styles: MessageSemanticStyles = {}
  classesList.forEach((item) => {
    const resolved = resolveSemantic(item, props)
    if (!resolved)
      return
    SEMANTIC_KEYS.forEach((name) => {
      if (resolved[name])
        classes[name] = classes[name] ? `${classes[name]} ${resolved[name]}` : resolved[name]
    })
  })
  stylesList.forEach((item) => {
    const resolved = resolveSemantic(item, props)
    if (!resolved)
      return
    SEMANTIC_KEYS.forEach((name) => {
      if (resolved[name])
        styles[name] = { ...styles[name], ...resolved[name] }
    })
  })
  return { classes, styles }
}

function createManager(config: MaybeRef<MessageConfigOptions | undefined>, ensureHolder: (holderProps: () => Record<string, any>) => void): Manager {
  const notices = shallowRef<MessageNotice[]>([])
  const zIndex = shallowRef<number>()
  const records = new Map<Key, NoticeRecord>()
  /** the config may be a ref / computed: always read the current value */
  const cfg = (): MessageConfigOptions => unref(config) ?? {}

  const holderProps = () => {
    const current = cfg()
    // the holder has no message of its own: function forms get the config as `props`
    const { classes, styles } = mergeSemantic(current as MessageArgsProps, [current.classes], [current.styles])
    return {
      notices: notices.value,
      zIndex: zIndex.value,
      top: current.top,
      getContainer: current.getContainer,
      classes,
      styles,
    }
  }

  function startTimer(record: NoticeRecord, close: () => void) {
    clearTimeout(record.timer)
    record.timer = undefined
    record.paused = false
    if (record.remaining <= 0)
      return
    record.startedAt = Date.now()
    record.timer = setTimeout(close, record.remaining)
  }

  function hold(key: Key) {
    const record = records.get(key)
    if (!record?.timer)
      return
    clearTimeout(record.timer)
    record.timer = undefined
    record.remaining = Math.max(record.remaining - (Date.now() - record.startedAt), 1)
    record.paused = true
  }

  function release(key: Key) {
    const record = records.get(key)
    if (record?.paused)
      startTimer(record, () => remove(key, true))
  }

  function remove(key: Key, callClose: boolean) {
    const record = records.get(key)
    if (!record)
      return
    clearTimeout(record.timer)
    records.delete(key)
    notices.value = notices.value.filter(n => n !== record.notice)
    if (callClose)
      record.onClose?.()
    record.resolvers.forEach(resolve => resolve(true))
  }

  function open(args: MessageArgsProps): MessageType {
    const key = args.key ?? `am-message-${++seed}`
    let resolve!: (value: boolean) => void
    const promise = new Promise<boolean>((r) => {
      resolve = r
    })
    const close = () => remove(key, true)
    const result = close as MessageType
    result.then = (onFulfilled, onRejected) => promise.then(onFulfilled, onRejected)

    if (!inBrowser) {
      resolve(true)
      return result
    }
    ensureHolder(holderProps)

    const prev = records.get(key)
    clearTimeout(prev?.timer)
    const current = cfg()
    const { classes, styles } = mergeSemantic(
      { ...current, ...args } as MessageArgsProps,
      [current.classes, args.classes],
      [current.styles, args.styles],
    )
    const pauseOnHover = (args.pauseOnHover ?? current.pauseOnHover) !== false
    const duration = args.duration ?? current.duration ?? DEFAULT_DURATION
    const notice: MessageNotice = {
      id: prev?.notice.id ?? ++seed,
      key,
      content: args.content,
      type: args.type,
      icon: args.icon,
      class: args.class,
      style: args.style,
      classes,
      styles,
      onClick: args.onClick,
      onHold: pauseOnHover ? () => hold(key) : undefined,
      onRelease: pauseOnHover ? () => release(key) : undefined,
    }
    const record: NoticeRecord = {
      notice,
      onClose: args.onClose,
      resolvers: [...(prev?.resolvers ?? []), resolve],
      startedAt: 0,
      remaining: duration > 0 ? duration * 1000 : 0,
      paused: false,
    }
    records.set(key, record)

    if (prev) {
      notices.value = notices.value.map(n => (n === prev.notice ? notice : n))
    }
    else {
      zIndex.value = nextZIndex()
      notices.value = [...notices.value, notice]
      const { maxCount } = current
      if (typeof maxCount === 'number' && maxCount > 0) {
        while (notices.value.length > maxCount)
          remove(notices.value[0].key, true)
      }
    }

    startTimer(record, close)
    // updated by key while it is being touched / hovered: stay paused until it is released
    if (prev?.paused && pauseOnHover)
      hold(key)

    return result
  }

  function destroy(key?: Key) {
    if (key !== undefined) {
      remove(key, false)
      return
    }
    Array.from(records.keys()).forEach(k => remove(k, false))
  }

  const typeOpen = (type: MessageNoticeType): MessageTypeOpen => (content, duration, onClose) => {
    let args: MessageArgsProps = isArgsProps(content) ? content : { content }
    let mergedDuration: number | undefined
    let mergedOnClose = onClose
    if (typeof duration === 'function')
      mergedOnClose = duration
    else
      mergedDuration = duration
    args = { ...args, type }
    if (mergedDuration !== undefined && args.duration === undefined)
      args.duration = mergedDuration
    if (mergedOnClose && !args.onClose)
      args.onClose = mergedOnClose
    return open(args)
  }

  return {
    open,
    destroy,
    info: typeOpen('info'),
    success: typeOpen('success'),
    error: typeOpen('error'),
    warning: typeOpen('warning'),
    loading: typeOpen('loading'),
    holderProps,
  }
}

// ---------- static api ----------
const globalOptions = shallowReactive<MessageConfigOptions>({})
let holder: { unmount: () => void, instance: any } | undefined

function ensureStaticHolder(holderProps: () => Record<string, any>) {
  if (holder) {
    const el: HTMLElement | undefined = holder.instance?.nativeElement
    // the holder is still attached (or not rendered yet): reuse it
    if (!el || el.isConnected)
      return
    holder.unmount()
    holder = undefined
  }
  const current: { unmount: () => void, instance: any } = { unmount: () => {}, instance: undefined }
  holder = current
  const mounted = mountComponent(
    () => h(MessageVue, {
      ...holderProps(),
      ref: (instance: any) => {
        if (instance)
          current.instance = instance
      },
    }),
    globalOptions.appContext,
  )
  current.unmount = mounted.unmount
}

const staticManager: Manager = createManager(globalOptions, ensureStaticHolder)

function pickInstance(manager: Manager): MessageInstance {
  const { open, destroy, info, success, error, warning, loading } = manager
  return { open, destroy, info, success, error, warning, loading }
}

function useMessage(config?: MaybeRef<MessageConfigOptions>): [MessageInstance, Component] {
  const manager = createManager(config, () => {})
  const ContextHolder = defineComponent({
    name: 'AmMessageContextHolder',
    setup() {
      return () => h(MessageVue, manager.holderProps())
    },
  })
  return [pickInstance(manager), ContextHolder]
}

const message: MessageApi = {
  ...pickInstance(staticManager),
  config(options) {
    Object.assign(globalOptions, options)
  },
  useMessage,
}

export { useMessage }

export default message
