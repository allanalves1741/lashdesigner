import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CalendarClock, Check } from 'lucide-react'
import type { Appointment, ApptStatus } from '../types'
import { CATEGORY_LABEL, STATUS_LABEL } from '../types'
import { useApp } from '../store'
import {
  availableSlots,
  currency,
  endTime,
  formatPhone,
  fromISO,
  overlaps,
  timeToMin,
  todayISO,
} from '../lib/utils'
import { Field, Modal } from './ui'

const STATUS_OPTIONS: ApptStatus[] = ['agendado', 'confirmado', 'concluido', 'faltou', 'cancelado']

export default function AppointmentForm({
  open,
  onClose,
  appointment,
  defaultDate,
  defaultClientId,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  appointment?: Appointment | null
  defaultDate?: string
  defaultClientId?: string
  onSaved?: (a: Appointment) => void
}) {
  const { data, addAppointment, updateAppointment, addClient } = useApp()
  const { clients, services, settings, appointments } = data

  const activeServices = services.filter((s) => s.active)

  const [clientId, setClientId] = useState('')
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [start, setStart] = useState('09:00')
  const [durationMin, setDurationMin] = useState(60)
  const [price, setPrice] = useState(0)
  const [status, setStatus] = useState<ApptStatus>('agendado')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')

    if (appointment) {
      setClientId(appointment.clientId)
      setServiceId(appointment.serviceId)
      setDate(appointment.date)
      setStart(appointment.start)
      setDurationMin(appointment.durationMin)
      setPrice(appointment.price)
      setStatus(appointment.status)
      setNotes(appointment.notes ?? '')
      setNewName('')
      setNewPhone('')
      return
    }

    const initialDate = defaultDate ?? todayISO()
    const firstService = activeServices[0] ?? services[0]
    const dur = firstService?.durationMin ?? settings.defaultDuration
    const slots = availableSlots(initialDate, dur, settings, appointments)
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes()
    const nextSlot =
      initialDate === todayISO()
        ? slots.find((s) => timeToMin(s) >= nowMin + 15) ?? slots[0]
        : slots[0]

    setClientId(defaultClientId ?? '')
    setServiceId(firstService?.id ?? '')
    setDate(initialDate)
    setStart(nextSlot ?? settings.workStart)
    setDurationMin(dur)
    setPrice(firstService?.price ?? 0)
    setStatus('agendado')
    setNotes('')
    setNewName('')
    setNewPhone('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, appointment?.id, defaultDate, defaultClientId])

  const conflict = useMemo(() => {
    if (!date || !start || !durationMin) return null
    return (
      appointments.find(
        (a) =>
          a.id !== appointment?.id &&
          a.date === date &&
          a.status !== 'cancelado' &&
          a.status !== 'faltou' &&
          overlaps(start, durationMin, a.start, a.durationMin),
      ) ?? null
    )
  }, [appointments, appointment?.id, date, start, durationMin])

  const conflictClient = conflict ? clients.find((c) => c.id === conflict.clientId) : null

  const handleService = (id: string) => {
    setServiceId(id)
    const service = services.find((s) => s.id === id)
    if (service) {
      setDurationMin(service.durationMin)
      setPrice(service.price)
    }
  }

  const handleDate = (iso: string) => {
    setDate(iso)
    const slots = availableSlots(iso, durationMin, settings, appointments)
    if (!slots.includes(start)) setStart(slots[0] ?? settings.workStart)
  }

  const save = () => {
    let targetId = clientId
    if (clientId === '__new__') {
      if (!newName.trim()) {
        setError('Informe o nome da nova cliente.')
        return
      }
      const created = addClient({
        name: newName.trim(),
        phone: formatPhone(newPhone),
        notes: '',
      })
      targetId = created.id
    }
    if (!targetId) {
      setError('Selecione uma cliente.')
      return
    }
    if (!serviceId) {
      setError('Selecione um serviço.')
      return
    }
    if (!date || !start) {
      setError('Informe data e horário.')
      return
    }

    const payload = {
      clientId: targetId,
      serviceId,
      date,
      start,
      durationMin: Number(durationMin) || 30,
      price: Number(price) || 0,
      status,
      notes: notes.trim(),
      source: appointment?.source ?? ('app' as const),
    }

    if (appointment) {
      updateAppointment(appointment.id, payload)
      onSaved?.({ ...appointment, ...payload })
    } else {
      const created = addAppointment(payload)
      onSaved?.(created)
    }
    onClose()
  }

  const isEditing = !!appointment

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar atendimento' : 'Novo agendamento'}
      subtitle={isEditing ? 'Altere os dados e salve' : 'Reserve um horário para sua cliente'}
      footer={
        <div className="flex gap-2">
          <button className="btn-outline flex-1" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary flex-[1.4]" onClick={save}>
            <Check size={17} />
            {isEditing ? 'Salvar alterações' : 'Agendar'}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label="Cliente">
          <select className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">Selecionar cliente…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="__new__">＋ Nova cliente</option>
          </select>
        </Field>

        {clientId === '__new__' && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl bg-rose-50/70 p-3 sm:grid-cols-2">
            <Field label="Nome da cliente" className="sm:col-span-2">
              <input
                className="input bg-white"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex.: Maria Silva"
              />
            </Field>
            <Field label="WhatsApp" className="sm:col-span-2">
              <input
                className="input bg-white"
                inputMode="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(formatPhone(e.target.value))}
                placeholder="(11) 99999-9999"
              />
            </Field>
          </div>
        )}

        <Field label="Serviço">
          <select className="input" value={serviceId} onChange={(e) => handleService(e.target.value)}>
            <option value="">Selecionar serviço…</option>
            {activeServices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.durationMin}min · {currency(s.price)}
              </option>
            ))}
            {activeServices.length === 0 && (
              <option value="" disabled>
                Cadastre um serviço primeiro
              </option>
            )}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => handleDate(e.target.value)}
            />
          </Field>
          <Field label="Horário">
            <input
              type="time"
              step={300}
              className="input"
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
          </Field>
          <Field label="Duração (min)">
            <input
              type="number"
              min={10}
              step={5}
              className="input"
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
            />
          </Field>
          <Field label="Valor (R$)">
            <input
              type="number"
              min={0}
              step={1}
              className="input"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </Field>
        </div>

        {start && durationMin > 0 && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-3 py-2 text-[12.5px] text-emerald-800">
            <CalendarClock size={15} />
            {fromISO(date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} ·{' '}
            {start} às {endTime({ start, durationMin })} · {currency(price)}
          </div>
        )}

        {conflict && (
          <div className="flex items-start gap-2 rounded-2xl bg-amber-50 px-3 py-2.5 text-[12.5px] leading-relaxed text-amber-800 ring-1 ring-amber-200/60">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>
              Já existe atendimento nesse horário
              {conflictClient ? ` (${conflictClient.name})` : ''} às {conflict.start}. Você pode
              salvar mesmo assim, mas pode haver sobreposição.
            </span>
          </div>
        )}

        <Field label="Status" as="div">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={
                  'rounded-full px-3 py-1.5 text-[12px] font-medium transition ' +
                  (status === s
                    ? 'bg-ink text-white'
                    : 'bg-white text-ink/60 ring-1 ring-black/5 hover:text-ink')
                }
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Observações" hint="Preferências, alergias, detalhes do procedimento…">
          <textarea
            className="input min-h-[84px] resize-y"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Opcional"
          />
        </Field>

        {error && (
          <p className="rounded-2xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
        )}
      </div>
    </Modal>
  )
}
