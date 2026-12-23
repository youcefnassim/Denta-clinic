import { useContext } from 'react'
import { LanguageContext, type LanguageContextValue } from '@/i18n/context'

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}

