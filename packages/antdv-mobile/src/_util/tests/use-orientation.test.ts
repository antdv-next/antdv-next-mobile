import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import { useOrientation } from '../hooks'

type O = 'horizontal' | 'vertical'

function resolve(orientation?: O, vertical?: boolean, legacy?: O) {
  const [merged, isVertical] = useOrientation(() => orientation, () => vertical, () => legacy)
  expect(isVertical.value).toBe(merged.value === 'vertical')
  return merged.value
}

describe('useOrientation', () => {
  it('defaults to horizontal', () => {
    expect(resolve()).toBe('horizontal')
    const [merged, isVertical] = useOrientation()
    expect(merged.value).toBe('horizontal')
    expect(isVertical.value).toBe(false)
  })

  it('orientation wins over vertical and the legacy prop', () => {
    expect(resolve('vertical', false, 'horizontal')).toBe('vertical')
    expect(resolve('horizontal', true, 'vertical')).toBe('horizontal')
  })

  it('vertical wins over the legacy prop', () => {
    expect(resolve(undefined, true, 'horizontal')).toBe('vertical')
    expect(resolve(undefined, false, 'vertical')).toBe('horizontal')
  })

  it('falls back to the legacy prop', () => {
    expect(resolve(undefined, undefined, 'vertical')).toBe('vertical')
    expect(resolve(undefined, undefined, 'horizontal')).toBe('horizontal')
  })

  it('ignores invalid values', () => {
    expect(resolve('left' as unknown as O, true)).toBe('vertical')
    expect(resolve('left' as unknown as O, undefined, 'vertical')).toBe('vertical')
    expect(resolve(undefined, undefined, 'center' as unknown as O)).toBe('horizontal')
  })

  it('is reactive', () => {
    const props = reactive<{ orientation?: O, vertical?: boolean }>({})
    const [merged, isVertical] = useOrientation(() => props.orientation, () => props.vertical)
    expect(merged.value).toBe('horizontal')
    props.vertical = true
    expect(isVertical.value).toBe(true)
    props.orientation = 'horizontal'
    expect(merged.value).toBe('horizontal')
    expect(isVertical.value).toBe(false)
  })
})
