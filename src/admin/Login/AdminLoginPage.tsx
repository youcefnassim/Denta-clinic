import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, Lock } from 'lucide-react'
import { DenteliaLogo } from '@/components/common/DenteliaLogo'
import { SEOHead } from '@/components/common/SEOHead'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/fields'
import { useAuth } from '@/hooks/useAuth'
import { useLanguage } from '@/hooks/useLanguage'

export function AdminLoginPage() {
  const { t } = useLanguage()
  const { session, isPreviewAuth, signIn, enterPreviewSession } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (session) return <Navigate to="/admin" replace />

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    const res = await signIn(email, password)
    setSubmitting(false)
    if (res.ok) navigate('/admin')
    else setError(t.admin.login.error)
  }

  return (
    <>
      <SEOHead title={t.meta.admin.title} description={t.meta.admin.description} path="/admin/login" noIndex />
      <div className="min-h-screen bg-[#173B56] flex flex-col items-center justify-center px-4 py-12">
        <Link to="/" className="mb-8">
          <DenteliaLogo variant="light" subtitle={t.admin.brandSubtitle} />
        </Link>

        <div className="w-full max-w-md rounded-2xl bg-white p-7 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-2.5 mb-2">
            <Lock className="h-5 w-5 text-[#28A9A1]" aria-hidden="true" />
            <h1 className="text-xl font-extrabold text-[#173B56]">{t.admin.login.title}</h1>
          </div>
          <p className="text-sm text-[#64748B] mb-6">{t.admin.login.subtitle}</p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!isPreviewAuth ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="adm-email">{t.admin.login.email}</Label>
                <Input
                  id="adm-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="adm-pass">{t.admin.login.password}</Label>
                <Input
                  id="adm-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" size="lg" variant="accent" disabled={submitting} className="mt-2">
                {t.admin.login.signIn}
              </Button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                {t.admin.login.previewNote}
              </p>
              <Button
                type="button"
                size="lg"
                variant="accent"
                onClick={() => {
                  enterPreviewSession()
                  navigate('/admin')
                }}
              >
                {t.admin.login.previewBtn}
              </Button>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs font-semibold text-[#64748B] hover:text-[#173B56]">
              ← {t.admin.nav.backToSite}
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

