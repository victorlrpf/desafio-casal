/** Cores de cada pessoa do casal: a pessoa 1 é violeta, a 2 é rosa */
export type Tone = {
  fill: string
  text: string
  soft: string
  ring: string
  bar: string
  stroke: string
}

const tones: Record<1 | 2, Tone> = {
  1: {
    fill: 'bg-violet-600 text-white border-violet-600',
    text: 'text-violet-700',
    soft: 'bg-violet-50 text-violet-700',
    ring: 'ring-violet-500',
    bar: 'bg-violet-600',
    stroke: 'stroke-violet-600',
  },
  2: {
    fill: 'bg-rose-500 text-white border-rose-500',
    text: 'text-rose-600',
    soft: 'bg-rose-50 text-rose-600',
    ring: 'ring-rose-500',
    bar: 'bg-rose-500',
    stroke: 'stroke-rose-500',
  },
}

export function toneOf(position: number): Tone {
  return tones[position === 2 ? 2 : 1]
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name
}
