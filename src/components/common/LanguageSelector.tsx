import { Globe } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import type { Language } from '@/types'

const LANGS: { code: Language; short: string; label: string }[] = [
  { code: 'fr', short: 'FR', label: 'Français' },
  { code: 'ar', short: 'AR', label: 'العربية' },
  { code: 'en', short: 'EN', label: 'English' },
]

export function LanguageSelector({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { language, setLanguage, t } = useLanguage()
  const isDark = tone === 'dark'

  return (
    <div
      role="group"
      aria-label={t.nav.selectLanguage}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-xl p-0.5 border text-xs font-semibold',
        isDark
          ? 'border-white/20 bg-white/10 text-white'
          : 'border-slate-200 bg-[#F7FAFC] text-[#263746]'
      )}
    >
      <Globe className="h-3.5 w-3.5 ms-1.5 me-0.5 opacity-65 shrink-0" aria-hidden="true" />
      {LANGS.map((l) => {
        const active = language === l.code
        return (
          <button
            key={l.code}
            type="button"
            title={l.label}
            aria-pressed={active}
            onClick={() => setLanguage(l.code)}
            className={cn(
              'rounded-lg px-2 py-1 transition cursor-pointer',
              active
                ? isDark
                  ? 'bg-white text-[#173B56]'
                  : 'bg-[#173B56] text-white'
                : isDark
                  ? 'text-slate-200 hover:bg-white/10'
                  : 'text-[#64748B] hover:text-[#173B56] hover:bg-white'
            )}
          >
            {l.short}
          </button>
        )
      })}
    </div>
  )
}

