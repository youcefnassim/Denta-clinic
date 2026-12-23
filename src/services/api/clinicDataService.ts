import { clinicConfig } from '@/config/clinicConfig'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  SEED_APPOINTMENTS,
  SEED_BLOCKED_SLOTS,
  SEED_DOCTORS,
  SEED_NOTIFICATIONS,
  SEED_PATIENTS,
  SEED_SERVICES,
} from '@/services/api/previewSeed'
import {
  computeAvailableSlots,
  hasDoctorConflict,
  type ComputedSlot,
} from '@/services/booking/availabilityEngine'
import { createNotificationIntent } from '@/services/notifications/notificationService'
import type {
  AppointmentRecord,
  AppointmentStatus,
  BlockedSlot,
  BookingInput,
  ContactMessageInput,
  DoctorItem,
  NotificationLog,
  PatientRecord,
  ServiceItem,
} from '@/types'

const STORAGE_KEY = 'dentelia_preview_store_v1'

interface PreviewStore {
  services: ServiceItem[]
  doctors: DoctorItem[]
  patients: PatientRecord[]
  appointments: AppointmentRecord[]
  blockedSlots: BlockedSlot[]
  notifications: NotificationLog[]
  messages: (ContactMessageInput & { id: string; createdAt: string })[]
}

function loadStore(): PreviewStore {
  if (typeof window === 'undefined') {
    return {
      services: SEED_SERVICES,
      doctors: SEED_DOCTORS,
      patients: SEED_PATIENTS,
      appointments: SEED_APPOINTMENTS,
      blockedSlots: SEED_BLOCKED_SLOTS,
      notifications: SEED_NOTIFICATIONS,
      messages: [],
    }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PreviewStore>
      return {
        services: parsed.services ?? SEED_SERVICES,
        doctors: parsed.doctors ?? SEED_DOCTORS,
        patients: parsed.patients ?? SEED_PATIENTS,
        appointments: parsed.appointments ?? SEED_APPOINTMENTS,
        blockedSlots: parsed.blockedSlots ?? SEED_BLOCKED_SLOTS,
        notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
        messages: parsed.messages ?? [],
      }
    }
  } catch {
    // Fallback to clean seed if storage corrupted
  }
  return {
    services: SEED_SERVICES,
    doctors: SEED_DOCTORS,
    patients: SEED_PATIENTS,
    appointments: SEED_APPOINTMENTS,
    blockedSlots: SEED_BLOCKED_SLOTS,
    notifications: SEED_NOTIFICATIONS,
    messages: [],
  }
}

function saveStore(store: PreviewStore) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {
    // Ignore quota errors
  }
}

function generateBookingRef(): string {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `DTL-${yy}${mm}${dd}-${rand}`
}

export const isPreviewMode = !isSupabaseConfigured

export async function listServices(includeInactive = false): Promise<ServiceItem[]> {
  if (supabase) {
    let q = supabase.from('services').select('*').order('sort_order', { ascending: true })
    if (!includeInactive) q = q.eq('is_active', true)
    const { data, error } = await q
    if (error) throw error
    return (data ?? []).map((row) => ({
      id: row.id as string,
      slug: row.slug as string,
      category: row.category as string,
      name: {
        fr: row.name_fr as string,
        en: row.name_en as string,
        ar: row.name_ar as string,
      },
      description: {
        fr: row.description_fr as string,
        en: row.description_en as string,
        ar: row.description_ar as string,
      },
      benefits: {
        fr: (row.benefits_fr as string[]) ?? [],
        en: (row.benefits_en as string[]) ?? [],
        ar: (row.benefits_ar as string[]) ?? [],
      },
      durationMinutes: row.duration_minutes as number,
      imageUrl: (row.image_url as string | null) ?? null,
      isActive: row.is_active as boolean,
      sortOrder: row.sort_order as number,
    }))
  }

  const store = loadStore()
  const items = includeInactive ? store.services : store.services.filter((s) => s.isActive)
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder)
}

export async function listDoctors(includeInactive = false): Promise<DoctorItem[]> {
  if (supabase) {
    let q = supabase
      .from('doctors')
      .select('*, doctor_services(service_id), schedules(*)')
      .order('sort_order', { ascending: true })
    if (!includeInactive) q = q.eq('is_active', true)
    const { data, error } = await q
    if (error) throw error
    return (data ?? []).map((row) => ({
      id: row.id as string,
      fullName: row.full_name as string,
      title: {
        fr: row.title_fr as string,
        en: row.title_en as string,
        ar: row.title_ar as string,
      },
      specialty: {
        fr: row.specialty_fr as string,
        en: row.specialty_en as string,
        ar: row.specialty_ar as string,
      },
      bio: {
        fr: row.bio_fr as string,
        en: row.bio_en as string,
        ar: row.bio_ar as string,
      },
      photoUrl: (row.photo_url as string | null) ?? null,
      serviceIds: ((row.doctor_services as { service_id: string }[]) ?? []).map((ds) => ds.service_id),
      schedules: ((row.schedules as Record<string, unknown>[]) ?? []).map((s) => ({
        dayOfWeek: s.day_of_week as number,
        isWorking: s.is_working as boolean,
        startTime: String(s.start_time).slice(0, 5),
        endTime: String(s.end_time).slice(0, 5),
        breakStart: s.break_start ? String(s.break_start).slice(0, 5) : null,
        breakEnd: s.break_end ? String(s.break_end).slice(0, 5) : null,
      })),
      isActive: row.is_active as boolean,
      externalDentaFlowId: (row.external_dentaflow_id as string | null) ?? null,
    }))
  }

  const store = loadStore()
  return includeInactive ? store.doctors : store.doctors.filter((d) => d.isActive)
}

export async function getAvailableSlots(
  doctorId: string,
  serviceId: string,
  dateKey: string
): Promise<ComputedSlot[]> {
  if (supabase) {
    const { data, error } = await supabase.rpc('get_available_slots', {
      p_doctor_id: doctorId,
      p_service_id: serviceId,
      p_date: dateKey,
    })
    if (error) throw error
    return ((data as { slot_start: string; slot_end: string }[]) ?? []).map((slot) => {
      const d = new Date(slot.slot_start)
      const label = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: clinicConfig.timezone,
      }).format(d)
      return {
        startsAt: slot.slot_start,
        endsAt: slot.slot_end,
        label,
      }
    })
  }

  const store = loadStore()
  const doctor = store.doctors.find((d) => d.id === doctorId)
  const service = store.services.find((s) => s.id === serviceId)
  if (!doctor || !service) return []

  return computeAvailableSlots({
    doctor,
    service,
    dateKey,
    appointments: store.appointments,
    blockedSlots: store.blockedSlots,
    slotStepMinutes: clinicConfig.slotStepMinutes,
  })
}

export async function createPublicBooking(
  input: BookingInput,
  options: { mountedAt: number; submittedAt: number }
): Promise<{
  appointment: AppointmentRecord
  notification: NotificationLog
  mode: 'supabase' | 'preview'
}> {
  if (input.website && input.website.trim().length > 0) {
    throw new Error('SPAM_BLOCKED')
  }
  if (options.submittedAt - options.mountedAt < clinicConfig.minFormFillMs) {
    throw new Error('SPAM_BLOCKED')
  }

  const idempotencyKey =
    input.idempotencyKey || `web-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  if (supabase) {
    const { data, error } = await supabase.rpc('create_public_booking', {
      p_service_id: input.serviceId,
      p_doctor_id: input.doctorId,
      p_starts_at: input.startsAt,
      p_first_name: input.firstName.trim(),
      p_last_name: input.lastName.trim(),
      p_phone: input.phone.trim(),
      p_email: input.email?.trim() || null,
      p_note: input.note?.trim() || null,
      p_idempotency_key: idempotencyKey,
    })
    if (error) throw error
    const res = data as {
      appointment_id: string
      reference_code: string
      starts_at: string
      ends_at: string
      status: AppointmentStatus
    }
    const nowIso = new Date().toISOString()
    const appointment: AppointmentRecord = {
      id: res.appointment_id,
      referenceCode: res.reference_code,
      patientId: '',
      patientName: `${input.firstName.trim()} ${input.lastName.trim()}`,
      patientPhone: input.phone.trim(),
      patientEmail: input.email?.trim() || null,
      doctorId: input.doctorId,
      serviceId: input.serviceId,
      startsAt: res.starts_at,
      endsAt: res.ends_at,
      status: res.status,
      patientNote: input.note?.trim() || null,
      source: 'website',
      idempotencyKey,
      syncStatus: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    return {
      appointment,
      notification: createNotificationIntent(appointment, 'booking_requested'),
      mode: 'supabase',
    }
  }

  // Local Preview Mode — validates conflicts strictly before writing
  const store = loadStore()
  const existingByKey = store.appointments.find((a) => a.idempotencyKey === idempotencyKey)
  if (existingByKey) {
    return {
      appointment: existingByKey,
      notification: createNotificationIntent(existingByKey, 'booking_requested'),
      mode: 'preview',
    }
  }

  const service = store.services.find((s) => s.id === input.serviceId && s.isActive)
  const doctor = store.doctors.find((d) => d.id === input.doctorId && d.isActive)
  if (!service || !doctor) throw new Error('SLOT_UNAVAILABLE')

  const startsAt = new Date(input.startsAt)
  const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60_000)

  if (
    hasDoctorConflict(
      doctor.id,
      startsAt.toISOString(),
      endsAt.toISOString(),
      store.appointments,
      store.blockedSlots
    )
  ) {
    throw new Error('SLOT_UNAVAILABLE')
  }

  const cleanPhone = input.phone.trim()
  let patient = store.patients.find((p) => p.phone === cleanPhone)
  const nowIso = new Date().toISOString()

  if (!patient) {
    patient = {
      id: `pat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: cleanPhone,
      email: input.email?.trim() || null,
      createdAt: nowIso,
    }
    store.patients = [patient, ...store.patients]
  } else {
    patient.firstName = input.firstName.trim()
    patient.lastName = input.lastName.trim()
    if (input.email?.trim()) patient.email = input.email.trim()
  }

  const appointment: AppointmentRecord = {
    id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    referenceCode: generateBookingRef(),
    patientId: patient.id,
    patientName: `${patient.firstName} ${patient.lastName}`,
    patientPhone: patient.phone,
    patientEmail: patient.email,
    doctorId: doctor.id,
    serviceId: service.id,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    status: 'pending',
    patientNote: input.note?.trim() || null,
    source: 'website',
    idempotencyKey,
    syncStatus: 'pending',
    createdAt: nowIso,
    updatedAt: nowIso,
  }

  const notification = createNotificationIntent(appointment, 'booking_requested')
  store.appointments = [appointment, ...store.appointments]
  store.notifications = [notification, ...store.notifications]
  saveStore(store)

  return { appointment, notification, mode: 'preview' }
}

export async function submitContactMessage(
  input: ContactMessageInput,
  options: { mountedAt: number; submittedAt: number }
): Promise<{ ok: true; mode: 'supabase' | 'preview' }> {
  if (input.website && input.website.trim().length > 0) {
    throw new Error('SPAM_BLOCKED')
  }
  if (options.submittedAt - options.mountedAt < clinicConfig.minFormFillMs) {
    throw new Error('SPAM_BLOCKED')
  }

  if (supabase) {
    const { error } = await supabase.from('contact_messages').insert({
      full_name: input.fullName.trim(),
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      subject: input.subject?.trim() || null,
      message: input.message.trim(),
    })
    if (error) throw error
    return { ok: true, mode: 'supabase' }
  }

  const store = loadStore()
  store.messages = [
    {
      ...input,
      id: `msg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    },
    ...store.messages,
  ]
  saveStore(store)
  return { ok: true, mode: 'preview' }
}

// -----------------------------------------------------------------------------
// Admin Data Operations (Preview Mode persists locally; Supabase uses RLS)
// -----------------------------------------------------------------------------
export async function listAppointments(): Promise<AppointmentRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, patients(first_name, last_name, phone, email)')
      .order('starts_at', { ascending: true })
    if (error) throw error
    return (data ?? []).map((row) => {
      const pat = row.patients as {
        first_name: string
        last_name: string
        phone: string
        email: string | null
      } | null
      return {
        id: row.id as string,
        referenceCode: row.reference_code as string,
        patientId: row.patient_id as string,
        patientName: pat ? `${pat.first_name} ${pat.last_name}` : '—',
        patientPhone: pat?.phone ?? '',
        patientEmail: pat?.email ?? null,
        doctorId: row.doctor_id as string,
        serviceId: row.service_id as string,
        startsAt: row.starts_at as string,
        endsAt: row.ends_at as string,
        status: row.status as AppointmentStatus,
        patientNote: (row.patient_note as string | null) ?? null,
        source: row.source as AppointmentRecord['source'],
        idempotencyKey: (row.idempotency_key as string) ?? (row.id as string),
        externalDentaFlowId: (row.external_dentaflow_id as string | null) ?? null,
        syncStatus: row.sync_status as AppointmentRecord['syncStatus'],
        syncedAt: (row.synced_at as string | null) ?? null,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      }
    })
  }
  return [...loadStore().appointments].sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  )
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus
): Promise<AppointmentRecord> {
  if (supabase) {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status, sync_status: 'pending' })
      .eq('id', id)
      .select('*, patients(first_name, last_name, phone, email)')
      .single()
    if (error) throw error
    const pat = data.patients as {
      first_name: string
      last_name: string
      phone: string
      email: string | null
    } | null
    return {
      id: data.id as string,
      referenceCode: data.reference_code as string,
      patientId: data.patient_id as string,
      patientName: pat ? `${pat.first_name} ${pat.last_name}` : '—',
      patientPhone: pat?.phone ?? '',
      patientEmail: pat?.email ?? null,
      doctorId: data.doctor_id as string,
      serviceId: data.service_id as string,
      startsAt: data.starts_at as string,
      endsAt: data.ends_at as string,
      status: data.status as AppointmentStatus,
      patientNote: (data.patient_note as string | null) ?? null,
      source: data.source as AppointmentRecord['source'],
      idempotencyKey: (data.idempotency_key as string) ?? (data.id as string),
      externalDentaFlowId: (data.external_dentaflow_id as string | null) ?? null,
      syncStatus: data.sync_status as AppointmentRecord['syncStatus'],
      syncedAt: (data.synced_at as string | null) ?? null,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    }
  }

  const store = loadStore()
  const idx = store.appointments.findIndex((a) => a.id === id)
  if (idx === -1) throw new Error('APPOINTMENT_NOT_FOUND')
  const updated: AppointmentRecord = {
    ...store.appointments[idx],
    status,
    syncStatus: 'pending',
    updatedAt: new Date().toISOString(),
  }
  store.appointments[idx] = updated

  if (status === 'confirmed' || status === 'cancelled') {
    store.notifications = [
      createNotificationIntent(
        updated,
        status === 'confirmed' ? 'booking_confirmed' : 'appointment_cancelled'
      ),
      ...store.notifications,
    ]
  }
  saveStore(store)
  return updated
}

export async function rescheduleAppointment(
  id: string,
  newStartsAtIso: string
): Promise<AppointmentRecord> {
  const store = loadStore()
  const services = await listServices(true)

  if (supabase) {
    const { data: current, error: fetchErr } = await supabase
      .from('appointments')
      .select('service_id')
      .eq('id', id)
      .single()
    if (fetchErr) throw fetchErr
    const srv = services.find((s) => s.id === current.service_id)
    const duration = srv?.durationMinutes ?? 30
    const endsAtIso = new Date(new Date(newStartsAtIso).getTime() + duration * 60_000).toISOString()
    const { data, error } = await supabase
      .from('appointments')
      .update({ starts_at: newStartsAtIso, ends_at: endsAtIso, sync_status: 'pending' })
      .eq('id', id)
      .select('*, patients(first_name, last_name, phone, email)')
      .single()
    if (error) throw error
    const pat = data.patients as { first_name: string; last_name: string; phone: string; email: string | null } | null
    return {
      id: data.id as string,
      referenceCode: data.reference_code as string,
      patientId: data.patient_id as string,
      patientName: pat ? `${pat.first_name} ${pat.last_name}` : '—',
      patientPhone: pat?.phone ?? '',
      patientEmail: pat?.email ?? null,
      doctorId: data.doctor_id as string,
      serviceId: data.service_id as string,
      startsAt: data.starts_at as string,
      endsAt: data.ends_at as string,
      status: data.status as AppointmentStatus,
      patientNote: (data.patient_note as string | null) ?? null,
      source: data.source as AppointmentRecord['source'],
      idempotencyKey: (data.idempotency_key as string) ?? (data.id as string),
      syncStatus: data.sync_status as AppointmentRecord['syncStatus'],
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    }
  }

  const idx = store.appointments.findIndex((a) => a.id === id)
  if (idx === -1) throw new Error('APPOINTMENT_NOT_FOUND')
  const appt = store.appointments[idx]
  const srv = store.services.find((s) => s.id === appt.serviceId)
  const duration = srv?.durationMinutes ?? 30
  const endsAtIso = new Date(new Date(newStartsAtIso).getTime() + duration * 60_000).toISOString()

  if (
    hasDoctorConflict(
      appt.doctorId,
      newStartsAtIso,
      endsAtIso,
      store.appointments,
      store.blockedSlots,
      appt.id
    )
  ) {
    throw new Error('SLOT_UNAVAILABLE')
  }

  const updated: AppointmentRecord = {
    ...appt,
    startsAt: newStartsAtIso,
    endsAt: endsAtIso,
    syncStatus: 'pending',
    updatedAt: new Date().toISOString(),
  }
  store.appointments[idx] = updated
  store.notifications = [
    createNotificationIntent(updated, 'appointment_modified'),
    ...store.notifications,
  ]
  saveStore(store)
  return updated
}

export async function listPatients(): Promise<PatientRecord[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return (data ?? []).map((row) => ({
      id: row.id as string,
      firstName: row.first_name as string,
      lastName: row.last_name as string,
      phone: row.phone as string,
      email: (row.email as string | null) ?? null,
      createdAt: row.created_at as string,
      externalDentaFlowId: (row.external_dentaflow_id as string | null) ?? null,
    }))
  }
  return loadStore().patients
}

export async function updatePatient(
  id: string,
  patch: Pick<PatientRecord, 'firstName' | 'lastName' | 'phone' | 'email'>
): Promise<PatientRecord> {
  if (supabase) {
    const { data, error } = await supabase
      .from('patients')
      .update({
        first_name: patch.firstName.trim(),
        last_name: patch.lastName.trim(),
        phone: patch.phone.trim(),
        email: patch.email?.trim() || null,
      })
      .eq('id', id)
      .select('*')
      .single()
    if (error) throw error
    return {
      id: data.id as string,
      firstName: data.first_name as string,
      lastName: data.last_name as string,
      phone: data.phone as string,
      email: (data.email as string | null) ?? null,
      createdAt: data.created_at as string,
    }
  }

  const store = loadStore()
  const idx = store.patients.findIndex((p) => p.id === id)
  if (idx === -1) throw new Error('PATIENT_NOT_FOUND')
  const updated: PatientRecord = {
    ...store.patients[idx],
    firstName: patch.firstName.trim(),
    lastName: patch.lastName.trim(),
    phone: patch.phone.trim(),
    email: patch.email?.trim() || null,
  }
  store.patients[idx] = updated
  store.appointments = store.appointments.map((a) =>
    a.patientId === id
      ? {
          ...a,
          patientName: `${updated.firstName} ${updated.lastName}`,
          patientPhone: updated.phone,
          patientEmail: updated.email,
        }
      : a
  )
  saveStore(store)
  return updated
}

export async function saveDoctor(doctor: DoctorItem): Promise<DoctorItem> {
  if (supabase) {
    const payload = {
      full_name: doctor.fullName,
      title_fr: doctor.title.fr,
      title_en: doctor.title.en,
      title_ar: doctor.title.ar,
      specialty_fr: doctor.specialty.fr,
      specialty_en: doctor.specialty.en,
      specialty_ar: doctor.specialty.ar,
      bio_fr: doctor.bio.fr,
      bio_en: doctor.bio.en,
      bio_ar: doctor.bio.ar,
      photo_url: doctor.photoUrl,
      is_active: doctor.isActive,
    }
    const { data, error } = await supabase
      .from('doctors')
      .upsert({ id: doctor.id, ...payload })
      .select('id')
      .single()
    if (error) throw error
    const docId = data.id as string
    await supabase.from('doctor_services').delete().eq('doctor_id', docId)
    if (doctor.serviceIds.length > 0) {
      await supabase
        .from('doctor_services')
        .insert(doctor.serviceIds.map((service_id) => ({ doctor_id: docId, service_id })))
    }
    return { ...doctor, id: docId }
  }

  const store = loadStore()
  const idx = store.doctors.findIndex((d) => d.id === doctor.id)
  if (idx === -1) {
    store.doctors = [...store.doctors, doctor]
  } else {
    store.doctors[idx] = doctor
  }
  saveStore(store)
  return doctor
}

export async function saveService(service: ServiceItem): Promise<ServiceItem> {
  if (supabase) {
    const { data, error } = await supabase
      .from('services')
      .upsert({
        id: service.id,
        slug: service.slug,
        category: service.category,
        name_fr: service.name.fr,
        name_en: service.name.en,
        name_ar: service.name.ar,
        description_fr: service.description.fr,
        description_en: service.description.en,
        description_ar: service.description.ar,
        duration_minutes: service.durationMinutes,
        is_active: service.isActive,
        sort_order: service.sortOrder,
        image_url: service.imageUrl,
      })
      .select('id')
      .single()
    if (error) throw error
    return { ...service, id: data.id as string }
  }

  const store = loadStore()
  const idx = store.services.findIndex((s) => s.id === service.id)
  if (idx === -1) {
    store.services = [...store.services, service]
  } else {
    store.services[idx] = service
  }
  saveStore(store)
  return service
}

export async function listBlockedSlots(): Promise<BlockedSlot[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('blocked_slots')
      .select('*')
      .order('starts_at', { ascending: true })
    if (error) throw error
    return (data ?? []).map((row) => ({
      id: row.id as string,
      doctorId: (row.doctor_id as string | null) ?? null,
      startsAt: row.starts_at as string,
      endsAt: row.ends_at as string,
      reason: (row.reason as string) ?? '',
    }))
  }
  return loadStore().blockedSlots
}

export async function createBlockedSlot(
  slot: Omit<BlockedSlot, 'id'>
): Promise<BlockedSlot> {
  if (supabase) {
    const { data, error } = await supabase
      .from('blocked_slots')
      .insert({
        doctor_id: slot.doctorId,
        starts_at: slot.startsAt,
        ends_at: slot.endsAt,
        reason: slot.reason,
      })
      .select('*')
      .single()
    if (error) throw error
    return {
      id: data.id as string,
      doctorId: (data.doctor_id as string | null) ?? null,
      startsAt: data.starts_at as string,
      endsAt: data.ends_at as string,
      reason: (data.reason as string) ?? '',
    }
  }

  const store = loadStore()
  const created: BlockedSlot = {
    ...slot,
    id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  }
  store.blockedSlots = [...store.blockedSlots, created]
  saveStore(store)
  return created
}

export async function deleteBlockedSlot(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('blocked_slots').delete().eq('id', id)
    if (error) throw error
    return
  }
  const store = loadStore()
  store.blockedSlots = store.blockedSlots.filter((b) => b.id !== id)
  saveStore(store)
}

export async function listNotifications(): Promise<NotificationLog[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) throw error
    return (data ?? []).map((row) => ({
      id: row.id as string,
      appointmentId: (row.appointment_id as string) ?? '',
      channel: row.channel as NotificationLog['channel'],
      event: row.event_type as NotificationLog['event'],
      recipient: row.recipient as string,
      status: row.status as NotificationLog['status'],
      createdAt: row.created_at as string,
      note: (row.provider_error as string | undefined) ?? undefined,
    }))
  }
  return loadStore().notifications
}

