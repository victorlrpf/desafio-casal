import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import Cadastro from './Cadastro'
import { isAlreadyRegistered } from '@/lib/errors'

const signUp = vi.fn()
vi.mock('@/lib/api', () => ({ signUp: (...a: unknown[]) => signUp(...a) }))

function Where() {
  const l = useLocation()
  return <p data-testid="where">{l.pathname + l.search}</p>
}

async function fill() {
  await userEvent.type(screen.getByLabelText('Nome'), 'Victor')
  await userEvent.type(screen.getByLabelText('E-mail'), 'vi@ex.com')
  await userEvent.type(screen.getByLabelText('Senha'), '123456')
  await userEvent.type(screen.getByLabelText('Confirmar senha'), '123456')
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
}

describe('Cadastro', () => {
  it('quando o e-mail já tem conta, explica e leva para Entrar com o e-mail', async () => {
    signUp.mockRejectedValueOnce(
      Object.assign(new Error('User already registered'), { code: 'user_already_exists' }),
    )
    render(
      <MemoryRouter initialEntries={['/cadastro?next=%2Fconvite%2FABC234']}>
        <Routes>
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/entrar" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )
    await fill()
    expect(screen.getByText('Você já tem conta')).toBeInTheDocument()
    expect(screen.getByText(/já tem cadastro no Desafio do casal/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Entrar com esse e-mail' }))
    expect(screen.getByTestId('where').textContent).toBe(
      '/entrar?email=vi%40ex.com&next=%2Fconvite%2FABC234',
    )
  })

  it('outros erros aparecem normalmente', async () => {
    signUp.mockRejectedValueOnce(new Error('Failed to fetch'))
    render(
      <MemoryRouter initialEntries={['/cadastro']}>
        <Cadastro />
      </MemoryRouter>,
    )
    await fill()
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão')
  })
})

describe('isAlreadyRegistered', () => {
  it('reconhece pelo código ou pela mensagem', () => {
    expect(isAlreadyRegistered({ code: 'user_already_exists' })).toBe(true)
    expect(isAlreadyRegistered({ message: 'User already registered' })).toBe(true)
    expect(isAlreadyRegistered({ message: 'Invalid login credentials' })).toBe(false)
    expect(isAlreadyRegistered(null)).toBe(false)
  })
})
