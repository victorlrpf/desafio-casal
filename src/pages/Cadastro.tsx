import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '@/components/AuthLayout'
import { Button, ErrorBox, Field, Input } from '@/components/ui'
import { safeNext } from '@/components/RequireAuth'
import { signUp } from '@/lib/api'
import { validateSignUp, type SignUpErrors } from '@/lib/validation'

export default function Cadastro() {
  const navigate = useNavigate()
  const location = useLocation()
  const next = safeNext(location.search)
  const qs = next !== '/' ? `?next=${encodeURIComponent(next)}` : ''
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<SignUpErrors>({})
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const found = validateSignUp(form)
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      const { needsConfirmation } = await signUp(form.name.trim(), form.email.trim(), form.password)
      if (needsConfirmation) setSentTo(form.email.trim())
      else navigate(next, { replace: true })
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Confirme seu e-mail">
        <p className="text-sm text-zinc-700">
          Enviamos um link de confirmação para <strong>{sentTo}</strong>. Abra o e-mail e toque no
          link para ativar a conta.
        </p>
        <Link
          to={`/entrar${qs}`}
          className="mt-4 block text-center text-sm font-medium text-violet-700"
        >
          Voltar para o login
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Criar conta" subtitle="Cada um do casal cria a sua.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Nome" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" value={form.name} onChange={set('name')} />
        </Field>
        <Field label="E-mail" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={form.email}
            onChange={set('email')}
          />
        </Field>
        <Field label="Senha" htmlFor="password" error={errors.password}>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={set('password')}
          />
        </Field>
        <Field label="Confirmar senha" htmlFor="confirm" error={errors.confirm}>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={set('confirm')}
          />
        </Field>
        {error ? <ErrorBox error={error} /> : null}
        <Button type="submit" full loading={loading}>
          Criar conta
        </Button>
        <p className="text-center text-sm text-zinc-600">
          Já tem conta?{' '}
          <Link to={`/entrar${qs}`} className="font-medium text-violet-700 hover:text-violet-800">
            Entrar
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
