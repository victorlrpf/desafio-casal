import { useState } from 'react'
import { Check, Copy, Share2, UserPlus } from 'lucide-react'
import { Button } from './ui'

function inviteLink(code: string) {
  return `${window.location.origin}/convite/${code}`
}

export function InviteCard({ code, compact }: { code: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false)
  const link = inviteLink(code)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copie o link do convite:', link)
    }
  }

  const share = async () => {
    try {
      await navigator.share({
        title: 'Desafio do casal',
        text: `Entra comigo no nosso desafio dos quadrinhos! Código: ${code}`,
        url: link,
      })
    } catch {
      // a pessoa fechou a janela de compartilhar
    }
  }

  return (
    <div
      className={`rounded-2xl border border-dashed border-violet-300 bg-violet-50/60 ${compact ? 'p-4' : 'p-5'}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-card">
          <UserPlus className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold tracking-tight">Convide seu par</p>
          <p className="mt-0.5 text-sm text-zinc-600">
            Mande o link ou o código. Quem entrar fica com a outra grade.
          </p>
          <p className="num mt-3 font-mono text-2xl font-semibold tracking-[0.3em] text-zinc-900">
            {code}
          </p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={copy}>
          {copied ? 'Link copiado' : 'Copiar link'}
        </Button>
        {canShare && (
          <Button variant="secondary" size="sm" icon={Share2} onClick={share}>
            Compartilhar
          </Button>
        )}
      </div>
    </div>
  )
}
