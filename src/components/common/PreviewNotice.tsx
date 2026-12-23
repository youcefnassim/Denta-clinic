import { Info } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { isPreviewMode } from '@/services/api/clinicDataService'

export function PreviewNotice({ className = '' }: { className?: string }) {
  const { t } = useLanguage()
  if (!isPreviewMode) return null
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 ${className}`}
    >
      <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
      <p className="leading-relaxed">{t.common.previewBanner}</p>
    </div>
  )
}

