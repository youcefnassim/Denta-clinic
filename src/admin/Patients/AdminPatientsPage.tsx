import { useCallback, useEffect, useState } from 'react'
import { Pencil, Search, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/fields'
import { useLanguage } from '@/hooks/useLanguage'
import { listAppointments, listPatients, updatePatient } from '@/services/api/clinicDataService'
import type { AppointmentRecord, PatientRecord } from '@/types'

export function AdminPatientsPage() {
  const { t } = useLanguage()
  const [patients, setPatients] = useState<PatientRecord[]>([])
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([])
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<PatientRecord | null>(null)

  const refresh = useCallback(async () => {
    const [p, a] = await Promise.all([listPatients(), listAppointments()])
    setPatients(p)
    setAppointments(a)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const filtered = patients.filter((p) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q)
    )
  })

  const handleSave = async () => {
    if (!editing) return
    await updatePatient(editing.id, {
      firstName: editing.firstName,
      lastName: editing.lastName,
      phone: editing.phone,
      email: editing.email,
    })
    setEditing(null)
    await refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold text-[#173B56]">{t.admin.patients.title}</h1>

      <div className="flex items-start gap-2 rounded-xl border border-[#28A9A1]/25 bg-[#E9F6F5] px-4 py-3 text-xs sm:text-sm text-[#173B56]">
        <ShieldCheck className="h-4 w-4 text-[#28A9A1] shrink-0 mt-0.5" />
        <p>{t.admin.patients.privacyNotice}</p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute top-3.5 start-3" />
        <Input
          placeholder={t.common.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ps-9"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-[var(--shadow-card)]">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-[#64748B]">{t.admin.patients.empty}</p>
        ) : (
          <table className="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F7FAFC] text-xs font-bold text-[#64748B]">
                <th className="py-3 px-4 text-start">Patient</th>
                <th className="py-3 px-4 text-start">{t.contact.phone}</th>
                <th className="py-3 px-4 text-start">{t.contact.email}</th>
                <th className="py-3 px-4 text-center">{t.admin.patients.appointmentsCount}</th>
                <th className="py-3 px-4 text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const count = appointments.filter((a) => a.patientId === p.id).length
                return (
                  <tr key={p.id} className="border-b last:border-b-0 border-slate-100">
                    <td className="py-3 px-4 font-bold text-[#173B56]">
                      {p.firstName} {p.lastName}
                    </td>
                    <td className="py-3 px-4" dir="ltr">{p.phone}</td>
                    <td className="py-3 px-4 text-[#64748B]" dir="ltr">{p.email || '—'}</td>
                    <td className="py-3 px-4 text-center font-bold text-[#28A9A1]">{count}</td>
                    <td className="py-3 px-4 text-end">
                      <Button size="sm" variant="outline" onClick={() => setEditing({ ...p })}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent closeLabel={t.common.close} className="max-w-md">
          <DialogTitle className="text-[#173B56]">{t.admin.patients.editTitle}</DialogTitle>
          {editing && (
            <div className="mt-4 flex flex-col gap-3">
              <div>
                <Label>{t.booking.fields.firstName}</Label>
                <Input
                  value={editing.firstName}
                  onChange={(e) => setEditing({ ...editing, firstName: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>{t.booking.fields.lastName}</Label>
                <Input
                  value={editing.lastName}
                  onChange={(e) => setEditing({ ...editing, lastName: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>{t.booking.fields.phone}</Label>
                <Input
                  dir="ltr"
                  value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>{t.booking.fields.email}</Label>
                <Input
                  dir="ltr"
                  value={editing.email ?? ''}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value || null })}
                  className="mt-1"
                />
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

