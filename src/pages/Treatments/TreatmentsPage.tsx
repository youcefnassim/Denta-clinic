import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle2, Clock, Info } from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import { listServices } from '@/services/api/clinicDataService'
import type { ServiceItem } from '@/types'

const CATEGORY_KEYS = [
  'all',
  'general',
  'hygiene',
  'orthodontics',
  'implants',
  'cosmetic',
  'surgery',
  'pediatric',
  'periodontics',
] as const

export function TreatmentsPage() {
  const { t, language } = useLanguage()
  const [services, setServices] = useState<ServiceItem[]>([])
  const [category, setCategory] = useState<string>('all')

  useEffect(() => {
    void listServices().then(setServices)
  }, [])

  const filtered =
    category === 'all' ? services : services.filter((s) => s.category === category)

  return (
    <>
      <SEOHead
        title={t.meta.treatments.title}
        description={t.meta.treatments.description}
        path="/treatments"
      />

      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.treatments.eyebrow}
            title={t.treatments.title}
            subtitle={t.treatments.subtitle}
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {CATEGORY_KEYS.map((key) => {
              const active = category === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer',
                    active
                      ? 'bg-[#173B56] text-white'
                      : 'bg-[#F7FAFC] border border-slate-200 text-[#64748B] hover:border-[#28A9A1] hover:text-[#173B56]'
                  )}
                >
                  {t.treatments.categories[key]}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-start gap-2.5 rounded-xl border border-[#28A9A1]/25 bg-[#E9F6F5] px-4 py-3 text-xs sm:text-sm text-[#173B56]">
            <Info className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{t.treatments.scopeNote}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((srv) => (
              <article
                key={srv.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F7FAFC]">
                  <img
                    src={srv.imageUrl || '/images/consultation-room.jpg'}
                    alt={srv.name[language]}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col flex-1 p-6 gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-bold text-[#173B56]">{srv.name[language]}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F6F5] px-2.5 py-0.5 text-xs font-semibold text-[#1D7A74] shrink-0">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {srv.durationMinutes} {t.common.minutes}
                    </span>
                  </div>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {srv.description[language]}
                  </p>
                  {srv.benefits[language].length > 0 && (
                    <ul className="flex flex-col gap-1.5 pt-1 flex-1">
                      {srv.benefits[language].map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-[#263746]">
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-[#28A9A1] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Button asChild variant="default" className="mt-4 w-full">
                    <Link to={`/booking?service=${srv.id}`}>
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      {t.treatments.bookThis}
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

