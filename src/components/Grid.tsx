import { memo } from 'react'
import type { Tone } from '@/lib/people'

type Props = {
  size: number
  marked: ReadonlySet<number>
  tone: Tone
  /** só a própria grade pode ser marcada */
  editable: boolean
  highlight?: number | null
  hideMarked?: boolean
  onToggle?: (number: number, isMarked: boolean) => void
  label: string
}

export const Grid = memo(function Grid({
  size,
  marked,
  tone,
  editable,
  highlight,
  hideMarked,
  onToggle,
  label,
}: Props) {
  const numbers = Array.from({ length: size }, (_, i) => i + 1)
  return (
    <div
      role="group"
      aria-label={label}
      className="grid grid-cols-8 gap-1.5 min-[400px]:grid-cols-10 sm:grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]"
    >
      {numbers.map((n) => {
        const isMarked = marked.has(n)
        if (hideMarked && isMarked) return null
        const base =
          'num flex aspect-square items-center justify-center rounded-lg border text-[11px] font-semibold select-none sm:text-xs'
        const look = isMarked
          ? tone.fill
          : 'border-zinc-200 bg-white text-zinc-600 shadow-[0_1px_0_rgb(24_24_27/0.03)]'
        const hl = highlight === n ? `ring-2 ring-offset-2 ${tone.ring} animate-pulse` : ''
        if (!editable) {
          return (
            <div
              key={n}
              className={`${base} ${look} ${hl}`}
              aria-label={`R$ ${n}${isMarked ? ', guardado' : ''}`}
            >
              {n}
            </div>
          )
        }
        return (
          <button
            key={n}
            type="button"
            aria-pressed={isMarked}
            aria-label={`R$ ${n}${isMarked ? ', guardado' : ''}`}
            onClick={() => onToggle?.(n, isMarked)}
            className={`${base} ${look} ${hl} transition-transform active:scale-90 ${
              isMarked ? '' : 'hover:border-zinc-300 hover:bg-zinc-50'
            }`}
          >
            {n}
          </button>
        )
      })}
    </div>
  )
})
