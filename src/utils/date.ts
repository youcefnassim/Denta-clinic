import type { Language } from '@/types'

const LOCALE_MAP: Record<Language, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  ar: 'ar-DZ',
}

export function getLocale(lang: Language): string {
  return LOCALE_MAP[lang]
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0)
}

export function formatDisplayDate(isoOrDate: string | Date, lang: Language): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  return new Intl.DateTimeFormat(getLocale(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatShortDate(isoOrDate: string | Date, lang: Language): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  return new Intl.DateTimeFormat(getLocale(lang), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatTime(isoOrDate: string | Date, lang: Language, timezone?: string): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  return new Intl.DateTimeFormat(getLocale(lang), {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    ...(timezone ? { timeZone: timezone } : {}),
  }).format(date)
}

export function formatMonthYear(date: Date, lang: Language): string {
  return new Intl.DateTimeFormat(getLocale(lang), {
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function getWeekdayLabels(lang: Language, format: 'short' | 'long' = 'short'): string[] {
  const baseSunday = new Date(2026, 0, 4) // Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(baseSunday)
    d.setDate(baseSunday.getDate() + i)
    return new Intl.DateTimeFormat(getLocale(lang), { weekday: format }).format(d)
  })
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

