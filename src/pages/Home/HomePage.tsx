import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { clinicConfig } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'
import { listDoctors, listServices } from '@/services/api/clinicDataService'
import type { DoctorItem, ServiceItem } from '@/types'

const TRUST_ICONS = [Stethoscope, UserRound, Sparkles, HeartHandshake]

export function HomePage() {
  const { t, language } = useLanguage()
  const [services, setServices] = useState<ServiceItem[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])

  useEffect(() => {
    void listServices().then((s) => setServices(s.slice(0, 6)))
    void listDoctors().then((d) => setDoctors(d.slice(0, 3)))
  }, [])

  return (
    <>
      <SEOHead
        title={t.meta.home.title}
        description={t.meta.home.description}
        path="/"
        includeClinicSchema
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 flex flex-col items-start gap-5"
            >
              <Badge variant="default" className="py-1.5 px-3.5">
                {t.home.heroEyebrow}
              </Badge>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-[#173B56]">
                {t.home.heroTitle}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-[#64748B] max-w-xl">
                {t.home.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-2">
                <Button asChild size="lg" variant="accent">
                  <Link to="/booking">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    {t.home.primaryCta}
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/about">
                    {t.home.secondaryCta}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-[var(--shadow-elevated)] border border-slate-200/80 aspect-[16/11] bg-[#E9F6F5]">
                <img
                  src="/images/hero-clinic.jpg"
                  alt="Dentelia Dental Center modern reception interior"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#173B56]/70 via-[#173B56]/15 to-transparent p-5 flex items-end justify-between">
                  <span className="rounded-full bg-white/92 backdrop-blur-xs px-3 py-1 text-[11px] font-medium text-[#173B56]">
                    {t.common.illustrativeImageNote}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trust Section (verifiable clinic foundations only) */}
      <section className="bg-[#F7FAFC] border-y border-slate-200/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-[#64748B] mb-8">
            {t.home.trustEyebrow}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.home.trustItems.map((item, idx) => {
              const Icon = TRUST_ICONS[idx] ?? ShieldCheck
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[var(--shadow-card)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9F6F5] text-[#28A9A1] mb-4">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-bold text-[#173B56] mb-1.5">{item.title}</h2>
                  <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t.home.servicesEyebrow}
            title={t.home.servicesTitle}
            subtitle={t.home.servicesSubtitle}
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv, idx) => (
              <motion.article
                key={srv.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[var(--shadow-card)] transition hover:border-[#28A9A1]/45 hover:-translate-y-0.5"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F7FAFC]">
                  <img
                    src={srv.imageUrl || '/images/consultation-room.jpg'}
                    alt={srv.name[language]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col flex-1 p-6">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-[#173B56]">{srv.name[language]}</h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#28A9A1] shrink-0">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {srv.durationMinutes} {t.common.minutes}
                    </span>
                  </div>
                  <p className="text-sm text-[#64748B] leading-relaxed flex-1">
                    {srv.description[language]}
                  </p>
                  <Link
                    to={`/booking?service=${srv.id}`}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B56] hover:text-[#28A9A1] transition"
                  >
                    {t.treatments.bookThis}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button asChild variant="outline" size="lg">
              <Link to="/treatments">
                {t.common.viewAllTreatments}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="bg-[#F7FAFC] py-20 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden shadow-[var(--shadow-card)] aspect-[4/5]">
                <img
                  src="/images/reception-lounge.jpg"
                  alt="Dentelia waiting lounge"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-[var(--shadow-card)] aspect-[4/5] mt-8">
                <img
                  src="/images/consultation-room.jpg"
                  alt="Dentelia consultation suite"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5">
              <SectionHeader
                eyebrow={t.home.aboutEyebrow}
                title={t.home.aboutTitle}
                subtitle={t.home.aboutDesc}
                align="start"
              />
              <ul className="flex flex-col gap-3 pt-1">
                {t.home.aboutBullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm sm:text-base text-[#263746]">
                    <CheckCircle2 className="h-5 w-5 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Button asChild variant="default" size="lg">
                  <Link to="/about">
                    {t.common.discoverClinic}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Preview */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t.home.teamEyebrow}
            title={t.home.teamTitle}
            subtitle={t.home.teamSubtitle}
          />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-[#F7FAFC] p-6 shadow-[var(--shadow-card)]"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173B56] text-white mb-4 overflow-hidden">
                  {doc.photoUrl ? (
                    <img src={doc.photoUrl} alt={doc.fullName} className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className="h-8 w-8 text-[#A6E6E2]" aria-hidden="true" />
                  )}
                </div>
                {doc.isPlaceholder && (
                  <Badge variant="amber" className="w-fit mb-2">
                    {t.doctors.placeholderBadge}
                  </Badge>
                )}
                <h3 className="text-lg font-bold text-[#173B56]">{doc.fullName}</h3>
                <p className="text-xs font-semibold text-[#28A9A1] mt-0.5">
                  {doc.specialty[language]}
                </p>
                <p className="text-sm text-[#64748B] leading-relaxed mt-3 flex-1">
                  {doc.bio[language]}
                </p>
                <Link
                  to={`/booking?doctor=${doc.id}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B56] hover:text-[#28A9A1] transition"
                >
                  {t.doctors.bookWith}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Button asChild variant="outline">
              <Link to="/doctors">{t.common.viewTeam}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials Notice (strictly gated until written authorization) */}
      <section className="bg-[#F7FAFC] py-12 border-t border-slate-200/70">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-lg font-bold text-[#173B56]">{t.home.testimonialsTitle}</h2>
          <p className="mt-2 text-sm text-[#64748B]">
            {clinicConfig.features.enableTestimonials
              ? ''
              : t.home.testimonialsPending}
          </p>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#173B56] px-6 py-14 sm:px-12 sm:py-16 text-center text-white shadow-[var(--shadow-elevated)]">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t.home.ctaTitle}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl mx-auto">
              {t.home.ctaSubtitle}
            </p>
            <div className="mt-8">
              <Button asChild size="lg" variant="accent">
                <Link to="/booking">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  {t.home.ctaButton}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

