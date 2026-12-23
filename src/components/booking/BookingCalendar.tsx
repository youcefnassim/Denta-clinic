import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { clinicConfig } from '@/config/clinicConfig'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import type { DoctorItem } from '@/types'
import {
  formatDateKey,
  formatMonthYear,
  getWeekdayLabels,
  isSameDay,
} from '@/utils/date'

interface BookingCalendarProps {
  doctor: DoctorItem
  selectedDateKey: string | null
  onSelectDate: (dateKey: string) => void
}

export function BookingCalendar({
  doctor,
  selectedDateKey,
  onSelectDate,
}: BookingCalendarProps) {
  const { language, t } = useLanguage()
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])
  const maxDate = useMemo(() => {
    const d = new Date(today)
    d.setDate(d.getDate() + clinicConfig.bookingHorizonDays)
    return d
  }, [today])

  const [monthCursor, setMonthCursor] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  )

  const weekdays = useMemo(() => getWeekdayLabels(language, 'short'), [language])

  const cells = useMemo(() => {
    const year = monthCursor.getFullYear()
    const month = monthCursor.getMonth()
    const firstDay = new Date(year, month, 1)
    const startOffset = firstDay.getDay() // Sunday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const list: (Date | null)[] = []
    for (let i = 0; i < startOffset; i += 1) list.push(null)
    for (let d = 1; d <= daysInMonth; d += 1) list.push(new Date(year, month, d))
    return list
  }, [monthCursor])

  const isDayDisabled = (date: Date) => {
    if (date < today || date > maxDate) return true
    const sched = doctor.schedules.find((s) => s.dayOfWeek === date.getDay())
    return !sched || !sched.isWorking
  }

  const canPrev =
    monthCursor.getFullYear() > today.getFullYear() ||
    monthCursor.getMonth() > today.getMonth()
  const canNext =
    monthCursor.getFullYear() < maxDate.getFullYear() ||
    monthCursor.getMonth() < maxDate.getMonth()

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-[#173B56] capitalize">
          {formatMonthYear(monthCursor, language)}
        </h3>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() =>
              setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-[#173B56] hover:bg-[#F7FAFC] disabled:opacity-35 cursor-pointer"
            aria-label={t.common.back}
          >
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() =>
              setMonthCursor((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
            }
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-[#173B56] hover:bg-[#F7FAFC] disabled:opacity-35 cursor-pointer"
            aria-label={t.common.next}
          >
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdays.map((wd) => (
          <div
            key={wd}
            className="text-center text-[11px] font-semibold uppercase text-[#64748B] py-1"
          >
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((date, idx) => {
          if (!date) return <div key={`empty-${idx}`} />
          const key = formatDateKey(date)
          const disabled = isDayDisabled(date)
          const selected = selectedDateKey === key
          const isToday = isSameDay(date, today)
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onSelectDate(key)}
              className={cn(
                'h-10 sm:h-11 rounded-xl text-sm font-semibold transition tabular-nums',
                disabled
                  ? 'text-slate-300 bg-slate-50 cursor-not-allowed'
                  : selected
                    ? 'bg-[#173B56] text-white shadow-sm cursor-pointer'
                    : isToday
                      ? 'border border-[#28A9A1] text-[#173B56] bg-[#E9F6F5] hover:bg-[#28A9A1] hover:text-white cursor-pointer'
                      : 'text-[#263746] hover:bg-[#E9F6F5] hover:text-[#173B56] cursor-pointer'
              )}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-xs text-[#64748B] flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-sm bg-slate-100 border border-slate-200 inline-block" />
        {t.booking.step3Closed}
      </p>
    </div>
  )
}

