export function ProgressRing({
  percent,
  strokeClass,
  size = 56,
  label,
}: {
  percent: number
  strokeClass: string
  size?: number
  label?: string
}) {
  const stroke = 6
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-zinc-100"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (clamped / 100) * c}
          className={`${strokeClass} transition-[stroke-dashoffset] duration-500`}
        />
      </svg>
      <span className="num absolute inset-0 flex items-center justify-center text-xs font-semibold text-zinc-800">
        {label ?? `${Math.floor(clamped)}%`}
      </span>
    </div>
  )
}
