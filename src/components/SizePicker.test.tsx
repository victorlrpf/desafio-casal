import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SizePicker } from './SizePicker'

function Harness({ initial = 200, min }: { initial?: number | null; min?: number }) {
  const [v, setV] = useState<number | null>(initial)
  return <SizePicker value={v} onChange={setV} min={min} />
}

describe('SizePicker', () => {
  it('mostra quanto cada um e o casal guardam', async () => {
    render(<Harness />)
    expect(screen.getByText('R$ 20.100')).toBeInTheDocument()
    expect(screen.getByText('R$ 40.200')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '100' }))
    expect(screen.getByText('R$ 5.050')).toBeInTheDocument()
  })

  it('aceita outro tamanho e avisa fora do limite', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Outro' }))
    const input = screen.getByLabelText('Quantidade de quadrinhos')
    await userEvent.type(input, '30')
    expect(screen.getByText('R$ 465')).toBeInTheDocument()
    await userEvent.clear(input)
    await userEvent.type(input, '5')
    expect(screen.getByText(/Escolha de 10 a 500/)).toBeInTheDocument()
  })

  it('desliga atalhos menores que o mínimo', () => {
    const onChange = vi.fn()
    render(<SizePicker value={200} onChange={onChange} min={120} />)
    expect(screen.getByRole('button', { name: '50' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '100' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '200' })).toBeEnabled()
  })
})
