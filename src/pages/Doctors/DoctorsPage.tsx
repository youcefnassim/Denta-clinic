import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Info, UserRound } from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/hooks/useLanguage'
import { listDoctors, listServices } from '@/services/api/clinicDataService'
import type { DoctorItem, ServiceItem } from '@/types'

export function DoctorsPage() {
  const { t, language } = useLanguage()
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [services, setServices] = useState<ServiceItem[]>([])

  useEffect(() => {
    void listDoctors().then(setDoctors)
    void listServices().then(setServices)
  }, [])

  return (
    <>
      <SEOHead
        title={t.meta.doctors.title}
        description={t.meta.doctors.description}
        path="/doctors"
      />

      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.doctors.eyebrow}
            title={t.doctors.title}
            subtitle={t.doctors.subtitle}
          />
        </div>
      </section>

      <section className="py-14 lg:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => {
              const docServices = services.filter((s) => doc.serviceIds.includes(s.id))
              return (
                <article
                  key={doc.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <div className="aspect-[4/3] bg-[#F7FAFC] flex flex-col items-center justify-center border-b border-slate-100 text-[#64748B] relative">
                    {doc.photoUrl ? (
                      <img
                        src={doc.photoUrl}
                        alt={doc.fullName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <>
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#173B56]/10 text-[#173B56] mb-2">
                          <UserRound className="h-10 w-10" aria-hidden="true" />
                        </div>
                        <span className="text-xs font-medium">{t.doctors.noPhotoLabel}</span>
                      </>
                    )}
                    {doc.isPlaceholder && (
                      <Badge variant="amber" className="absolute top-3 start-3">
                        {t.doctors.placeholderBadge}
                      </Badge>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-1 gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#173B56]">{doc.fullName}</h2>
                      <p className="text-xs font-semibold text-[#64748B] mt-0.5">
                        {doc.title[language]}
                      </p>
                      <p className="text-sm font-semibold text-[#28A9A1] mt-1">
                        {doc.specialty[language]}
                      </p>
                    </div>
                    <p className="text-sm text-[#64748B] leading-relaxed flex-1">
                      {doc.bio[language]}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {docServices.slice(0, 4).map((s) => (
                        <Badge key={s.id} variant="navy" className="text-[11px]">
                          {s.name[language]}
                        </Badge>
                      ))}
                    </div>
                    <Button asChild variant="accent" className="mt-3 w-full">
                      <Link to={`/booking?doctor=${doc.id}`}>
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        {t.doctors.bookWith}
                      </Link>
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-10 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs sm:text-sm text-[#64748B]">
            <Info className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
            <p>{t.doctors.availabilityNote}</p>
          </div>
        </div>
      </section>
    </>
  )
}

