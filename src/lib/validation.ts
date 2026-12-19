export type SignUpErrors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>

export function validateSignUp(v: {
  name: string
  email: string
  password: string
  confirm: string
}): SignUpErrors {
  const errors: SignUpErrors = {}
  if (v.name.trim().length < 2) errors.name = 'Digite seu nome (pelo menos 2 letras).'
  if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) errors.email = 'Digite um e-mail válido.'
  if (v.password.length < 6) errors.password = 'A senha precisa ter pelo menos 6 caracteres.'
  if (v.password !== v.confirm) errors.confirm = 'As senhas não são iguais.'
  return errors
}
