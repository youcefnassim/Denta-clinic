import { useCallback, useEffect, useState } from 'react'
import { Clock, Pencil, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input, Label, Textarea } from '@/components/ui/fields'
import { useLanguage } from '@/hooks/useLanguage'
import { listServices, saveService } from '@/services/api/clinicDataService'
import type { ServiceItem } from '@/types'

function createBlankService(sortOrder: number): ServiceItem {
  return {
    id: `srv-${Date.now()}`,
    slug: `service-${Date.now()}`,
    category: 'general',
    name: { fr: '', en: '', ar: '' },
    description: { fr: '', en: '', ar: '' },
    benefits: { fr: [], en: [], ar: [] },
    durationMinutes: 30,
    imageUrl: '/images/consultation-room.jpg',
    isActive: true,
    sortOrder,
  }
}

export function AdminServicesPage() {
  const { t, language } = useLanguage()
  const [services, setServices] = useState<ServiceItem[]>([])
  const [editing, setEditing] = useState<ServiceItem | null>(null)

  const refresh = useCallback(async () => {
    setServices(await listServices(true))
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const handleToggle = async (srv: ServiceItem) => {
    await saveService({ ...srv, isActive: !srv.isActive })
    await refresh()
  }

  const handleSave = async () => {
    if (!editing || !editing.name.fr.trim()) return
    await saveService({
      ...editing,
      name: {
        fr: editing.name.fr,
        en: editing.name.en || editing.name.fr,
        ar: editing.name.ar || editing.name.fr,
      },
      description: {
        fr: editing.description.fr,
        en: editing.description.en || editing.description.fr,
        ar: editing.description.ar || editing.description.fr,
      },
    })
    setEditing(null)
    await refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.services.title}</h1>
        <Button variant="accent" onClick={() => setEditing(createBlankService(services.length + 1))}>
          <Plus className="h-4 w-4" />
          {t.admin.services.addService}
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
        <table className="w-full text-sm border-collapse min-w-[650px]">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F7FAFC] text-xs font-bold text-[#64748B]">
              <th className="py-3 px-4 text-start">{t.booking.summaryService}</th>
              <th className="py-3 px-4 text-start">{t.admin.services.duration}</th>
              <th className="py-3 px-4 text-start">Status</th>
              <th className="py-3 px-4 text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((srv) => (
              <tr key={srv.id} className="border-b last:border-b-0 border-slate-100">
                <td className="py-3 px-4">
                  <div className="font-bold text-[#173B56]">{srv.name[language]}</div>
                  <div className="text-xs text-[#64748B] truncate max-w-md">
                    {srv.description[language]}
                  </div>
                </td>
                <td className="py-3 px-4 tabular-nums">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#173B56]">
                    <Clock className="h-3.5 w-3.5 text-[#28A9A1]" />
                    {srv.durationMinutes} {t.common.minutes}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Badge variant={srv.isActive ? 'emerald' : 'muted'}>
                    {srv.isActive ? t.admin.services.active : t.admin.services.inactive}
                  </Badge>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => void handleToggle(srv)}>
                      {t.admin.services.toggle}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditing(structuredClone(srv))}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent closeLabel={t.common.close} className="max-w-lg">
          <DialogTitle className="text-[#173B56]">{t.admin.services.title}</DialogTitle>
          {editing && (
            <div className="mt-4 flex flex-col gap-3">
              <div>
                <Label>Nom (FR)</Label>
                <Input
                  value={editing.name.fr}
                  onChange={(e) => setEditing({ ...editing, name: { ...editing.name, fr: e.target.value } })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Description (FR)</Label>
                <Textarea
                  value={editing.description.fr}
                  onChange={(e) =>
                    setEditing({ ...editing, description: { ...editing.description, fr: e.target.value } })
                  }
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{t.admin.services.duration}</Label>
                  <Input
                    type="number"
                    min={10}
                    max={240}
                    step={5}
                    value={editing.durationMinutes}
                    onChange={(e) =>
                      setEditing({ ...editing, durationMinutes: Number(e.target.value) || 30 })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Input
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditing(null)}>{t.common.cancel}</Button>
                <Button variant="accent" onClick={() => void handleSave()}>{t.common.save}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

