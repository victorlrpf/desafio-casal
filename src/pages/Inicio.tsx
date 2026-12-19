import { useChallenge } from '@/hooks/useChallenge'
import { ErrorBox, Skeleton } from '@/components/ui'
import Comecar from './Comecar'
import Desafio from './Desafio'

export default function Inicio() {
  const { challenge, me, partner, isLoading, error, refetch } = useChallenge()

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-36" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-80" />
      </div>
    )
  }
  if (error) return <ErrorBox error={error} onRetry={() => refetch()} />
  if (!challenge || !me) return <Comecar />
  return <Desafio challenge={challenge} me={me} partner={partner} />
}
