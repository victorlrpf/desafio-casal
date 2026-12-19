import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, UserX } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useChallenge } from '@/hooks/useChallenge'
import { leaveChallenge, signOut, updateChallenge } from '@/lib/api'
import { isValidSize } from '@/lib/challenge'
import { formatReais } from '@/lib/format'
import { Button, Card, ErrorBox, Field, Input, Loading, Notice, PageHeader } from '@/components/ui'
import { SizePicker } from '@/components/SizePicker'
import { InviteCard } from '@/components/InviteCard'
import { InstallBanner } from '@/components/InstallBanner'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import type { Challenge } from '@/lib/api'
import type { Person } from '@/hooks/useChallenge'

export default function Perfil() {
  const { user } = useAuth()
  const { challenge, me, partner, isLoading } = useChallenge()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [leaving, setLeaving] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [leaveError, setLeaveError] = useState<unknown>(null)

  if (isLoading) return <Loading />

  const doLeave = async () => {
    setLeaving(true)
    setLeaveError(null)
    try {
      await leaveChallenge()
      await queryClient.invalidateQueries({ queryKey: ['desafio'] })
      setConfirmLeave(false)
      navigate('/', { replace: true })
    } catch (e) {
      setLeaveError(e)
      setConfirmLeave(false)
    } finally {
      setLeaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title="Perfil" subtitle={user?.email ?? undefined} />

      {challenge && me && (
        <>
          <ChallengeSettings
            key={`${challenge.couple.name}-${challenge.couple.size}`}
            challenge={challenge}
            me={me}
            partner={partner}
          />
          {!partner && <InviteCard code={challenge.couple.invite_code} />}
        </>
      )}

      <InstallBanner variant="card" />

      <Card className="space-y-3">
        <Button variant="secondary" full icon={LogOut} onClick={() => signOut()}>
          Sair da conta
        </Button>
        {challenge && (
          <Button variant="danger" full icon={UserX} onClick={() => setConfirmLeave(true)}>
            Sair do desafio
          </Button>
        )}
        {leaveError ? <ErrorBox error={leaveError} /> : null}
      </Card>

      <ConfirmDialog
        open={confirmLeave}
        title="Sair do desafio?"
        confirmLabel="Sair e apagar"
        danger
        loading={leaving}
        onCancel={() => setConfirmLeave(false)}
        onConfirm={doLeave}
      >
        Os seus {me?.progress.count ?? 0} quadrinhos marcados (
        {formatReais(me?.progress.saved ?? 0)}) serão apagados e não dá para desfazer.
        {partner ? ' A grade do seu par continua como está.' : ' O desafio será apagado.'}
      </ConfirmDialog>
    </div>
  )
}

function ChallengeSettings({
  challenge,
  me,
  partner,
}: {
  challenge: Challenge
  me: Person
  partner: Person | null
}) {
  const queryClient = useQueryClient()
  const [displayName, setDisplayName] = useState(me.member.display_name)
  const [coupleName, setCoupleName] = useState(challenge.couple.name)
  const [size, setSize] = useState<number | null>(challenge.couple.size)
  const [error, setError] = useState<unknown>(null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  // não dá para diminuir abaixo do maior quadrinho já marcado por qualquer um dos dois
  const highest = Math.max(0, ...me.marked, ...(partner?.marked ?? []))
  const minSize = Math.max(10, highest)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSaved(false)
    if (!displayName.trim()) return setError('Digite seu nome no desafio.')
    if (size === null || !isValidSize(size) || size < minSize) return
    setSaving(true)
    try {
      await updateChallenge({
        displayName: displayName.trim(),
        coupleName: coupleName.trim() || null,
        size: size === challenge.couple.size ? null : size,
      })
      await queryClient.invalidateQueries({ queryKey: ['desafio'] })
      setSaved(true)
    } catch (err) {
      setError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <form onSubmit={save} className="space-y-5" noValidate>
        <h2 className="text-[15px] font-semibold tracking-tight">Desafio</h2>
        <Field label="Seu nome no desafio" htmlFor="display">
          <Input
            id="display"
            maxLength={40}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        </Field>
        <Field label="Nome do desafio" htmlFor="cname">
          <Input
            id="cname"
            maxLength={60}
            value={coupleName}
            onChange={(e) => setCoupleName(e.target.value)}
          />
        </Field>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-zinc-700">Quadrinhos de cada um</p>
          <SizePicker value={size} onChange={setSize} min={minSize} />
          {highest > 10 && (
            <p className="text-xs text-zinc-500">
              Dá para diminuir até {minSize}, porque o quadrinho {highest} já está marcado.
            </p>
          )}
        </div>
        {error ? <ErrorBox error={error} /> : null}
        {saved && <Notice tone="success">Alterações salvas.</Notice>}
        <Button
          type="submit"
          full
          loading={saving}
          disabled={size === null || !isValidSize(size) || size < minSize}
        >
          Salvar
        </Button>
      </form>
    </Card>
  )
}
