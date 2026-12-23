import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarClock, Check, Search, X } from 'lucide-react'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/fields'
import { useLanguage } from '@/hooks/useLanguage'
import {
  getAvailableSlots,
  listAppointments,
  listDoctors,
  listServices,
  rescheduleAppointment,
  updateAppointmentStatus,
} from '@/services/api/clinicDataService'
import type { ComputedSlot } from '@/services/booking/availabilityEngine'
import type { AppointmentRecord, AppointmentStatus, DoctorItem, ServiceItem } from '@/types'
import { formatDateKey, formatShortDate, formatTime } from '@/utils/date'

export function AdminAppointmentsPage() {
  const { t, language } = useLanguage()
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [services, setServices] = useState<ServiceItem[]>([])

  const [search, setSearch] = useState('')
  const [doctorFilter, setDoctorFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')

  const [reschedTarget, setReschedTarget] = useState<AppointmentRecord | null>(null)
  const [newDate, setNewDate] = useState('')
  const [slotOptions, setSlotOptions] = useState<ComputedSlot[]>([])
  const [chosenSlot, setChosenSlot] = useState('')
  const [reschedErr, setReschedErr] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const [apts, docs, srvs] = await Promise.all([
      listAppointments(),
      listDoctors(true),
      listServices(true),
    ])
    setAppointments(apts)
    setDoctors(docs)
    setServices(srvs)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (!reschedTarget || !newDate) return
    void getAvailableSlots(reschedTarget.doctorId, reschedTarget.serviceId, newDate).then((s) => {
      setSlotOptions(s)
      setChosenSlot(s[0]?.startsAt ?? '')
    })
  }, [reschedTarget, newDate])

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (doctorFilter !== 'all' && a.doctorId !== doctorFilter) return false
      if (statusFilter !== 'all' && a.status !== statusFilter) return false
      if (dateFilter && formatDateKey(new Date(a.startsAt)) !== dateFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          a.patientName.toLowerCase().includes(q) ||
          a.referenceCode.toLowerCase().includes(q) ||
          a.patientPhone.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [appointments, doctorFilter, statusFilter, dateFilter, search])

  const setStatus = async (id: string, status: AppointmentStatus) => {
    await updateAppointmentStatus(id, status)
    await refresh()
  }

  const handleReschedule = async () => {
    if (!reschedTarget || !chosenSlot) return
    setReschedErr(null)
    try {
      await rescheduleAppointment(reschedTarget.id, chosenSlot)
      setReschedTarget(null)
      await refresh()
    } catch {
      setReschedErr(t.booking.slotTakenError)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.appointments.title}</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[var(--shadow-card)]">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute top-3.5 start-3" aria-hidden="true" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.common.search}
            className="ps-9"
          />
        </div>
        <select
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#263746]"
        >
          <option value="all">{t.admin.appointments.filterDoctor}</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.fullName}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#263746]"
        >
          <option value="all">{t.admin.appointments.filterStatus}</option>
          {(['pending', 'confirmed', 'completed', 'cancelled', 'no_show'] as AppointmentStatus[]).map(
            (st) => (
              <option key={st} value={st}>{t.status[st]}</option>
            )
          )}
        </select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#64748B]">{t.admin.appointments.empty}</p>
        ) : (
          <table className="w-full text-sm border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F7FAFC] text-xs font-bold text-[#64748B]">
                <th className="py-3 px-4 text-start">Ref</th>
                <th className="py-3 px-4 text-start">Patient</th>
                <th className="py-3 px-4 text-start">{t.booking.summaryService}</th>
                <th className="py-3 px-4 text-start">{t.booking.summaryDoctor}</th>
                <th className="py-3 px-4 text-start">{t.booking.summaryDate}</th>
                <th className="py-3 px-4 text-start">{t.booking.statusLabel}</th>
                <th className="py-3 px-4 text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((apt) => {
                const doc = doctors.find((d) => d.id === apt.doctorId)
                const srv = services.find((s) => s.id === apt.serviceId)
                return (
                  <tr key={apt.id} className="border-b last:border-b-0 border-slate-100 hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#173B56]" dir="ltr">
                      {apt.referenceCode}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#173B56]">{apt.patientName}</div>
                      <div className="text-xs text-[#64748B]" dir="ltr">{apt.patientPhone}</div>
                    </td>
                    <td className="py-3 px-4 text-[#263746]">{srv?.name[language] ?? '—'}</td>
                    <td className="py-3 px-4 text-[#64748B]">{doc?.fullName ?? '—'}</td>
                    <td className="py-3 px-4 tabular-nums">
                      <div className="font-semibold text-[#173B56]">
                        {formatShortDate(apt.startsAt, language)}
                      </div>
                      <div className="text-xs text-[#28A9A1] font-bold" dir="ltr">
                        {formatTime(apt.startsAt, language)}
                      </div>
                    </td>
                    <td className="py-3 px-4"><StatusBadge status={apt.status} /></td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {apt.status === 'pending' && (
                          <Button size="sm" variant="accent" onClick={() => void setStatus(apt.id, 'confirmed')}>
                            <Check className="h-3.5 w-3.5" />
                            {t.admin.appointments.confirm}
                          </Button>
                        )}
                        {(apt.status === 'pending' || apt.status === 'confirmed') && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setReschedTarget(apt)
                                setNewDate(formatDateKey(new Date(apt.startsAt)))
                                setReschedErr(null)
                              }}
                            >
                              <CalendarClock className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => void setStatus(apt.id, 'completed')}>
                              {t.admin.appointments.complete}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => void setStatus(apt.id, 'cancelled')}>
                              <X className="h-3.5 w-3.5 text-rose-600" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Reschedule Modal */}
      <Dialog open={Boolean(reschedTarget)} onOpenChange={(o) => !o && setReschedTarget(null)}>
        <DialogContent closeLabel={t.common.close} className="max-w-md">
          <DialogTitle className="text-[#173B56]">{t.admin.appointments.rescheduleTitle}</DialogTitle>
          <DialogDescription className="text-[#64748B] mt-1">
            {reschedTarget?.patientName} — {reschedTarget?.referenceCode}
          </DialogDescription>
          <div className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="r-date">{t.admin.appointments.newDate}</Label>
              <Input
                id="r-date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="r-slot">{t.admin.appointments.newSlot}</Label>
              <select
                id="r-slot"
                value={chosenSlot}
                onChange={(e) => setChosenSlot(e.target.value)}
                className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {slotOptions.map((s) => (
                  <option key={s.startsAt} value={s.startsAt}>{s.label}</option>
                ))}
              </select>
            </div>
            {reschedErr && <p className="text-xs text-rose-600">{reschedErr}</p>}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setReschedTarget(null)}>{t.common.cancel}</Button>
              <Button variant="accent" disabled={!chosenSlot} onClick={() => void handleReschedule()}>
                {t.common.save}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

