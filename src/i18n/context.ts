import { createContext } from 'react'
import type fr from '@/i18n/fr.json'
import type { Language } from '@/types'

export type TranslationDict = typeof fr

export interface LanguageContextValue {
  language: Language
  dir: 'ltr' | 'rtl'
  isRtl: boolean
  setLanguage: (lang: Language) => void
  t: TranslationDict
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

