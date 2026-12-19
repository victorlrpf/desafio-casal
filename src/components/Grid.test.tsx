import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Grid } from './Grid'
import { toneOf } from '@/lib/people'

describe('Grid', () => {
  it('mostra todos os quadrinhos e marca ao tocar', async () => {
    const onToggle = vi.fn()
    render(
      <Grid
        size={20}
        marked={new Set([3])}
        tone={toneOf(1)}
        editable
        onToggle={onToggle}
        label="grade"
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(20)
    await userEvent.click(screen.getByRole('button', { name: 'R$ 7' }))
    expect(onToggle).toHaveBeenCalledWith(7, false)
    await userEvent.click(screen.getByRole('button', { name: 'R$ 3, guardado' }))
    expect(onToggle).toHaveBeenCalledWith(3, true)
  })

  it('grade do par não tem botões', () => {
    render(<Grid size={10} marked={new Set()} tone={toneOf(2)} editable={false} label="par" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByLabelText('R$ 10')).toBeInTheDocument()
  })

  it('esconde os marcados quando pedido', () => {
    render(
      <Grid size={10} marked={new Set([1, 2])} tone={toneOf(1)} editable hideMarked label="g" />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(8)
  })
})
