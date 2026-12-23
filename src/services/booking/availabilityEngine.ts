import type {
  AppointmentRecord,
  BlockedSlot,
  DoctorItem,
  ServiceItem,
} from '@/types'
import { parseDateKey } from '@/utils/date'

export interface ComputedSlot {
  startsAt: string
  endsAt: string
  label: string
}

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && aEnd > bStart
}

/**
 * Pure local availability calculation matching the PostgreSQL
 * `public.get_available_slots` RPC logic (used in Preview Mode & admin slot previews).
 * In live Supabase mode, the PostgreSQL RPC is the authoritative source of truth.
 */
export function computeAvailableSlots({
  doctor,
  service,
  dateKey,
  appointments,
  blockedSlots,
  slotStepMinutes = 15,
  now = new Date(),
}: {
  doctor: DoctorItem
  service: ServiceItem
  dateKey: string
  appointments: AppointmentRecord[]
  blockedSlots: BlockedSlot[]
  slotStepMinutes?: number
  now?: Date
}): ComputedSlot[] {
  if (!doctor.isActive || !service.isActive) return []
  if (!doctor.serviceIds.includes(service.id)) return []

  const dayDate = parseDateKey(dateKey)
  const dow = dayDate.getDay()
  const schedule = doctor.schedules.find((s) => s.dayOfWeek === dow)
  if (!schedule || !schedule.isWorking) return []

  const startMins = toMinutes(schedule.startTime)
  const endMins = toMinutes(schedule.endTime)
  const breakStartMins = schedule.breakStart ? toMinutes(schedule.breakStart) : null
  const breakEndMins = schedule.breakEnd ? toMinutes(schedule.breakEnd) : null
  const duration = service.durationMinutes

  const activeDoctorAppointments = appointments
    .filter(
      (a) =>
        a.doctorId === doctor.id && (a.status === 'pending' || a.status === 'confirmed')
    )
    .map((a) => ({ start: new Date(a.startsAt).getTime(), end: new Date(a.endsAt).getTime() }))

  const relevantBlocks = blockedSlots
    .filter((b) => b.doctorId === null || b.doctorId === doctor.id)
    .map((b) => ({ start: new Date(b.startsAt).getTime(), end: new Date(b.endsAt).getTime() }))

  const slots: ComputedSlot[] = []
  const nowMs = now.getTime()

  for (let cursor = startMins; cursor + duration <= endMins; cursor += slotStepMinutes) {
    const candidateEnd = cursor + duration

    if (
      breakStartMins !== null &&
      breakEndMins !== null &&
      rangesOverlap(cursor, candidateEnd, breakStartMins, breakEndMins)
    ) {
      continue
    }

    const startDate = new Date(dayDate)
    startDate.setHours(Math.floor(cursor / 60), cursor % 60, 0, 0)
    const endDate = new Date(dayDate)
    endDate.setHours(Math.floor(candidateEnd / 60), candidateEnd % 60, 0, 0)

    const sMs = startDate.getTime()
    const eMs = endDate.getTime()

    // Disallow past slots (require 15-minute buffer from current time)
    if (sMs <= nowMs + 15 * 60 * 1000) continue

    if (relevantBlocks.some((b) => rangesOverlap(sMs, eMs, b.start, b.end))) continue
    if (activeDoctorAppointments.some((a) => rangesOverlap(sMs, eMs, a.start, a.end))) continue

    const hh = String(startDate.getHours()).padStart(2, '0')
    const mm = String(startDate.getMinutes()).padStart(2, '0')

    slots.push({
      startsAt: startDate.toISOString(),
      endsAt: endDate.toISOString(),
      label: `${hh}:${mm}`,
    })
  }

  return slots
}

export function hasDoctorConflict(
  doctorId: string,
  startsAtIso: string,
  endsAtIso: string,
  appointments: AppointmentRecord[],
  blockedSlots: BlockedSlot[],
  excludeAppointmentId?: string
): boolean {
  const sMs = new Date(startsAtIso).getTime()
  const eMs = new Date(endsAtIso).getTime()

  const overlapsAppt = appointments.some(
    (a) =>
      a.id !== excludeAppointmentId &&
      a.doctorId === doctorId &&
      (a.status === 'pending' || a.status === 'confirmed') &&
      rangesOverlap(sMs, eMs, new Date(a.startsAt).getTime(), new Date(a.endsAt).getTime())
  )
  if (overlapsAppt) return true

  return blockedSlots.some(
    (b) =>
      (b.doctorId === null || b.doctorId === doctorId) &&
      rangesOverlap(sMs, eMs, new Date(b.startsAt).getTime(), new Date(b.endsAt).getTime())
  )
}

