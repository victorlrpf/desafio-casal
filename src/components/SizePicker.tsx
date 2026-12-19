import { useState } from 'react'
import { MAX_SIZE, MIN_SIZE, SIZE_PRESETS, isValidSize, parseSize, totalFor } from '@/lib/challenge'
import { formatReais } from '@/lib/format'
import { Input } from './ui'

/** Escolha de quantos quadrinhos o desafio tem, com o total que cada um guarda */
export function SizePicker({
  value,
  onChange,
  min = MIN_SIZE,
}: {
  value: number | null
  onChange: (size: number | null) => void
  /** menor tamanho aceito (na edição, não pode cortar quadrinhos já marcados) */
  min?: number
}) {
  const isPreset = value !== null && (SIZE_PRESETS as readonly number[]).includes(value)
  const [custom, setCustom] = useState(!isPreset && value !== null)
  const [text, setText] = useState(value !== null && !isPreset ? String(value) : '')
  const valid = value !== null && isValidSize(value) && value >= min

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-5 gap-2">
        {SIZE_PRESETS.map((p) => {
          const active = !custom && value === p
          const disabled = p < min
          return (
            <button
              key={p}
              type="button"
              disabled={disabled}
              onClick={() => {
                setCustom(false)
                onChange(p)
              }}
              className={`num h-11 rounded-xl border text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                active
                  ? 'border-zinc-900 bg-zinc-900 text-white'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {p}
            </button>
          )
        })}
        <button
          type="button"
          onClick={() => {
            setCustom(true)
            onChange(parseSize(text))
          }}
          className={`h-11 rounded-xl border text-sm font-semibold transition-colors ${
            custom
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          Outro
        </button>
      </div>
      {custom && (
        <Input
          inputMode="numeric"
          aria-label="Quantidade de quadrinhos"
          placeholder={`De ${min} a ${MAX_SIZE}`}
          value={text}
          autoFocus
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 3)
            setText(v)
            onChange(parseSize(v))
          }}
        />
      )}
      <div className="rounded-xl bg-zinc-100 px-3.5 py-3 text-sm">
        {valid ? (
          <p className="text-zinc-700">
            Quadrinhos de R$ 1 a R$ {value}. Cada um guarda{' '}
            <strong className="num text-zinc-900">{formatReais(totalFor(value))}</strong> e o casal{' '}
            <strong className="num text-zinc-900">{formatReais(totalFor(value) * 2)}</strong>.
          </p>
        ) : (
          <p className="text-rose-700">
            Escolha de {min} a {MAX_SIZE} quadrinhos.
          </p>
        )}
      </div>
    </div>
  )
}
