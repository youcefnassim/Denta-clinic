import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import ar from '@/i18n/ar.json'
import en from '@/i18n/en.json'
import fr from '@/i18n/fr.json'
import { LanguageContext, type LanguageContextValue, type TranslationDict } from '@/i18n/context'
import type { Language } from '@/types'

const STORAGE_KEY = 'dentelia_lang'
const dictionaries: Record<Language, TranslationDict> = { fr, en, ar }

function getInitialLang(): Language {
  if (typeof window === 'undefined') return 'fr'
  try {
    const val = window.localStorage.getItem(STORAGE_KEY)
    if (val === 'fr' || val === 'en' || val === 'ar') return val
  } catch {
    // ignore
  }
  return 'fr'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLang)
  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr'
  const isRtl = dir === 'rtl'

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
  }, [language, dir])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      dir,
      isRtl,
      setLanguage,
      t: dictionaries[language],
    }),
    [language, dir, isRtl, setLanguage]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

