import { describe, expect, it } from 'vitest'
import { mergeModelValue } from '../utils'

describe('mergeModelValue', () => {
  it('deep merges plain objects and keeps untouched siblings', () => {
    const model: Record<string, any> = { user: { name: 'a', age: 1 } }
    const user = model.user
    mergeModelValue(model, { user: { name: 'b' } })
    expect(model.user).toBe(user)
    expect(model.user).toEqual({ name: 'b', age: 1 })
  })

  it('never reaches a prototype through the payload', () => {
    const model: Record<string, any> = {}
    mergeModelValue(model, JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}},"a":{"__proto__":{"polluted":true},"b":1}}'))
    expect(({} as any).polluted).toBeUndefined()
    expect('polluted' in {}).toBe(false)
    expect(Object.keys(model)).toEqual(['a'])
    expect(model.a).toEqual({ b: 1 })
    expect(Object.getPrototypeOf(model.a)).toBe(Object.prototype)
  })

  it('does not merge into inherited values', () => {
    const model: Record<string, any> = {}
    mergeModelValue(model, { toString: { polluted: true } })
    expect((Object.prototype.toString as any).polluted).toBeUndefined()
    expect(Object.keys(model)).toEqual(['toString'])
  })
})
