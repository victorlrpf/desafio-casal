import { useMemo } from 'react'
import { History } from 'lucide-react'
import { useChallenge } from '@/hooks/useChallenge'
import { formatReais, formatTime } from '@/lib/format'
import { groupByDay } from '@/lib/history'
import { firstName, toneOf } from '@/lib/people'
import { EmptyState, ErrorBox, LinkButton, Loading, PageHeader } from '@/components/ui'
import type { Member } from '@/lib/api'

export default function Historico() {
  const { challenge, isLoading, error, refetch, user } = useChallengeWithUser()
  const groups = useMemo(() => groupByDay(challenge?.marks ?? []), [challenge])
  const members = useMemo(() => {
    const map = new Map<string, Member>()
    challenge?.members.forEach((m) => map.set(m.user_id, m))
    return map
  }, [challenge])

  if (isLoading) return <Loading />
  if (error) return <ErrorBox error={error} onRetry={() => refetch()} />
  if (!challenge) {
    return (
      <EmptyState
        icon={History}
        title="Nenhum desafio ainda"
        text="Crie um desafio ou entre no do seu par para ver o histórico."
        action={
          <LinkButton to="/" full>
            Começar
          </LinkButton>
        }
      />
    )
  }

  return (
    <div>
      <PageHeader title="Histórico" subtitle="Tudo que o casal já guardou, dia a dia" />
      {groups.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nada marcado ainda"
          text="Quando alguém marcar um quadrinho, ele aparece aqui."
        />
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.key}>
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h2 className="text-sm font-semibold text-zinc-700">{g.label}</h2>
                <span className="num text-xs text-zinc-500">{formatReais(g.total)}</span>
              </div>
              <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-card">
                {g.items.map((m) => {
                  const member = members.get(m.user_id)
                  const tone = toneOf(member?.position ?? 1)
                  const who =
                    m.user_id === user?.id ? 'Você' : firstName(member?.display_name ?? 'Par')
                  return (
                    <li
                      key={`${m.user_id}-${m.number}`}
                      className="flex items-center gap-3 px-4 py-3"
                    >
                      <span
                        className={`num flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${tone.soft}`}
                      >
                        {m.number}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{who} guardou</p>
                        <p className="text-xs text-zinc-500">{formatTime(m.marked_at)}</p>
                      </div>
                      <span className="num text-sm font-semibold">{formatReais(m.number)}</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

function useChallengeWithUser() {
  const c = useChallenge()
  return { ...c, user: c.me ? { id: c.me.member.user_id } : null }
}
