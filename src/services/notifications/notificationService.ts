import { clinicConfig } from '@/config/clinicConfig'
import type {
  AppointmentRecord,
  NotificationChannel,
  NotificationEvent,
  NotificationLog,
} from '@/types'

export interface NotificationProviderStatus {
  channel: NotificationChannel
  configured: boolean
  providerNote: string
}

/**
 * Extensible notification architecture.
 * Rule: Never simulate successful delivery when no provider is configured.
 * Configure real Email / WhatsApp Business / SMS credentials inside Supabase
 * Edge Functions (never inside frontend VITE_* variables).
 */
export function getNotificationProviders(): NotificationProviderStatus[] {
  return [
    {
      channel: 'email',
      configured: clinicConfig.notifications.emailEnabled,
      providerNote: clinicConfig.notifications.emailEnabled
        ? 'Configured on backend Edge Function'
        : 'Not configured — no emails dispatched',
    },
    {
      channel: 'whatsapp',
      configured: clinicConfig.notifications.whatsappEnabled,
      providerNote: clinicConfig.notifications.whatsappEnabled
        ? 'Configured via WhatsApp Business API'
        : 'Not configured — no automated WhatsApp messages dispatched',
    },
    {
      channel: 'sms',
      configured: clinicConfig.notifications.smsEnabled,
      providerNote: clinicConfig.notifications.smsEnabled
        ? 'Configured via SMS Gateway'
        : 'Not configured — no SMS dispatched',
    },
  ]
}

export function createNotificationIntent(
  appointment: AppointmentRecord,
  event: NotificationEvent,
  channel?: NotificationChannel
): NotificationLog {
  const chosenChannel: NotificationChannel =
    channel ?? (appointment.patientEmail ? 'email' : 'whatsapp')
  const recipient =
    chosenChannel === 'email' && appointment.patientEmail
      ? appointment.patientEmail
      : appointment.patientPhone

  const provider = getNotificationProviders().find((p) => p.channel === chosenChannel)
  const configured = Boolean(provider?.configured)

  return {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    appointmentId: appointment.id,
    channel: chosenChannel,
    event,
    recipient,
    status: configured ? 'queued' : 'not_configured',
    createdAt: new Date().toISOString(),
    note: configured
      ? 'Queued for backend Edge Function dispatch.'
      : 'No delivery provider configured yet — notification intentionally NOT simulated.',
  }
}

