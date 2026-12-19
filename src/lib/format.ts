import { format, isToday, isYesterday, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

/** Formata reais inteiros: 20100 -> "R$ 20.100" */
export function formatReais(value: number): string {
  return brl.format(value).replace(/\u00a0/g, ' ')
}

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR')
}

/** "Hoje", "Ontem" ou "12 de dezembro" */
export function formatDayLabel(iso: string, now = new Date()): string {
  const d = parseISO(iso)
  if (isToday(d) && sameYear(d, now)) return 'Hoje'
  if (isYesterday(d)) return 'Ontem'
  const pattern = sameYear(d, now) ? "d 'de' MMMM" : "d 'de' MMMM 'de' yyyy"
  return format(d, pattern, { locale: ptBR })
}

export function formatTime(iso: string): string {
  return format(parseISO(iso), 'HH:mm')
}

/** Chave do dia no horário local, para agrupar o histórico */
export function dayKey(iso: string): string {
  return format(parseISO(iso), 'yyyy-MM-dd')
}

function sameYear(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
}
