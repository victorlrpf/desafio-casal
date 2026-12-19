import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { HeartHandshake } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useChallenge } from '@/hooks/useChallenge'
import { joinChallenge, previewInvite } from '@/lib/api'
import { normalizeCode, totalFor } from '@/lib/challenge'
import { formatReais } from '@/lib/format'
import { firstName } from '@/lib/people'
import { AuthLayout } from '@/components/AuthLayout'
import { Button, ErrorBox, Field, Input, LinkButton, Loading } from '@/components/ui'

export default function Convite() {
  const { codigo = '' } = useParams()
  const code = normalizeCode(codigo)
  const { user, loading: authLoading } = useAuth()
  const { challenge, isLoading: challengeLoading } = useChallenge()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fullName = String(user?.user_metadata?.full_name ?? '').trim()
  const [displayName, setDisplayName] = useState(fullName.split(/\s+/)[0] ?? '')
  const [error, setError] = useState<unknown>(null)
  const [joining, setJoining] = useState(false)

  const preview = useQuery({
    queryKey: ['convite', code],
    queryFn: () => previewInvite(code),
    enabled: code.length === 6,
  })

  if (authLoading || preview.isLoading || (user && challengeLoading)) return <Loading />
  if (challenge && challenge.couple.invite_code === code) return <Navigate to="/" replace />

  const next = encodeURIComponent(`/convite/${code}`)
  const p = preview.data

  if (!p) {
    return (
      <AuthLayout title="Convite não encontrado">
        {preview.error ? (
          <ErrorBox error={preview.error} onRetry={() => preview.refetch()} />
        ) : (
          <p className="text-sm text-zinc-600">
            Confira o código com quem te convidou. Ele tem 6 letras e números.
          </p>
        )}
        <div className="mt-4">
          <LinkButton to="/" variant="secondary" full>
            Ir para o início
          </LinkButton>
        </div>
      </AuthLayout>
    )
  }

  const owner = firstName(p.owner_name)
  const join = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!displayName.trim()) return setError('Digite como quer aparecer no desafio.')
    setJoining(true)
    try {
      await joinChallenge(code, displayName.trim())
      await queryClient.invalidateQueries({ queryKey: ['desafio'] })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setJoining(false)
    }
  }

  return (
    <AuthLayout title={`${owner} te chamou para o desafio`} subtitle={p.couple_name}>
      <div className="mb-5 flex items-center gap-3 rounded-xl bg-violet-50 p-3.5 text-sm text-violet-900">
        <HeartHandshake className="h-5 w-5 shrink-0 text-violet-600" />
        <p className="num">
          {p.size} quadrinhos para cada um. Completando, cada um guarda{' '}
          <strong>{formatReais(totalFor(p.size))}</strong>.
        </p>
      </div>

      {p.is_full ? (
        <p className="text-sm text-zinc-600">Esse desafio já tem duas pessoas.</p>
      ) : !user ? (
        <div className="space-y-2">
          <p className="mb-3 text-sm text-zinc-600">
            Crie sua conta ou entre para aceitar. Depois você volta direto para cá.
          </p>
          <LinkButton to={`/cadastro?next=${next}`} full>
            Criar conta
          </LinkButton>
          <LinkButton to={`/entrar?next=${next}`} variant="secondary" full>
            Já tenho conta
          </LinkButton>
        </div>
      ) : (
        <form onSubmit={join} className="space-y-4" noValidate>
          <Field label="Seu nome no desafio" htmlFor="display">
            <Input
              id="display"
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>
          {error ? <ErrorBox error={error} /> : null}
          <Button type="submit" full loading={joining}>
            Entrar no desafio
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
