import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { BookingCalendar } from '@/components/booking/BookingCalendar'
import { TimeSlotPicker } from '@/components/booking/TimeSlotPicker'
import { PreviewNotice } from '@/components/common/PreviewNotice'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea } from '@/components/ui/fields'
import { clinicConfig } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import {
  createPublicBooking,
  getAvailableSlots,
  listDoctors,
  listServices,
} from '@/services/api/clinicDataService'
import type { ComputedSlot } from '@/services/booking/availabilityEngine'
import type {
  AppointmentRecord,
  DoctorItem,
  NotificationLog,
  ServiceItem,
} from '@/types'
import { formatDisplayDate, formatTime } from '@/utils/date'
import { createBookingPatientSchema } from '@/utils/validation'

interface PatientFormValues {
  firstName: string
  lastName: string
  phone: string
  email?: string
  note?: string
  website?: string
}

export function BookingPage() {
  const { t, language } = useLanguage()
  const [searchParams] = useSearchParams()
  const mountedAtRef = useRef<number>(0)

  const [services, setServices] = useState<ServiceItem[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [step, setStep] = useState<number>(1)

  const [serviceId, setServiceId] = useState<string | null>(searchParams.get('service'))
  const [doctorId, setDoctorId] = useState<string | null>(searchParams.get('doctor'))
  const [dateKey, setDateKey] = useState<string | null>(null)
  const [slots, setSlots] = useState<ComputedSlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState<ComputedSlot | null>(null)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{
    appointment: AppointmentRecord
    notification: NotificationLog
  } | null>(null)

  useEffect(() => {
    mountedAtRef.current = Date.now()
    void Promise.all([listServices(), listDoctors()]).then(([s, d]) => {
      setServices(s)
      setDoctors(d)
    })
  }, [])

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) ?? null,
    [services, serviceId]
  )
  const availableDoctors = useMemo(() => {
    if (!serviceId) return doctors
    return doctors.filter((d) => d.serviceIds.includes(serviceId))
  }, [doctors, serviceId])
  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === doctorId) ?? null,
    [doctors, doctorId]
  )

  useEffect(() => {
    if (step !== 4 || !doctorId || !serviceId || !dateKey) return
    let active = true
    setSlotsLoading(true)
    setSelectedSlot(null)
    void getAvailableSlots(doctorId, serviceId, dateKey)
      .then((res) => {
        if (active) setSlots(res)
      })
      .finally(() => {
        if (active) setSlotsLoading(false)
      })
    return () => {
      active = false
    }
  }, [step, doctorId, serviceId, dateKey])

  const schema = useMemo(
    () => createBookingPatientSchema(t.booking.validation),
    [t.booking.validation]
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', phone: '', email: '', note: '', website: '' },
  })

  const onConfirm = async (values: PatientFormValues) => {
    if (!serviceId || !doctorId || !selectedSlot) return
    setErrorMsg(null)
    try {
      const result = await createPublicBooking(
        {
          serviceId,
          doctorId,
          startsAt: selectedSlot.startsAt,
          firstName: values.firstName,
          lastName: values.lastName,
          phone: values.phone,
          email: values.email,
          note: values.note,
          website: values.website,
        },
        { mountedAt: mountedAtRef.current, submittedAt: Date.now() }
      )
      setConfirmed({ appointment: result.appointment, notification: result.notification })
      setStep(6)
    } catch (err) {
      if (err instanceof Error && err.message === 'SPAM_BLOCKED') {
        setErrorMsg(t.booking.spamError)
      } else {
        setErrorMsg(t.booking.slotTakenError)
      }
    }
  }

  const handleRestart = () => {
    setConfirmed(null)
    setServiceId(null)
    setDoctorId(null)
    setDateKey(null)
    setSelectedSlot(null)
    setSlots([])
    setErrorMsg(null)
    setStep(1)
    reset()
    mountedAtRef.current = Date.now()
  }

  return (
    <>
      <SEOHead
        title={t.meta.booking.title}
        description={t.meta.booking.description}
        path="/booking"
      />

      <section className="bg-white border-b border-slate-200/80 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.booking.eyebrow}
            title={t.booking.title}
            subtitle={t.booking.subtitle}
          />

          {/* 6-step progress indicator */}
          <ol className="mt-8 grid grid-cols-3 sm:grid-cols-6 gap-2">
            {t.booking.steps.map((label, idx) => {
              const num = idx + 1
              const done = step > num
              const current = step === num
              return (
                <li
                  key={label}
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold border transition',
                    current
                      ? 'border-[#28A9A1] bg-[#E9F6F5] text-[#173B56]'
                      : done
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-[#F7FAFC] text-[#64748B]'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                      current
                        ? 'bg-[#28A9A1] text-white'
                        : done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                    )}
                  >
                    {done ? <Check className="h-3 w-3" /> : num}
                  </span>
                  <span className="truncate">{label}</span>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <PreviewNotice />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Step Content */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              {/* Step 1: Service */}
              {step === 1 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
                  <h2 className="text-xl font-bold text-[#173B56] mb-5">{t.booking.step1Title}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {services.map((srv) => {
                      const active = serviceId === srv.id
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            setServiceId(srv.id)
                            setDoctorId((prev) =>
                              prev && doctors.find((d) => d.id === prev)?.serviceIds.includes(srv.id)
                                ? prev
                                : null
                            )
                            setDateKey(null)
                            setSelectedSlot(null)
                            setStep(2)
                          }}
                          className={cn(
                            'rounded-2xl border p-4 text-start transition cursor-pointer flex flex-col gap-1.5',
                            active
                              ? 'border-[#28A9A1] bg-[#E9F6F5] ring-1 ring-[#28A9A1]'
                              : 'border-slate-200 bg-white hover:border-[#28A9A1]/60 hover:bg-[#F7FAFC]'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-bold text-[#173B56] text-sm sm:text-base">
                              {srv.name[language]}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#28A9A1] shrink-0">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {srv.durationMinutes} {t.common.minutes}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] line-clamp-2">
                            {srv.description[language]}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Doctor */}
              {step === 2 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
                  <h2 className="text-xl font-bold text-[#173B56] mb-5">{t.booking.step2Title}</h2>
                  {availableDoctors.length === 0 ? (
                    <p className="text-sm text-[#64748B] py-6">{t.booking.step2Empty}</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {availableDoctors.map((doc) => {
                        const active = doctorId === doc.id
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => {
                              setDoctorId(doc.id)
                              setDateKey(null)
                              setSelectedSlot(null)
                              setStep(3)
                            }}
                            className={cn(
                              'rounded-2xl border p-4 text-start transition cursor-pointer flex items-start gap-3',
                              active
                                ? 'border-[#28A9A1] bg-[#E9F6F5]'
                                : 'border-slate-200 hover:border-[#28A9A1]/60 hover:bg-[#F7FAFC]'
                            )}
                          >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#173B56] text-[#A6E6E2]">
                              <UserRound className="h-6 w-6" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-[#173B56] text-sm sm:text-base">
                                {doc.fullName}
                              </div>
                              <div className="text-xs font-medium text-[#28A9A1]">
                                {doc.specialty[language]}
                              </div>
                              {doc.isPlaceholder && (
                                <Badge variant="amber" className="mt-1.5 text-[10px]">
                                  {t.doctors.placeholderBadge}
                                </Badge>
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                  <div className="mt-6">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      {t.common.back}
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 3: Date */}
              {step === 3 && selectedDoctor && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] flex flex-col gap-5">
                  <h2 className="text-xl font-bold text-[#173B56]">{t.booking.step3Title}</h2>
                  <BookingCalendar
                    doctor={selectedDoctor}
                    selectedDateKey={dateKey}
                    onSelectDate={(k) => {
                      setDateKey(k)
                      setStep(4)
                    }}
                  />
                  <div>
                    <Button variant="outline" onClick={() => setStep(2)}>
                      <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      {t.common.back}
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 4: Time */}
              {step === 4 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] flex flex-col gap-5">
                  <div>
                    <h2 className="text-xl font-bold text-[#173B56]">{t.booking.step4Title}</h2>
                    {dateKey && (
                      <p className="text-sm text-[#64748B] mt-1 capitalize">
                        {formatDisplayDate(`${dateKey}T12:00:00`, language)}
                      </p>
                    )}
                  </div>
                  <TimeSlotPicker
                    slots={slots}
                    loading={slotsLoading}
                    selectedStartsAt={selectedSlot?.startsAt ?? null}
                    onSelect={(slot) => {
                      setSelectedSlot(slot)
                      setStep(5)
                    }}
                  />
                  <div>
                    <Button variant="outline" onClick={() => setStep(3)}>
                      <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      {t.common.back}
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 5: Minimal Patient Info */}
              {step === 5 && (
                <form
                  onSubmit={handleSubmit(onConfirm)}
                  noValidate
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-[var(--shadow-card)] flex flex-col gap-5"
                >
                  <div>
                    <h2 className="text-xl font-bold text-[#173B56]">{t.booking.step5Title}</h2>
                    <p className="mt-1.5 inline-flex items-start gap-2 text-xs text-[#64748B]">
                      <ShieldCheck className="h-4 w-4 text-[#28A9A1] shrink-0" aria-hidden="true" />
                      <span>{t.booking.step5Privacy}</span>
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="sr-only" aria-hidden="true">
                    <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="b-first">{t.booking.fields.firstName} *</Label>
                      <Input
                        id="b-first"
                        aria-invalid={Boolean(errors.firstName)}
                        {...register('firstName')}
                      />
                      {errors.firstName && (
                        <p className="text-xs text-rose-600">{errors.firstName.message}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="b-last">{t.booking.fields.lastName} *</Label>
                      <Input
                        id="b-last"
                        aria-invalid={Boolean(errors.lastName)}
                        {...register('lastName')}
                      />
                      {errors.lastName && (
                        <p className="text-xs text-rose-600">{errors.lastName.message}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="b-phone">{t.booking.fields.phone} *</Label>
                      <Input
                        id="b-phone"
                        type="tel"
                        dir="ltr"
                        aria-invalid={Boolean(errors.phone)}
                        {...register('phone')}
                      />
                      {errors.phone && (
                        <p className="text-xs text-rose-600">{errors.phone.message}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="b-email">{t.booking.fields.email}</Label>
                      <Input id="b-email" type="email" dir="ltr" {...register('email')} />
                      {errors.email && (
                        <p className="text-xs text-rose-600">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="b-note">{t.booking.fields.note}</Label>
                    <Textarea
                      id="b-note"
                      placeholder={t.booking.fields.notePlaceholder}
                      {...register('note')}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setStep(4)}>
                      <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                      {t.common.back}
                    </Button>
                    <Button type="submit" size="lg" variant="accent" disabled={isSubmitting}>
                      {isSubmitting ? t.booking.submitting : t.booking.confirmBooking}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Button>
                  </div>
                </form>
              )}

              {/* Step 6: Confirmation */}
              {step === 6 && confirmed && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-[var(--shadow-card)] flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </div>
                  <h2 className="text-2xl font-extrabold text-[#173B56]">
                    {t.booking.confirmationTitle}
                  </h2>
                  <p className="text-sm text-[#64748B] max-w-md">
                    {t.booking.confirmationSubtitle}
                  </p>
                  <div className="rounded-xl bg-[#F7FAFC] border border-slate-200 px-5 py-3 flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      {t.booking.referenceLabel}
                    </span>
                    <span className="font-mono text-xl font-extrabold text-[#173B56]" dir="ltr">
                      {confirmed.appointment.referenceCode}
                    </span>
                    <div className="mt-1">
                      <StatusBadge status={confirmed.appointment.status} />
                    </div>
                  </div>

                  {confirmed.notification.status === 'not_configured' && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-start text-xs text-amber-900 max-w-lg">
                      <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
                      <p>{t.booking.notifWarning}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Button variant="accent" onClick={handleRestart}>
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      {t.booking.bookAnother}
                    </Button>
                    <Button asChild variant="outline">
                      <Link to="/">{t.booking.backHome}</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Booking Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] flex flex-col gap-4">
              <h3 className="text-base font-bold text-[#173B56] pb-3 border-b border-slate-100">
                {t.booking.summaryTitle}
              </h3>

              <dl className="flex flex-col gap-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">{t.booking.summaryService}</dt>
                  <dd className="font-semibold text-[#173B56] text-end">
                    {selectedService ? selectedService.name[language] : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">{t.booking.summaryDuration}</dt>
                  <dd className="font-semibold text-[#173B56]">
                    {selectedService
                      ? `${selectedService.durationMinutes} ${t.common.minutes}`
                      : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">{t.booking.summaryDoctor}</dt>
                  <dd className="font-semibold text-[#173B56] text-end">
                    {selectedDoctor ? selectedDoctor.fullName : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">{t.booking.summaryDate}</dt>
                  <dd className="font-semibold text-[#173B56] text-end capitalize">
                    {dateKey ? formatDisplayDate(`${dateKey}T12:00:00`, language) : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B]">{t.booking.summaryTime}</dt>
                  <dd className="font-semibold text-[#28A9A1] tabular-nums" dir="ltr">
                    {selectedSlot ? formatTime(selectedSlot.startsAt, language) : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                  <dt className="text-[#64748B]">{t.booking.summaryTimezone}</dt>
                  <dd className="font-mono text-[#64748B]">{clinicConfig.timezone}</dd>
                </div>
              </dl>

              <p className="text-xs text-[#64748B] leading-relaxed rounded-xl bg-[#F7FAFC] p-3">
                {t.booking.policyNote}
              </p>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}

