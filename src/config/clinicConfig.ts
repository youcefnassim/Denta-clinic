const env = (key: string): string => ((import.meta.env[key] as string | undefined) || '').trim()
const envBool = (key: string): boolean => env(key).toLowerCase() === 'true'

export const clinicConfig = {
  brandName: 'Dentelia Dental Center',
  shortName: 'Dentelia',
  ecosystemName: 'DentaFlow',
  siteUrl: (env('VITE_SITE_URL') || 'https://dentelia-dental.example').replace(/\/+$/, ''),
  timezone: env('VITE_CLINIC_TIMEZONE') || 'Africa/Algiers',
  bookingHorizonDays: 60,
  slotStepMinutes: 15,
  cancellationNoticeHours: 24,
  minFormFillMs: 1800,
  /**
   * Unconfirmed clinic details intentionally default to empty strings
   * so the website never displays invented addresses, phone numbers, or ratings.
   */
  contact: {
    address: env('VITE_CLINIC_ADDRESS'),
    phone: env('VITE_CLINIC_PHONE'),
    whatsapp: env('VITE_CLINIC_WHATSAPP').replace(/[^\d]/g, ''),
    email: env('VITE_CLINIC_EMAIL'),
    hoursNote: env('VITE_CLINIC_HOURS_NOTE'),
    mapsEmbedUrl: env('VITE_CLINIC_MAPS_EMBED_URL'),
    instagram: env('VITE_CLINIC_INSTAGRAM'),
    facebook: env('VITE_CLINIC_FACEBOOK'),
  },
  features: {
    enableTestimonials: envBool('VITE_ENABLE_TESTIMONIALS'),
  },
  notifications: {
    emailEnabled: envBool('VITE_EMAIL_PROVIDER_ENABLED'),
    whatsappEnabled: envBool('VITE_WHATSAPP_PROVIDER_ENABLED'),
    smsEnabled: envBool('VITE_SMS_PROVIDER_ENABLED'),
  },
  dentaflow: {
    syncEnabled: envBool('VITE_DENTAFLOW_SYNC_ENABLED'),
    syncEndpoint: env('VITE_DENTAFLOW_SYNC_ENDPOINT'),
  },
}

export function getWhatsAppLink(message: string): string | null {
  if (!clinicConfig.contact.whatsapp) return null
  return `https://wa.me/${clinicConfig.contact.whatsapp}?text=${encodeURIComponent(message)}`
}

export function getMissingClientInfo(config = clinicConfig) {
  const items: { key: string; confirmed: boolean }[] = [
    { key: 'address', confirmed: Boolean(config.contact.address) },
    { key: 'phone', confirmed: Boolean(config.contact.phone) },
    { key: 'whatsapp', confirmed: Boolean(config.contact.whatsapp) },
    { key: 'email', confirmed: Boolean(config.contact.email) },
    { key: 'hours', confirmed: Boolean(config.contact.hoursNote) },
    { key: 'maps', confirmed: Boolean(config.contact.mapsEmbedUrl) },
    { key: 'testimonials', confirmed: config.features.enableTestimonials },
  ]
  return items
}

