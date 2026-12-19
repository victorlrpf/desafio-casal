import { useEffect } from 'react'
import { CheckCircle2 } from 'lucide-react'

export type ToastData = { id: number; text: string; actionLabel?: string; onAction?: () => void }

export function Toast({ toast, onClose }: { toast: ToastData | null; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(onClose, 4500)
    return () => window.clearTimeout(t)
  }, [toast, onClose])

  if (!toast) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-4 md:bottom-8">
      <div
        role="status"
        className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl bg-zinc-900 py-2.5 pr-2.5 pl-3.5 text-sm text-white shadow-float"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-300" />
        <span>{toast.text}</span>
        {toast.actionLabel && (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.()
              onClose()
            }}
            className="rounded-lg px-2.5 py-1 font-medium text-violet-200 hover:bg-white/10"
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}
