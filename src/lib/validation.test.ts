import { describe, expect, it } from 'vitest'
import { validateSignUp } from './validation'

describe('validateSignUp', () => {
  it('aceita dados certos', () => {
    expect(
      validateSignUp({ name: 'Ana', email: 'ana@ex.com', password: '123456', confirm: '123456' }),
    ).toEqual({})
  })

  it('aponta cada problema', () => {
    const e = validateSignUp({ name: 'A', email: 'ana', password: '123', confirm: '12' })
    expect(Object.keys(e).sort()).toEqual(['confirm', 'email', 'name', 'password'])
  })
})
