import { describe, expect, it } from 'vitest'
import { deleteValue, getValue, mergeModelValue, setValue } from '../utils'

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

describe('name paths', () => {
  it('setValue never writes through a prototype segment', () => {
    const model: Record<string, any> = { a: { b: 1 } }
    setValue(model, ['__proto__', 'polluted'], true)
    setValue(model, ['a', '__proto__', 'polluted'], true)
    setValue(model, ['constructor', 'prototype', 'polluted'], true)
    setValue(model, ['a', 'prototype'], true)
    setValue(model, ['__proto__'], { polluted: true })
    expect(({} as any).polluted).toBeUndefined()
    expect((model as any).polluted).toBeUndefined()
    expect(Object.getPrototypeOf(model)).toBe(Object.prototype)
    expect(model).toEqual({ a: { b: 1 } })
    expect(Object.keys(model)).toEqual(['a'])

    setValue(model, ['a', 'c', 0], 2)
    expect(model).toEqual({ a: { b: 1, c: [2] } })
  })

  it('deleteValue never deletes from a prototype', () => {
    const model: Record<string, any> = { a: { b: 1 } }
    deleteValue(model, ['__proto__', 'toString'])
    deleteValue(model, ['a', '__proto__', 'hasOwnProperty'])
    deleteValue(model, ['constructor', 'prototype', 'valueOf'])
    expect(typeof Object.prototype.toString).toBe('function')
    expect(typeof Object.prototype.hasOwnProperty).toBe('function')
    expect(typeof Object.prototype.valueOf).toBe('function')
    deleteValue(model, ['a', 'b'])
    expect(model).toEqual({ a: {} })
  })

  it('getValue does not hand out a prototype', () => {
    const model = { a: { b: 1 } }
    expect(getValue(model, ['__proto__'])).toBeUndefined()
    expect(getValue(model, ['a', 'constructor', 'prototype'])).toBeUndefined()
    expect(getValue(model, ['a', 'b'])).toBe(1)
  })
})
