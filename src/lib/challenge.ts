/** Regras do desafio: o quadrinho N vale R$ N. */

export const MIN_SIZE = 10
export const MAX_SIZE = 500
export const DEFAULT_SIZE = 200
export const SIZE_PRESETS = [50, 100, 200, 365] as const

/** Soma de 1 até size: quanto cada pessoa guarda ao completar a grade */
export function totalFor(size: number): number {
  return (size * (size + 1)) / 2
}

export function isValidSize(size: number): boolean {
  return Number.isInteger(size) && size >= MIN_SIZE && size <= MAX_SIZE
}

export type Progress = {
  saved: number
  total: number
  remaining: number
  count: number
  left: number
  /** 0 a 100, com uma casa decimal */
  percent: number
  done: boolean
}

export function progressOf(numbers: Iterable<number>, size: number): Progress {
  let saved = 0
  let count = 0
  for (const n of numbers) {
    if (n >= 1 && n <= size) {
      saved += n
      count += 1
    }
  }
  const total = totalFor(size)
  const percent = total === 0 ? 0 : Math.floor((saved / total) * 1000) / 10
  return {
    saved,
    total,
    remaining: total - saved,
    count,
    left: size - count,
    percent,
    done: count === size,
  }
}

/** Junta o progresso das duas pessoas */
export function coupleProgress(a: Progress, b: Progress | null, size: number): Progress {
  const total = totalFor(size) * 2
  const saved = a.saved + (b?.saved ?? 0)
  const count = a.count + (b?.count ?? 0)
  return {
    saved,
    total,
    remaining: total - saved,
    count,
    left: size * 2 - count,
    percent: Math.floor((saved / total) * 1000) / 10,
    done: count === size * 2,
  }
}

/** Sorteia um quadrinho ainda livre. Devolve null quando a grade está completa. */
export function pickRandom(
  size: number,
  marked: ReadonlySet<number>,
  random: () => number = Math.random,
): number | null {
  const free: number[] = []
  for (let n = 1; n <= size; n++) if (!marked.has(n)) free.push(n)
  if (free.length === 0) return null
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))]
}

/** Lê o tamanho digitado; devolve null se não for um número inteiro */
export function parseSize(input: string): number | null {
  const digits = input.replace(/\D/g, '')
  if (!digits) return null
  return Number.parseInt(digits.slice(0, 4), 10)
}

/** Deixa o código de convite no formato salvo (6 letras e números, maiúsculas) */
export function normalizeCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6)
}
