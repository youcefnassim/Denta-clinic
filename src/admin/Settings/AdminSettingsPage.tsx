import { Bell, CheckCircle2, Clock, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { clinicConfig, getMissingClientInfo } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'
import { getDentaFlowSyncStatus } from '@/services/dentaflow/syncService'
import { getNotificationProviders } from '@/services/notifications/notificationService'

export function AdminSettingsPage() {
  const { t } = useLanguage()
  const missingInfo = getMissingClientInfo()
  const providers = getNotificationProviders()
  const sync = getDentaFlowSyncStatus()

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.settings.title}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Missing Clinic Info Checklist */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-bold text-[#173B56] mb-4">
            {t.admin.settings.clinicInfoTitle}
          </h2>
          <ul className="divide-y divide-slate-100">
            {missingInfo.map((item) => (
              <li key={item.key} className="py-2.5 flex items-center justify-between text-sm">
                <span className="capitalize font-medium text-[#263746]">{item.key}</span>
                <Badge variant={item.confirmed ? 'emerald' : 'amber'}>
                  {item.confirmed ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> {t.admin.settings.confirmed}
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" /> {t.admin.settings.missing}
                    </>
                  )}
                </Badge>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[#64748B] font-mono">
            Timezone: {clinicConfig.timezone}
          </p>
        </div>

        {/* Notification Providers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] flex flex-col gap-4">
          <h2 className="text-base font-bold text-[#173B56] flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#28A9A1]" />
            {t.admin.settings.notificationsTitle}
          </h2>
          <ul className="flex flex-col gap-3">
            {providers.map((p) => (
              <li
                key={p.channel}
                className="rounded-xl border border-slate-200 bg-[#F7FAFC] p-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-bold text-[#173B56] uppercase">{p.channel}</div>
                  <div className="text-xs text-[#64748B]">{p.providerNote}</div>
                </div>
                <Badge variant={p.configured ? 'emerald' : 'muted'}>
                  {p.configured ? t.admin.settings.configured : t.admin.settings.notConfigured}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* DentaFlow Sync Architecture */}
      <div className="rounded-2xl border border-slate-200 bg-[#173B56] text-white p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-center gap-2 text-[#A6E6E2] mb-2">
          <RefreshCw className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider">DentaFlow Ecosystem</span>
        </div>
        <h2 className="text-lg font-bold">{t.admin.settings.dentaflowTitle}</h2>
        <p className="mt-2 text-sm text-slate-200 max-w-3xl leading-relaxed">
          {t.admin.settings.dentaflowDesc}
        </p>
        <div className="mt-4 rounded-xl bg-white/10 border border-white/15 px-4 py-3 font-mono text-xs text-[#A6E6E2]">
          {sync.architecture}
        </div>
        <p className="mt-3 text-xs text-slate-300">
          Contract reference: <code className="text-white">{sync.contractDocPath}</code>
        </p>
      </div>
    </div>
  )
}

