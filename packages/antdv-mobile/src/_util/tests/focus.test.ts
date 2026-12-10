import { describe, expect, it, vi } from 'vitest'
import { focusInput, setInputCursor } from '../focus'

function createInput(value = 'hello') {
  const el = document.createElement('input')
  el.value = value
  document.body.appendChild(el)
  return el
}

describe('_util/focus', () => {
  it('focuses without touching the selection when no cursor is given', () => {
    const el = createInput()
    const focus = vi.spyOn(el, 'focus')
    const setSelectionRange = vi.spyOn(el, 'setSelectionRange')
    focusInput(el)
    expect(document.activeElement).toBe(el)
    expect(focus).toHaveBeenCalledWith({ preventScroll: undefined })
    expect(setSelectionRange).not.toHaveBeenCalled()
  })

  it('passes preventScroll to the native focus', () => {
    const el = createInput()
    const focus = vi.spyOn(el, 'focus')
    focusInput(el, { preventScroll: true, cursor: 'end' })
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('places the caret at the start / end or selects everything', () => {
    const el = createInput('hello')
    focusInput(el, { cursor: 'start' })
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, 0])
    focusInput(el, { cursor: 'end' })
    expect([el.selectionStart, el.selectionEnd]).toEqual([5, 5])
    focusInput(el, { cursor: 'all' })
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, 5])
  })

  it('works with a textarea', () => {
    const el = document.createElement('textarea')
    el.value = 'a\nb'
    document.body.appendChild(el)
    focusInput(el, { cursor: 'all' })
    expect(document.activeElement).toBe(el)
    expect([el.selectionStart, el.selectionEnd]).toEqual([0, 3])
  })

  it('ignores a missing element', () => {
    expect(() => focusInput(undefined, { cursor: 'all' })).not.toThrow()
    expect(() => focusInput(null)).not.toThrow()
  })

  it('still focuses controls that do not support selection ranges', () => {
    const el = createInput('1')
    vi.spyOn(el, 'setSelectionRange').mockImplementation(() => {
      throw new DOMException('not supported', 'InvalidStateError')
    })
    expect(() => focusInput(el, { cursor: 'all' })).not.toThrow()
    expect(document.activeElement).toBe(el)
    expect(() => setInputCursor(el, 'end')).not.toThrow()
  })
})
