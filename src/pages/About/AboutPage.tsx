import { Link } from 'react-router-dom'
import { Calendar, HeartHandshake, ShieldCheck, Sparkles, Eye } from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/hooks/useLanguage'

const VALUE_ICONS = [HeartHandshake, ShieldCheck, Sparkles, Eye]

export function AboutPage() {
  const { t } = useLanguage()

  return (
    <>
      <SEOHead title={t.meta.about.title} description={t.meta.about.description} path="/about" />

      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.about.eyebrow}
            title={t.about.title}
            subtitle={t.about.subtitle}
          />
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[var(--shadow-card)]">
                <h2 className="text-xl font-bold text-[#173B56] mb-2">{t.about.historyTitle}</h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#64748B]">
                  {t.about.historyDesc}
                </p>
              </div>
              <div className="rounded-2xl bg-[#173B56] text-white p-7 shadow-[var(--shadow-card)]">
                <h2 className="text-xl font-bold mb-2">{t.about.missionTitle}</h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                  {t.about.missionDesc}
                </p>
              </div>
            </div>
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <img
                src="/images/hero-clinic.jpg"
                alt="Dentelia reception"
                className="col-span-2 rounded-2xl object-cover aspect-[16/9] shadow-[var(--shadow-card)]"
              />
              <img
                src="/images/dental-equipment.jpg"
                alt="Dentelia diagnostic area"
                className="rounded-2xl object-cover aspect-[4/3] shadow-[var(--shadow-card)]"
              />
              <img
                src="/images/dental-hygiene-care.jpg"
                alt="Dentelia hygiene preparation"
                className="rounded-2xl object-cover aspect-[4/3] shadow-[var(--shadow-card)]"
              />
            </div>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#173B56] text-center mb-10">
              {t.about.valuesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.about.values.map((val, idx) => {
                const Icon = VALUE_ICONS[idx] ?? Sparkles
                return (
                  <div
                    key={val.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9F6F5] text-[#28A9A1] mb-4">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[#173B56] mb-1.5">{val.title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{val.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[var(--shadow-card)]">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-[#173B56]">{t.about.facilitiesTitle}</h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B] leading-relaxed">
                {t.about.facilitiesDesc}
              </p>
            </div>
            <Button asChild size="lg" variant="accent" className="shrink-0">
              <Link to="/booking">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                {t.common.bookAppointment}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}

