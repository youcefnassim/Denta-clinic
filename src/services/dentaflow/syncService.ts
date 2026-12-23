import { clinicConfig } from '@/config/clinicConfig'
import type { AppointmentRecord, AppointmentStatus } from '@/types'

/**
 * Modular DentaFlow Desktop Synchronization Layer.
 *
 * Proposed architecture:
 *   Dentelia Website -> Supabase Cloud API -> DentaFlow Sync Service -> Local SQLite
 *
 * IMPORTANT:
 *   - Never connect the public website directly to the local SQLite database.
 *   - Never place sync secrets in frontend env vars.
 *   - The actual DentaFlow Electron repository was not present in this workspace,
 *     so this module cleanly defines the contract without claiming a live link.
 */

export interface DentaFlowSyncAppointmentPayload {
  appointmentId: string
  referenceCode: string
  idempotencyKey: string
  externalDentaFlowId: string | null
  doctorId: string
  serviceId: string
  startsAt: string
  endsAt: string
  status: AppointmentStatus
  patient: {
    firstName: string
    lastName: string
    phone: string
    email: string | null
  }
  patientNote: string | null
  updatedAt: string
}

export interface DentaFlowSyncStatus {
  mode: 'awaiting_desktop_api' | 'configured'
  endpointConfigured: boolean
  enabledFlag: boolean
  architecture: string
  contractDocPath: string
}

export function getDentaFlowSyncStatus(): DentaFlowSyncStatus {
  const configured = Boolean(clinicConfig.dentaflow.syncEnabled && clinicConfig.dentaflow.syncEndpoint)
  return {
    mode: configured ? 'configured' : 'awaiting_desktop_api',
    endpointConfigured: Boolean(clinicConfig.dentaflow.syncEndpoint),
    enabledFlag: clinicConfig.dentaflow.syncEnabled,
    architecture: 'Website → Cloud API (Supabase) → DentaFlow Sync Worker → Local SQLite',
    contractDocPath: 'supabase/DENTAFLOW_SYNC_CONTRACT.md',
  }
}

export function toDentaFlowPayload(
  appointment: AppointmentRecord
): DentaFlowSyncAppointmentPayload {
  const [firstName = '', ...rest] = appointment.patientName.trim().split(' ')
  return {
    appointmentId: appointment.id,
    referenceCode: appointment.referenceCode,
    idempotencyKey: appointment.idempotencyKey,
    externalDentaFlowId: appointment.externalDentaFlowId ?? null,
    doctorId: appointment.doctorId,
    serviceId: appointment.serviceId,
    startsAt: appointment.startsAt,
    endsAt: appointment.endsAt,
    status: appointment.status,
    patient: {
      firstName,
      lastName: rest.join(' ') || firstName,
      phone: appointment.patientPhone,
      email: appointment.patientEmail,
    },
    patientNote: appointment.patientNote,
    updatedAt: appointment.updatedAt,
  }
}

