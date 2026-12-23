export type Language = 'fr' | 'ar' | 'en'

export type LocalizedText = Record<Language, string>

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show'

export type AppointmentSource = 'website' | 'admin' | 'dentaflow'

export type SyncStatus = 'pending' | 'synced' | 'failed'

export type StaffRole = 'admin' | 'receptionist' | 'doctor'

export type NotificationChannel = 'email' | 'whatsapp' | 'sms'

export type NotificationEvent =
  | 'booking_requested'
  | 'booking_confirmed'
  | 'appointment_reminder'
  | 'appointment_cancelled'
  | 'appointment_modified'

export interface ServiceItem {
  id: string
  slug: string
  category: string
  name: LocalizedText
  description: LocalizedText
  benefits: Record<Language, string[]>
  durationMinutes: number
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
}

export interface DoctorScheduleDay {
  dayOfWeek: number // 0 = Sunday ... 6 = Saturday
  isWorking: boolean
  startTime: string // "HH:mm"
  endTime: string // "HH:mm"
  breakStart: string | null
  breakEnd: string | null
}

export interface DoctorItem {
  id: string
  fullName: string
  title: LocalizedText
  specialty: LocalizedText
  bio: LocalizedText
  photoUrl: string | null
  serviceIds: string[]
  schedules: DoctorScheduleDay[]
  isActive: boolean
  isPlaceholder?: boolean
  externalDentaFlowId?: string | null
}

export interface PatientRecord {
  id: string
  firstName: string
  lastName: string
  phone: string
  email: string | null
  createdAt: string
  externalDentaFlowId?: string | null
}

export interface BlockedSlot {
  id: string
  doctorId: string | null // null => clinic-wide holiday/closure
  startsAt: string // ISO string
  endsAt: string // ISO string
  reason: string
}

export interface AppointmentRecord {
  id: string
  referenceCode: string
  patientId: string
  patientName: string
  patientPhone: string
  patientEmail: string | null
  doctorId: string
  serviceId: string
  startsAt: string // ISO string
  endsAt: string // ISO string
  status: AppointmentStatus
  patientNote: string | null
  source: AppointmentSource
  idempotencyKey: string
  externalDentaFlowId?: string | null
  syncStatus: SyncStatus
  syncedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface ContactMessageInput {
  fullName: string
  phone?: string
  email?: string
  subject?: string
  message: string
  website?: string
}

export interface BookingInput {
  serviceId: string
  doctorId: string
  startsAt: string
  firstName: string
  lastName: string
  phone: string
  email?: string
  note?: string
  website?: string
  idempotencyKey?: string
}

export interface NotificationLog {
  id: string
  appointmentId: string
  channel: NotificationChannel
  event: NotificationEvent
  recipient: string
  status: 'queued' | 'not_configured' | 'sent' | 'failed'
  createdAt: string
  note?: string
}

export interface StaffSession {
  userId: string
  email: string
  fullName: string
  role: StaffRole
  mode: 'supabase' | 'preview'
}

