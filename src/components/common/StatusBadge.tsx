import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/hooks/useLanguage'
import type { AppointmentStatus } from '@/types'

const VARIANT_MAP: Record<AppointmentStatus, 'amber' | 'emerald' | 'rose' | 'navy' | 'muted'> = {
  pending: 'amber',
  confirmed: 'emerald',
  cancelled: 'rose',
  completed: 'navy',
  no_show: 'muted',
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { t } = useLanguage()
  return <Badge variant={VARIANT_MAP[status]}>{t.status[status]}</Badge>
}

