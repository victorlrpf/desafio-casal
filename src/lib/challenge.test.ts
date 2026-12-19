import { describe, expect, it } from 'vitest'
import {
  coupleProgress,
  isValidSize,
  normalizeCode,
  parseSize,
  pickRandom,
  progressOf,
  totalFor,
} from './challenge'

describe('totalFor', () => {
  it('soma de 1 até o tamanho', () => {
    expect(totalFor(200)).toBe(20100)
    expect(totalFor(100)).toBe(5050)
    expect(totalFor(365)).toBe(66795)
    expect(totalFor(10)).toBe(55)
  })
})

describe('isValidSize', () => {
  it('aceita de 10 a 500, só inteiros', () => {
    expect(isValidSize(10)).toBe(true)
    expect(isValidSize(500)).toBe(true)
    expect(isValidSize(9)).toBe(false)
    expect(isValidSize(501)).toBe(false)
    expect(isValidSize(20.5)).toBe(false)
  })
})

describe('progressOf', () => {
  it('soma os valores marcados e o que falta', () => {
    const p = progressOf([1, 200, 57], 200)
    expect(p).toMatchObject({ saved: 258, total: 20100, remaining: 19842, count: 3, left: 197 })
    expect(p.percent).toBe(1.2)
    expect(p.done).toBe(false)
  })

  it('ignora números fora da grade (depois de diminuir o tamanho)', () => {
    expect(progressOf([5, 60], 50).saved).toBe(5)
  })

  it('grade completa', () => {
    const all = Array.from({ length: 10 }, (_, i) => i + 1)
    const p = progressOf(all, 10)
    expect(p.done).toBe(true)
    expect(p.percent).toBe(100)
    expect(p.remaining).toBe(0)
  })

  it('não arredonda para 100% antes de terminar', () => {
    const almost = Array.from({ length: 199 }, (_, i) => i + 2)
    expect(progressOf(almost, 200).percent).toBe(99.9)
  })
})

describe('coupleProgress', () => {
  it('junta as duas pessoas', () => {
    const a = progressOf([10, 20], 100)
    const b = progressOf([5], 100)
    const c = coupleProgress(a, b, 100)
    expect(c).toMatchObject({ saved: 35, total: 10100, count: 3, left: 197, done: false })
  })

  it('sem o par ainda, o total continua sendo do casal', () => {
    const c = coupleProgress(progressOf([100], 100), null, 100)
    expect(c.total).toBe(10100)
    expect(c.saved).toBe(100)
  })
})

describe('pickRandom', () => {
  it('só sorteia quadrinhos livres', () => {
    const marked = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(pickRandom(10, marked)).toBe(10)
  })

  it('usa o número aleatório dado', () => {
    expect(pickRandom(10, new Set(), () => 0)).toBe(1)
    expect(pickRandom(10, new Set(), () => 0.999999)).toBe(10)
    expect(pickRandom(10, new Set([1]), () => 0)).toBe(2)
  })

  it('devolve null com a grade completa', () => {
    const all = new Set(Array.from({ length: 10 }, (_, i) => i + 1))
    expect(pickRandom(10, all)).toBeNull()
  })
})

describe('parseSize e normalizeCode', () => {
  it('lê só os dígitos', () => {
    expect(parseSize('2 0 0')).toBe(200)
    expect(parseSize('')).toBeNull()
    expect(parseSize('abc')).toBeNull()
  })

  it('deixa o código em maiúsculas com 6 caracteres', () => {
    expect(normalizeCode(' k7m-q2x ')).toBe('K7MQ2X')
    expect(normalizeCode('abcdefgh')).toBe('ABCDEF')
  })
})
