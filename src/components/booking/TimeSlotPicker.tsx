import { Clock } from 'lucide-react'
import { useLanguage } from '@/hooks/useLanguage'
import { cn } from '@/lib/utils'
import type { ComputedSlot } from '@/services/booking/availabilityEngine'

interface TimeSlotPickerProps {
  slots: ComputedSlot[]
  loading: boolean
  selectedStartsAt: string | null
  onSelect: (slot: ComputedSlot) => void
}

export function TimeSlotPicker({
  slots,
  loading,
  selectedStartsAt,
  onSelect,
}: TimeSlotPickerProps) {
  const { t } = useLanguage()

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#64748B]">
        {t.booking.step4Loading}
      </div>
    )
  }

  if (slots.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-[#64748B]">
        {t.booking.step4Empty}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
      {slots.map((slot) => {
        const active = selectedStartsAt === slot.startsAt
        return (
          <button
            key={slot.startsAt}
            type="button"
            onClick={() => onSelect(slot)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-xl border py-3 px-2 text-sm font-semibold tabular-nums transition cursor-pointer',
              active
                ? 'border-[#28A9A1] bg-[#28A9A1] text-white shadow-sm'
                : 'border-slate-200 bg-white text-[#173B56] hover:border-[#28A9A1] hover:bg-[#E9F6F5]'
            )}
          >
            <Clock className="h-3.5 w-3.5 opacity-75 shrink-0" aria-hidden="true" />
            <span>{slot.label}</span>
          </button>
        )
      })}
    </div>
  )
}

