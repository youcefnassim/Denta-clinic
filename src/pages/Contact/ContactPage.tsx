import { useEffect, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react'
import { PreviewNotice } from '@/components/common/PreviewNotice'
import { SectionHeader } from '@/components/common/SectionHeader'
import { SEOHead } from '@/components/common/SEOHead'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea } from '@/components/ui/fields'
import { clinicConfig, getWhatsAppLink } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'
import { submitContactMessage } from '@/services/api/clinicDataService'
import type { ContactMessageInput } from '@/types'
import { createContactSchema } from '@/utils/validation'

export function ContactPage() {
  const { t } = useLanguage()
  const mountedAtRef = useRef<number>(0)
  const [sentMode, setSentMode] = useState<'supabase' | 'preview' | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    mountedAtRef.current = Date.now()
  }, [])

  const schema = useMemo(() => createContactSchema(t.contact.validation), [t.contact.validation])
  const whatsappUrl = getWhatsAppLink(t.contact.whatsappMessage)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', phone: '', email: '', subject: '', message: '', website: '' },
  })

  const onSubmit = async (values: ContactMessageInput) => {
    setFormError(null)
    try {
      const res = await submitContactMessage(values, {
        mountedAt: mountedAtRef.current,
        submittedAt: Date.now(),
      })
      setSentMode(res.mode)
      reset()
      mountedAtRef.current = Date.now()
    } catch (err) {
      if (err instanceof Error && err.message === 'SPAM_BLOCKED') {
        setFormError(t.contact.spamError)
      } else {
        setFormError(t.contact.genericError)
      }
    }
  }

  return (
    <>
      <SEOHead
        title={t.meta.contact.title}
        description={t.meta.contact.description}
        path="/contact"
      />

      <section className="bg-white border-b border-slate-200/80 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            as="h1"
            eyebrow={t.contact.eyebrow}
            title={t.contact.title}
            subtitle={t.contact.subtitle}
          />
        </div>
      </section>

      <section className="py-14 lg:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <PreviewNotice />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="rounded-2xl bg-[#173B56] text-white p-6 sm:p-7 flex flex-col gap-4 shadow-[var(--shadow-card)]">
                <h2 className="text-xl font-bold">{t.contact.infoTitle}</h2>
                <div className="flex flex-col gap-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-300">{t.contact.address}</div>
                      <div className="font-semibold">
                        {clinicConfig.contact.address || t.common.toConfirm}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-300">{t.contact.phone}</div>
                      <div className="font-semibold" dir="ltr">
                        {clinicConfig.contact.phone || t.common.toConfirm}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-300">{t.contact.email}</div>
                      <div className="font-semibold" dir="ltr">
                        {clinicConfig.contact.email || t.common.toConfirm}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="text-xs text-slate-300">{t.contact.hours}</div>
                      <div className="font-semibold">
                        {clinicConfig.contact.hoursNote || t.common.toConfirm}
                      </div>
                    </div>
                  </div>
                </div>

                {whatsappUrl && (
                  <Button asChild variant="accent" className="mt-2">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      {t.contact.whatsappCta}
                    </a>
                  </Button>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[var(--shadow-card)]">
                <div className="px-5 py-3 border-b border-slate-100 text-sm font-bold text-[#173B56]">
                  {t.contact.mapsTitle}
                </div>
                {clinicConfig.contact.mapsEmbedUrl ? (
                  <iframe
                    src={clinicConfig.contact.mapsEmbedUrl}
                    title={t.contact.mapsTitle}
                    loading="lazy"
                    className="w-full h-60 border-0"
                  />
                ) : (
                  <div className="p-6 text-center text-xs sm:text-sm text-[#64748B] h-48 flex items-center justify-center bg-[#F7FAFC]">
                    {t.contact.mapsPending}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-[var(--shadow-card)]">
              {sentMode ? (
                <div className="py-10 text-center flex flex-col items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold text-[#173B56]">{t.contact.successTitle}</h2>
                  <p className="text-sm text-[#64748B] max-w-md leading-relaxed">
                    {sentMode === 'supabase' ? t.contact.successSupabase : t.contact.successPreview}
                  </p>
                  <Button variant="outline" onClick={() => setSentMode(null)}>
                    {t.common.back}
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
                  <h2 className="text-xl font-bold text-[#173B56]">{t.contact.formTitle}</h2>

                  {formError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="sr-only" aria-hidden="true">
                    <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="c-name">{t.contact.fields.fullName} *</Label>
                    <Input id="c-name" aria-invalid={Boolean(errors.fullName)} {...register('fullName')} />
                    {errors.fullName && (
                      <p className="text-xs text-rose-600">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="c-phone">{t.contact.fields.phone}</Label>
                      <Input id="c-phone" dir="ltr" {...register('phone')} />
                      {errors.phone && (
                        <p className="text-xs text-rose-600">{errors.phone.message}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="c-email">{t.contact.fields.email}</Label>
                      <Input id="c-email" type="email" dir="ltr" {...register('email')} />
                      {errors.email && (
                        <p className="text-xs text-rose-600">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="c-subject">{t.contact.fields.subject}</Label>
                    <Input id="c-subject" {...register('subject')} />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="c-message">{t.contact.fields.message} *</Label>
                    <Textarea id="c-message" aria-invalid={Boolean(errors.message)} {...register('message')} />
                    {errors.message && (
                      <p className="text-xs text-rose-600">{errors.message.message}</p>
                    )}
                  </div>

                  <Button type="submit" size="lg" variant="accent" disabled={isSubmitting}>
                    {isSubmitting ? t.contact.submitting : t.contact.submit}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

