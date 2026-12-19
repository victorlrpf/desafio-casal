import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Desafio from './Desafio'
import { buildPeople } from '@/hooks/useChallenge'
import type { Challenge } from '@/lib/api'

const mutate = vi.fn()
vi.mock('@/hooks/useChallenge', async (orig) => ({
  ...(await orig<typeof import('@/hooks/useChallenge')>()),
  useToggleSquare: () => ({ mutate }),
}))

function challenge(withPartner: boolean): Challenge {
  return {
    couple: {
      id: 'c1',
      name: 'Viagem',
      size: 20,
      invite_code: 'K7MQ2X',
      created_by: 'a',
      created_at: '2026-12-19T10:00:00Z',
    },
    members: [
      { couple_id: 'c1', user_id: 'a', display_name: 'Ana Souza', position: 1, joined_at: '' },
      ...(withPartner
        ? [
            {
              couple_id: 'c1',
              user_id: 'b',
              display_name: 'Beto',
              position: 2 as const,
              joined_at: '',
            },
          ]
        : []),
    ],
    marks: [
      { couple_id: 'c1', user_id: 'a', number: 10, marked_at: '2026-12-19T10:00:00Z' },
      ...(withPartner
        ? [{ couple_id: 'c1', user_id: 'b', number: 20, marked_at: '2026-12-19T11:00:00Z' }]
        : []),
    ],
  }
}

function setup(withPartner = true) {
  const c = challenge(withPartner)
  const people = buildPeople(c, 'a')
  render(
    <Desafio
      challenge={c}
      me={people.find((p) => p.isMe)!}
      partner={people.find((p) => !p.isMe) ?? null}
    />,
  )
}

beforeEach(() => mutate.mockReset())

describe('Desafio', () => {
  it('mostra o total do casal', () => {
    setup()
    expect(screen.getByText('R$ 30')).toBeInTheDocument()
    expect(screen.getByText('de R$ 420')).toBeInTheDocument()
  })

  it('marca um quadrinho na própria grade', async () => {
    setup()
    const grid = screen.getByRole('group', { name: 'Sua grade de quadrinhos' })
    await userEvent.click(within(grid).getByRole('button', { name: 'R$ 5' }))
    expect(mutate).toHaveBeenCalledWith(
      { coupleId: 'c1', number: 5, mark: true },
      expect.any(Object),
    )
  })

  it('pede confirmação antes de desmarcar', async () => {
    setup()
    const grid = screen.getByRole('group', { name: 'Sua grade de quadrinhos' })
    await userEvent.click(within(grid).getByRole('button', { name: 'R$ 10, guardado' }))
    expect(mutate).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Desmarcar' }))
    expect(mutate).toHaveBeenCalledWith(
      { coupleId: 'c1', number: 10, mark: false },
      expect.any(Object),
    )
  })

  it('mostra a grade do par só para ver', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: /Beto/ }))
    const grid = screen.getByRole('group', { name: 'Grade do seu par' })
    expect(within(grid).queryAllByRole('button')).toHaveLength(0)
    expect(within(grid).getByLabelText('R$ 20, guardado')).toBeInTheDocument()
  })

  it('sem par, mostra o convite', () => {
    setup(false)
    expect(screen.getByText('Convide seu par')).toBeInTheDocument()
    expect(screen.getByText('K7MQ2X')).toBeInTheDocument()
  })

  it('sorteia um quadrinho livre', async () => {
    setup()
    await userEvent.click(screen.getByRole('button', { name: 'Sortear' }))
    expect(screen.getByText(/Quadrinho sorteado: R\$ \d+/)).toBeInTheDocument()
    expect(screen.queryByText('Quadrinho sorteado: R$ 10')).not.toBeInTheDocument()
  })
})
