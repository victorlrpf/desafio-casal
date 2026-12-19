import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/AuthLayout'
import { Button, ErrorBox, Field, Input } from '@/components/ui'
import { safeNext } from '@/components/RequireAuth'
import { signIn } from '@/lib/api'

export default function Entrar() {
  const navigate = useNavigate()
  const location = useLocation()
  const next = safeNext(location.search)
  const qs = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''
  const [email, setEmail] = useState(() => new URLSearchParams(location.search).get('email') ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setFieldError('Digite um e-mail válido.')
    if (!password) return setFieldError('Digite sua senha.')
    setFieldError(null)
    setLoading(true)
    try {
      await signIn(email.trim(), password)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Entrar"
      subtitle="Continue o desafio de onde parou. Se você usa o app Caixinha, a conta é a mesma."
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="E-mail" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Senha" htmlFor="password" error={fieldError ?? undefined}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            autoFocus={!!email}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error ? <ErrorBox error={error} /> : null}
        <Button type="submit" full loading={loading}>
          Entrar
        </Button>
        <p className="text-center text-sm text-zinc-600">
          Ainda não tem conta?{' '}
          <Link to={`/cadastro${qs}`} className="font-medium text-violet-700 hover:text-violet-800">
            Criar conta
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
