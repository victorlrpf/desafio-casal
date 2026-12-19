import { describe, expect, it } from 'vitest'
import { formatReais } from './format'

describe('formatReais', () => {
  it('mostra reais inteiros com ponto de milhar', () => {
    expect(formatReais(20100)).toBe('R$ 20.100')
    expect(formatReais(57)).toBe('R$ 57')
    expect(formatReais(0)).toBe('R$ 0')
  })
})
