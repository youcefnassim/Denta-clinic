import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { DenteliaLogo } from '@/components/common/DenteliaLogo'
import { LanguageSelector } from '@/components/common/LanguageSelector'
import { clinicConfig } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-[#173B56] text-slate-200 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/12">
          <div className="md:col-span-5 flex flex-col gap-4">
            <Link to="/" className="w-fit">
              <DenteliaLogo variant="light" />
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-[#A6E6E2]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.footer.ecosystemNote}</span>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.quickLinks}
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              <li><Link to="/about" className="text-slate-300 hover:text-white transition">{t.nav.about}</Link></li>
              <li><Link to="/treatments" className="text-slate-300 hover:text-white transition">{t.nav.treatments}</Link></li>
              <li><Link to="/doctors" className="text-slate-300 hover:text-white transition">{t.nav.doctors}</Link></li>
              <li><Link to="/gallery" className="text-slate-300 hover:text-white transition">{t.nav.gallery}</Link></li>
              <li><Link to="/booking" className="text-[#A6E6E2] font-semibold hover:text-white transition">{t.nav.book}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              {t.footer.contactTitle}
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{clinicConfig.contact.address || t.common.toConfirm}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#28A9A1] shrink-0" aria-hidden="true" />
                <span dir="ltr">{clinicConfig.contact.phone || t.common.toConfirm}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#28A9A1] shrink-0" aria-hidden="true" />
                <span dir="ltr">{clinicConfig.contact.email || t.common.toConfirm}</span>
              </li>
            </ul>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <LanguageSelector tone="dark" />
              <Link
                to="/admin"
                className="text-xs font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
              >
                {t.nav.admin}
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300/80">
          <p>
            © {CURRENT_YEAR} {clinicConfig.brandName}. {t.footer.rights}
          </p>
          <p>{clinicConfig.timezone}</p>
        </div>
      </div>
    </footer>
  )
}

