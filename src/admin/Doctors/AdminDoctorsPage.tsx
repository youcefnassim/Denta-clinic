import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/fields'
import { useLanguage } from '@/hooks/useLanguage'
import { listDoctors, listServices, saveDoctor } from '@/services/api/clinicDataService'
import type { DoctorItem, ServiceItem } from '@/types'
import { getWeekdayLabels } from '@/utils/date'

function createBlankDoctor(): DoctorItem {
  return {
    id: `doc-${Date.now()}`,
    fullName: '',
    title: { fr: 'Chirurgien-dentiste', en: 'Dental Surgeon', ar: 'طبيب أسنان' },
    specialty: { fr: '', en: '', ar: '' },
    bio: { fr: '', en: '', ar: '' },
    photoUrl: null,
    serviceIds: [],
    schedules: Array.from({ length: 7 }, (_, i) => ({
      dayOfWeek: i,
      isWorking: i < 5,
      startTime: '09:00',
      endTime: '17:00',
      breakStart: '12:30',
      breakEnd: '13:30',
    })),
    isActive: true,
    isPlaceholder: false,
  }
}

export function AdminDoctorsPage() {
  const { t, language } = useLanguage()
  const [doctors, setDoctors] = useState<DoctorItem[]>([])
  const [services, setServices] = useState<ServiceItem[]>([])
  const [editing, setEditing] = useState<DoctorItem | null>(null)
  const weekdays = getWeekdayLabels(language, 'short')

  const refresh = useCallback(async () => {
    const [d, s] = await Promise.all([listDoctors(true), listServices(true)])
    setDoctors(d)
    setServices(s)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const handleSave = async () => {
    if (!editing || !editing.fullName.trim()) return
    await saveDoctor({
      ...editing,
      isPlaceholder: false,
      specialty: {
        fr: editing.specialty.fr,
        en: editing.specialty.en || editing.specialty.fr,
        ar: editing.specialty.ar || editing.specialty.fr,
      },
    })
    setEditing(null)
    await refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.doctors.title}</h1>
        <Button variant="accent" onClick={() => setEditing(createBlankDoctor())}>
          <Plus className="h-4 w-4" />
          {t.admin.doctors.addDoctor}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {doctors.map((doc) => (
          <div
            key={doc.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-bold text-[#173B56] text-base">{doc.fullName}</h2>
                <p className="text-xs font-semibold text-[#28A9A1]">{doc.specialty[language]}</p>
              </div>
              <Badge variant={doc.isActive ? 'emerald' : 'muted'}>
                {doc.isActive ? t.admin.services.active : t.admin.services.inactive}
              </Badge>
            </div>
            <div className="text-xs text-[#64748B]">
              {doc.serviceIds.length} {t.admin.doctors.servicesAssigned.toLowerCase()}
            </div>
            <Button size="sm" variant="outline" className="w-fit mt-auto" onClick={() => setEditing(structuredClone(doc))}>
              <Pencil className="h-3.5 w-3.5" />
              {t.admin.doctors.editDoctor}
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent closeLabel={t.common.close} className="max-w-2xl">
          <DialogTitle className="text-[#173B56]">{t.admin.doctors.editDoctor}</DialogTitle>
          {editing && (
            <div className="mt-4 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label>{t.admin.doctors.fullName}</Label>
                  <Input
                    value={editing.fullName}
                    onChange={(e) => setEditing({ ...editing, fullName: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t.admin.doctors.specialtyFr}</Label>
                  <Input
                    value={editing.specialty.fr}
                    onChange={(e) =>
                      setEditing({ ...editing, specialty: { ...editing.specialty, fr: e.target.value } })
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#173B56] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                />
                {t.admin.doctors.activeToggle}
              </label>

              <div>
                <Label className="mb-2 block">{t.admin.doctors.servicesAssigned}</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {services.map((srv) => {
                    const checked = editing.serviceIds.includes(srv.id)
                    return (
                      <label
                        key={srv.id}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...editing.serviceIds, srv.id]
                              : editing.serviceIds.filter((id) => id !== srv.id)
                            setEditing({ ...editing, serviceIds: next })
                          }}
                        />
                        <span className="truncate">{srv.name[language]}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">{t.admin.doctors.weeklyHours}</Label>
                <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto">
                  {editing.schedules.map((sch, idx) => (
                    <div key={sch.dayOfWeek} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <label className="col-span-4 flex items-center gap-2 font-semibold">
                        <input
                          type="checkbox"
                          checked={sch.isWorking}
                          onChange={(e) => {
                            const next = [...editing.schedules]
                            next[idx] = { ...sch, isWorking: e.target.checked }
                            setEditing({ ...editing, schedules: next })
                          }}
                        />
                        {weekdays[sch.dayOfWeek]}
                      </label>
                      <Input
                        type="time"
                        disabled={!sch.isWorking}
                        value={sch.startTime}
                        onChange={(e) => {
                          const next = [...editing.schedules]
                          next[idx] = { ...sch, startTime: e.target.value }
                          setEditing({ ...editing, schedules: next })
                        }}
                        className="col-span-4 h-8 text-xs"
                      />
                      <Input
                        type="time"
                        disabled={!sch.isWorking}
                        value={sch.endTime}
                        onChange={(e) => {
                          const next = [...editing.schedules]
                          next[idx] = { ...sch, endTime: e.target.value }
                          setEditing({ ...editing, schedules: next })
                        }}
                        className="col-span-4 h-8 text-xs"
                      />
                    </div>
                  ))}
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

