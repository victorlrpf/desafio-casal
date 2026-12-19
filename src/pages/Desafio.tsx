import { useCallback, useState } from 'react'
import { Dices, Eye, EyeOff, PartyPopper, RotateCcw, X } from 'lucide-react'
import { useToggleSquare, type Person } from '@/hooks/useChallenge'
import type { Challenge } from '@/lib/api'
import { coupleProgress, pickRandom, totalFor } from '@/lib/challenge'
import { formatReais } from '@/lib/format'
import { firstName, toneOf } from '@/lib/people'
import { errorMessage } from '@/lib/errors'
import { Button, Card } from '@/components/ui'
import { Grid } from '@/components/Grid'
import { PersonCard } from '@/components/PersonCard'
import { InviteCard } from '@/components/InviteCard'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Toast, type ToastData } from '@/components/Toast'

export default function Desafio({
  challenge,
  me,
  partner,
}: {
  challenge: Challenge
  me: Person
  partner: Person | null
}) {
  const { couple } = challenge
  const size = couple.size
  const [viewing, setViewing] = useState<'me' | 'partner'>('me')
  const [hideMarked, setHideMarked] = useState(false)
  const [drawn, setDrawn] = useState<number | null>(null)
  const [unmarking, setUnmarking] = useState<number | null>(null)
  const [toast, setToast] = useState<ToastData | null>(null)
  const toggle = useToggleSquare()
  const closeToast = useCallback(() => setToast(null), [])

  const shown = viewing === 'partner' && partner ? partner : me
  const tone = toneOf(shown.member.position)
  const couplePr = coupleProgress(me.progress, partner?.progress ?? null, size)
  const meShare = couplePr.total ? (me.progress.saved / couplePr.total) * 100 : 0
  const partnerShare = couplePr.total ? ((partner?.progress.saved ?? 0) / couplePr.total) * 100 : 0

  const run = (number: number, mark: boolean) => {
    toggle.mutate(
      { coupleId: couple.id, number, mark },
      {
        onSuccess: () => {
          if (mark) {
            setToast({
              id: Date.now(),
              text: `R$ ${number} guardado`,
              actionLabel: 'Desfazer',
              onAction: () => run(number, false),
            })
          }
        },
        onError: (e) => setToast({ id: Date.now(), text: errorMessage(e) }),
      },
    )
  }

  const onToggle = useCallback(
    (number: number, isMarked: boolean) => {
      if (isMarked) setUnmarking(number)
      else {
        if (drawn === number) setDrawn(null)
        run(number, true)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawn, couple.id],
  )

  const draw = () => setDrawn(pickRandom(size, me.marked))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="truncate text-2xl font-semibold tracking-tight">{couple.name}</h1>
        <p className="num text-sm text-zinc-500">
          {size} quadrinhos cada · {formatReais(totalFor(size))} por pessoa
        </p>
      </div>

      <Card className="overflow-hidden">
        <p className="text-sm font-medium text-zinc-500">O casal já guardou</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="num text-3xl font-semibold tracking-tight">
            {formatReais(couplePr.saved)}
          </span>
          <span className="num text-sm text-zinc-500">de {formatReais(couplePr.total)}</span>
        </div>
        <div
          className="mt-4 flex h-3 overflow-hidden rounded-full bg-zinc-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.floor(couplePr.percent)}
          aria-label="Progresso do casal"
        >
          <div
            className={`${toneOf(me.member.position).bar} transition-all`}
            style={{ width: `${meShare}%` }}
          />
          {partner && (
            <div
              className={`${toneOf(partner.member.position).bar} transition-all`}
              style={{ width: `${partnerShare}%` }}
            />
          )}
        </div>
        <div className="num mt-2 flex justify-between text-xs text-zinc-500">
          <span>{couplePr.percent.toLocaleString('pt-BR')}%</span>
          <span>Faltam {formatReais(couplePr.remaining)}</span>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2">
        <PersonCard
          person={me}
          size={size}
          active={viewing === 'me'}
          onClick={() => setViewing('me')}
        />
        {partner ? (
          <PersonCard
            person={partner}
            size={size}
            active={viewing === 'partner'}
            onClick={() => setViewing('partner')}
          />
        ) : (
          <InviteCard code={couple.invite_code} compact />
        )}
      </div>

      {couplePr.done ? (
        <Celebration total={couplePr.total} />
      ) : shown.progress.done ? (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <PartyPopper className="h-5 w-5 shrink-0" />
          {shown.isMe
            ? `Você completou a sua grade e guardou ${formatReais(shown.progress.saved)}.`
            : `${firstName(shown.member.display_name)} completou a grade e guardou ${formatReais(shown.progress.saved)}.`}
        </div>
      ) : null}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">
              {shown.isMe ? 'Sua grade' : `Grade de ${firstName(shown.member.display_name)}`}
            </h2>
            <p className="num text-xs text-zinc-500">
              Faltam {shown.progress.left} quadrinhos · {formatReais(shown.progress.remaining)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={hideMarked ? Eye : EyeOff}
              onClick={() => setHideMarked((v) => !v)}
            >
              {hideMarked ? 'Mostrar todos' : 'Só os que faltam'}
            </Button>
            {shown.isMe && !me.progress.done && (
              <Button variant="secondary" size="sm" icon={Dices} onClick={draw}>
                Sortear
              </Button>
            )}
          </div>
        </div>

        {shown.isMe && drawn !== null && (
          <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-card">
            <span
              className={`num flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-semibold ${tone.fill}`}
            >
              {drawn}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Quadrinho sorteado: R$ {drawn}</p>
              <p className="text-xs text-zinc-500">Guardou esse valor? Marque aqui ou na grade.</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button size="sm" onClick={() => onToggle(drawn, false)}>
                Guardei
              </Button>
              <button
                type="button"
                onClick={draw}
                aria-label="Sortear outro"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDrawn(null)}
                aria-label="Fechar sorteio"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {!shown.isMe && (
          <p className="text-xs text-zinc-500">
            Você vê a grade de {firstName(shown.member.display_name)}, mas só quem é dono marca.
          </p>
        )}

        <Grid
          size={size}
          marked={shown.marked}
          tone={tone}
          editable={shown.isMe}
          highlight={shown.isMe ? drawn : null}
          hideMarked={hideMarked}
          onToggle={onToggle}
          label={shown.isMe ? 'Sua grade de quadrinhos' : 'Grade do seu par'}
        />
        {hideMarked && shown.progress.left === 0 && (
          <p className="py-6 text-center text-sm text-zinc-500">
            Todos os quadrinhos estão marcados.
          </p>
        )}
      </section>

      <ConfirmDialog
        open={unmarking !== null}
        title={`Desmarcar o quadrinho ${unmarking ?? ''}?`}
        confirmLabel="Desmarcar"
        danger
        onCancel={() => setUnmarking(null)}
        onConfirm={() => {
          if (unmarking !== null) run(unmarking, false)
          setUnmarking(null)
        }}
      >
        Os R$ {unmarking} saem do total guardado. Use se marcou sem querer.
      </ConfirmDialog>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  )
}

function Celebration({ total }: { total: number }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-5 text-white shadow-float">
      <PartyPopper className="h-7 w-7" />
      <p className="mt-3 text-lg font-semibold tracking-tight">Desafio completo!</p>
      <p className="num mt-1 text-sm text-white/85">
        Vocês marcaram todos os quadrinhos e guardaram {formatReais(total)} juntos.
      </p>
    </div>
  )
}
