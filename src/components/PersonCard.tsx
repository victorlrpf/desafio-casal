import type { Person } from '@/hooks/useChallenge'
import { formatReais } from '@/lib/format'
import { firstName, toneOf } from '@/lib/people'
import { ProgressRing } from './ProgressRing'

export function PersonCard({
  person,
  size,
  active,
  onClick,
}: {
  person: Person
  size: number
  active?: boolean
  onClick?: () => void
}) {
  const tone = toneOf(person.member.position)
  const { progress } = person
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 rounded-2xl border bg-white p-3.5 text-left shadow-card transition-colors ${
        active ? 'border-zinc-900' : 'border-zinc-200/80 hover:border-zinc-300'
      }`}
    >
      <ProgressRing percent={progress.percent} strokeClass={tone.stroke} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 truncate text-sm font-medium text-zinc-600">
          <span className={`h-2 w-2 shrink-0 rounded-full ${tone.bar}`} aria-hidden />
          {person.isMe ? 'Você' : firstName(person.member.display_name)}
        </p>
        <p className="num truncate text-lg font-semibold tracking-tight">
          {formatReais(progress.saved)}
        </p>
        <p className="num truncate text-xs text-zinc-500">
          {progress.count} de {size} quadrinhos
        </p>
      </div>
    </button>
  )
}
