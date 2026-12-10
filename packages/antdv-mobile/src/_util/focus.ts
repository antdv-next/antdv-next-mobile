type TextControl = HTMLInputElement | HTMLTextAreaElement

export type FocusInputCursor = 'start' | 'end' | 'all'

export interface FocusInputOptions {
  preventScroll?: boolean
  /** Where to put the caret after focusing */
  cursor?: FocusInputCursor
}

/** Puts the caret at the start / end of a text control, or selects all of its text. */
export function setInputCursor(el: TextControl, cursor: FocusInputCursor) {
  const length = el.value.length
  try {
    if (cursor === 'start')
      el.setSelectionRange(0, 0)
    else if (cursor === 'end')
      el.setSelectionRange(length, length)
    else
      el.setSelectionRange(0, length)
  }
  catch {
    // input types such as `number` / `email` do not support selection ranges
  }
}

/** `focus({ cursor, preventScroll })` of the antdv-next inputs. */
export function focusInput(el: TextControl | null | undefined, options?: FocusInputOptions) {
  if (!el)
    return
  el.focus({ preventScroll: options?.preventScroll })
  if (options?.cursor)
    setInputCursor(el, options.cursor)
}
