import { SearchX } from 'lucide-react'
import { EmptyState, LinkButton } from '@/components/ui'

export default function NaoEncontrada() {
  return (
    <EmptyState
      icon={SearchX}
      title="Página não encontrada"
      text="O endereço pode estar errado ou a página saiu do ar."
      action={
        <LinkButton to="/" full>
          Voltar ao desafio
        </LinkButton>
      }
    />
  )
}
