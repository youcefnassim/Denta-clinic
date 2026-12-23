import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Ban, Trash2 } from 'lucide-react'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/fields'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import {
  createBlockedSlot,
  deleteBlockedSlot,
  listAppointments,
  listBlockedSlots,
  listDoctors,
} from '@/services/api/clinicDataService'
import type { AppointmentRecord, BlockedSlot, DoctorItem } from '@/types'
import { formatDateKey, formatMonthYear, formatShortDate, formatTime, getWeekdayLabels } from '@/utils/date'

type CalendarViewMode = 'day' | 'week' | 'month'

export function AdminCalendarPage() {
  const { t, language } = useLanguage()
  const [view, setView] = useState<CalendarViewMode>('week')
  const [cursor, setCursor] = useState(() => new Date())
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [blocked, setBlocked] = useState<BlockedSlot[]>([])

  const [blockDoctorId, setBlockDoctorId] = useState<string>('clinic')
  const [blockStart, setBlockStart] = useState('')
  const [blockEnd, setBlockEnd] = useState('')
  const [blockReason, setBlockReason] = useState('')

  const refresh = useCallback(async () => {
    const [a, d, b] = await Promise.all([listAppointments(), listDoctors(true), listBlockedSlots()])
    setAppointments(a)
    setDoctors(d)
    setBlocked(b)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const weekdays = useMemo(() => getWeekdayLabels(language, 'short'), [language])

  const weekDays = useMemo(() => {
    const start = new Date(cursor)
    start.setDate(cursor.getDate() - cursor.getDay())
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }, [cursor])

  const monthCells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
    const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
    const cells: (Date | null)[] = Array(first.getDay()).fill(null)
    for (let i = 1; i <= count; i += 1) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), i))
    return cells
  }, [cursor])

  const handleAddBlock = async (e: FormEvent) => {
    e.preventDefault()
    if (!blockStart || !blockEnd) return
    await createBlockedSlot({
      doctorId: blockDoctorId === 'clinic' ? null : blockDoctorId,
      startsAt: new Date(blockStart).toISOString(),
      endsAt: new Date(blockEnd).toISOString(),
      reason: blockReason.trim() || 'Blocked',
    })
    setBlockStart('')
    setBlockEnd('')
    setBlockReason('')
    await refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.calendar.title}</h1>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(['day', 'week', 'month'] as CalendarViewMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setView(m)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer',
                view === m ? 'bg-[#173B56] text-white' : 'text-[#64748B] hover:text-[#173B56]'
              )}
            >
              {t.admin.calendar.views[m]}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Board */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]">
        <div className="flex items-center justify-between mb-4">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const next = new Date(cursor)
              if (view === 'month') next.setMonth(next.getMonth() - 1)
              else if (view === 'week') next.setDate(next.getDate() - 7)
              else next.setDate(next.getDate() - 1)
              setCursor(next)
            }}
          >
            ←
          </Button>
          <div className="font-bold text-[#173B56] capitalize">
            {view === 'day' ? formatShortDate(cursor, language) : formatMonthYear(cursor, language)}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const next = new Date(cursor)
              if (view === 'month') next.setMonth(next.getMonth() + 1)
              else if (view === 'week') next.setDate(next.getDate() + 7)
              else next.setDate(next.getDate() + 1)
              setCursor(next)
            }}
          >
            →
          </Button>
        </div>

        {view === 'day' && (
          <div className="flex flex-col gap-2">
            {appointments
              .filter((a) => formatDateKey(new Date(a.startsAt)) === formatDateKey(cursor))
              .map((apt) => (
                <div
                  key={apt.id}
                  className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sm text-[#173B56]">
                      <span dir="ltr" className="text-[#28A9A1] me-2 tabular-nums">
                        {formatTime(apt.startsAt, language)}
                      </span>
                      {apt.patientName}
                    </div>
                    <div className="text-xs text-[#64748B]">
                      {doctors.find((d) => d.id === apt.doctorId)?.fullName}
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))}
            {appointments.filter((a) => formatDateKey(new Date(a.startsAt)) === formatDateKey(cursor)).length === 0 && (
              <p className="text-center text-sm text-[#64748B] py-8">{t.admin.dashboard.empty}</p>
            )}
          </div>
        )}

        {view === 'week' && (
          <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const key = formatDateKey(day)
              const dayApts = appointments.filter((a) => formatDateKey(new Date(a.startsAt)) === key)
              return (
                <div key={key} className="rounded-xl border border-slate-100 bg-[#F7FAFC] p-2.5 min-h-[140px]">
                  <div className="text-xs font-bold text-[#173B56] mb-2">
                    {weekdays[day.getDay()]} {day.getDate()}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {dayApts.map((a) => (
                      <div key={a.id} className="rounded-lg bg-white border border-slate-200 p-1.5 text-[11px]">
                        <div className="font-bold text-[#28A9A1] tabular-nums" dir="ltr">
                          {formatTime(a.startsAt, language)}
                        </div>
                        <div className="font-semibold text-[#173B56] truncate">{a.patientName}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {view === 'month' && (
          <div className="grid grid-cols-7 gap-1.5">
            {weekdays.map((wd) => (
              <div key={wd} className="text-center text-[11px] font-bold text-[#64748B] py-1">
                {wd}
              </div>
            ))}
            {monthCells.map((day, idx) => {
              if (!day) return <div key={`e-${idx}`} />
              const key = formatDateKey(day)
              const count = appointments.filter((a) => formatDateKey(new Date(a.startsAt)) === key).length
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setCursor(day)
                    setView('day')
                  }}
                  className="rounded-xl border border-slate-100 bg-[#F7FAFC] p-2 h-16 flex flex-col items-start justify-between hover:border-[#28A9A1] cursor-pointer"
                >
                  <span className="text-xs font-bold text-[#173B56]">{day.getDate()}</span>
                  {count > 0 && (
                    <span className="rounded-full bg-[#28A9A1] px-2 py-0.5 text-[10px] font-bold text-white">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Block Slot / Holiday Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleAddBlock}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] flex flex-col gap-3.5"
        >
          <h2 className="text-base font-bold text-[#173B56] flex items-center gap-2">
            <Ban className="h-4 w-4 text-rose-600" />
            {t.admin.calendar.blockTitle}
          </h2>
          <select
            value={blockDoctorId}
            onChange={(e) => setBlockDoctorId(e.target.value)}
            className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="clinic">{t.admin.calendar.blockScopeClinic}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.fullName}</option>
            ))}
          </select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label>{t.admin.calendar.blockStart}</Label>
              <Input
                type="datetime-local"
                required
                value={blockStart}
                onChange={(e) => setBlockStart(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>{t.admin.calendar.blockEnd}</Label>
              <Input
                type="datetime-local"
                required
                value={blockEnd}
                onChange={(e) => setBlockEnd(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <Input
            placeholder={t.admin.calendar.blockReason}
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
          />
          <Button type="submit" variant="danger" className="w-fit">
            {t.admin.calendar.addBlock}
          </Button>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-base font-bold text-[#173B56] mb-3">{t.admin.calendar.blockedList}</h2>
          {blocked.length === 0 ? (
            <p className="text-sm text-[#64748B] py-4">{t.admin.calendar.noBlocks}</p>
          ) : (
            <div className="flex flex-col gap-2">
              {blocked.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#173B56]">{b.reason}</div>
                    <div className="text-[#64748B]" dir="ltr">
                      {formatShortDate(b.startsAt, language)} {formatTime(b.startsAt, language)} →{' '}
                      {formatShortDate(b.endsAt, language)} {formatTime(b.endsAt, language)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteBlockedSlot(b.id).then(refresh)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    aria-label={t.common.cancel}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

