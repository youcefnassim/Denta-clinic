import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2, Clock, RefreshCw, XCircle } from 'lucide-react'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/hooks/useLanguage'
import {
  listAppointments,
  listDoctors,
  listServices,
} from '@/services/api/clinicDataService'
import { getDentaFlowSyncStatus } from '@/services/dentaflow/syncService'
import type { AppointmentRecord, DoctorItem, ServiceItem } from '@/types'
import { formatShortDate, formatTime, isSameDay } from '@/utils/date'

export function AdminDashboardPage() {
  const { t, language } = useLanguage()
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [services, setServices] = useState<ServiceItem[]>([])

  useEffect(() => {
    void Promise.all([listAppointments(), listDoctors(true), listServices(true)]).then(
      ([apts, docs, srvs]) => {
        setAppointments(apts)
        setDoctors(docs)
        setServices(srvs)
      }
    )
  }, [])

  const today = new Date()
  const todayCount = appointments.filter((a) => isSameDay(new Date(a.startsAt), today)).length
  const pendingCount = appointments.filter((a) => a.status === 'pending').length
  const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length
  const cancelledCount = appointments.filter((a) => a.status === 'cancelled').length
  const upcoming = appointments
    .filter((a) => (a.status === 'pending' || a.status === 'confirmed') && new Date(a.startsAt) >= new Date(Date.now() - 3600_000))
    .slice(0, 8)

  const sync = getDentaFlowSyncStatus()

  const kpis = [
    { label: t.admin.dashboard.today, value: todayCount, icon: CalendarDays, tone: 'bg-[#E9F6F5] text-[#28A9A1]' },
    { label: t.admin.dashboard.pending, value: pendingCount, icon: Clock, tone: 'bg-amber-50 text-amber-600' },
    { label: t.admin.dashboard.confirmed, value: confirmedCount, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
    { label: t.admin.dashboard.cancelled, value: cancelledCount, icon: XCircle, tone: 'bg-rose-50 text-rose-600' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.dashboard.title}</h1>
        <Link
          to="/admin/appointments"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#28A9A1] hover:text-[#173B56]"
        >
          {t.admin.nav.appointments}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#173B56] tabular-nums">
              {value}
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-bold text-[#173B56] mb-4">
            {t.admin.dashboard.upcoming}
          </h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[#64748B] py-8 text-center">{t.admin.dashboard.empty}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcoming.map((apt) => {
                const doc = doctors.find((d) => d.id === apt.doctorId)
                const srv = services.find((s) => s.id === apt.serviceId)
                return (
                  <div key={apt.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-[#173B56]">{apt.patientName}</div>
                      <div className="text-xs text-[#64748B]">
                        {srv?.name[language] ?? '—'} · {doc?.fullName ?? '—'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-end text-xs tabular-nums">
                        <div className="font-semibold text-[#173B56]">
                          {formatShortDate(apt.startsAt, language)}
                        </div>
                        <div className="text-[#28A9A1] font-bold" dir="ltr">
                          {formatTime(apt.startsAt, language)}
                        </div>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-[#173B56] text-white p-6 shadow-[var(--shadow-card)] flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#A6E6E2]">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider">DentaFlow</span>
          </div>
          <h2 className="text-lg font-bold">{t.admin.dashboard.syncCardTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {t.admin.dashboard.syncAwaiting}
          </p>
          <Badge variant="default" className="w-fit mt-1 bg-white/15 text-white border-white/20">
            {sync.mode === 'configured' ? 'API Configured' : 'Awaiting Desktop API'}
          </Badge>
          <p className="text-[11px] font-mono text-slate-300 mt-auto pt-3 border-t border-white/10">
            {sync.contractDocPath}
          </p>
        </div>
      </div>
    </div>
  )
}

