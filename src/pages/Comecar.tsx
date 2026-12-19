import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { KeyRound, Sparkles } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { createChallenge } from '@/lib/api'
import { DEFAULT_SIZE, isValidSize, normalizeCode } from '@/lib/challenge'
import { Button, Card, ErrorBox, Field, Input } from '@/components/ui'
import { SizePicker } from '@/components/SizePicker'

export default function Comecar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fullName = String(user?.user_metadata?.full_name ?? '').trim()
  const [displayName, setDisplayName] = useState(fullName.split(/\s+/)[0] ?? '')
  const [name, setName] = useState('')
  const [size, setSize] = useState<number | null>(DEFAULT_SIZE)
  const [code, setCode] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(false)

  const create = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!displayName.trim()) return setNameError('Digite como quer aparecer no desafio.')
    setNameError(null)
    if (size === null || !isValidSize(size)) return
    setLoading(true)
    try {
      await createChallenge({ name: name.trim(), displayName: displayName.trim(), size })
      await queryClient.invalidateQueries({ queryKey: ['desafio'] })
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  const join = (e: FormEvent) => {
    e.preventDefault()
    const c = normalizeCode(code)
    if (c.length === 6) navigate(`/convite/${c}`)
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Comece o desafio</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Cada um ganha uma grade de quadrinhos numerados. Guardou R$ 57? Marca o 57. Quando os dois
          completarem, o casal guardou o total.
        </p>
      </div>

      <Card>
        <form onSubmit={create} className="space-y-5" noValidate>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-600" />
            <h2 className="text-[15px] font-semibold tracking-tight">Criar um desafio novo</h2>
          </div>
          <Field label="Seu nome no desafio" htmlFor="display" error={nameError ?? undefined}>
            <Input
              id="display"
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>
          <Field label="Nome do desafio" htmlFor="cname" hint="Opcional. Ex.: Viagem de 2027">
            <Input
              id="cname"
              maxLength={60}
              placeholder="Nosso desafio"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-zinc-700">Quantos quadrinhos cada um tem?</p>
            <SizePicker value={size} onChange={setSize} />
          </div>
          {error ? <ErrorBox error={error} /> : null}
          <Button
            type="submit"
            full
            size="lg"
            loading={loading}
            disabled={size === null || !isValidSize(size)}
          >
            Criar desafio
          </Button>
        </form>
      </Card>

      <Card>
        <form onSubmit={join} className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-rose-500" />
            <h2 className="text-[15px] font-semibold tracking-tight">Recebi um convite</h2>
          </div>
          <Field label="Código do convite" htmlFor="code">
            <Input
              id="code"
              autoCapitalize="characters"
              autoComplete="off"
              placeholder="Ex.: K7MQ2X"
              className="font-mono tracking-[0.25em] uppercase"
              value={code}
              onChange={(e) => setCode(normalizeCode(e.target.value))}
            />
          </Field>
          <Button
            type="submit"
            variant="secondary"
            full
            disabled={normalizeCode(code).length !== 6}
          >
            Ver convite
          </Button>
        </form>
      </Card>
    </div>
  )
}
