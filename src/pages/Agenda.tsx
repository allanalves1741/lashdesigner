import { useMemo, useState } from 'react'
import {
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pencil,
  Plus,
  ReceiptText,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import type { Appointment, Client, ID, MessageTemplates } from '../types'
import { STATUS_LABEL } from '../types'
import { useApp } from '../store'
import { navigate } from '../components/Layout'
import AppointmentForm from '../components/AppointmentForm'
import { Avatar, Card, EmptyState, Field, Modal, PageHeader, StatusBadge, cn } from '../components/ui'
import {
  addDays,
  applyTemplate,
  currency,
  endTime,
  fmtDateFull,
  fmtLongDate,
  fromISO,
  monthKey,
  timeToMin,
  toISO,
  todayISO,
  waLink,
} from '../lib/utils'

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

function WeekStrip({
  selected,
  onSelect,
  appointments,
}: {
  selected: string
  onSelect: (iso: string) => void
  appointments: Appointment[]
}) {
  const weekStart = useMemo(() => {
    const d = fromISO(selected)
    const dow = d.getDay()
    return addDays(d, dow === 0 ? -6 : 1 - dow)
  }, [selected])

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const monthLabel = days[3].toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const a of appointments) {
      if (a.status === 'cancelado') continue
      map[a.date] = (map[a.date] ?? 0) + 1
    }
    return map
  }, [appointments])

  return (
    <Card className="p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[13px] font-medium first-letter:uppercase text-ink/70">{monthLabel}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSelect(toISO(addDays(fromISO(selected), -7)))}
            className="grid h-8 w-8 place-items-center rounded-full text-ink/50 hover:bg-ink/5"
            aria-label="Semana anterior"
          >
            <ChevronLeft size={17} />
          </button>
          <button
            onClick={() => onSelect(todayISO())}
            className="rounded-full px-2.5 py-1 text-[11.5px] font-medium text-rose-700 hover:bg-rose-50"
          >
            Hoje
          </button>
          <button
            onClick={() => onSelect(toISO(addDays(fromISO(selected), 7)))}
            className="grid h-8 w-8 place-items-center rounded-full text-ink/50 hover:bg-ink/5"
            aria-label="Próxima semana"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const iso = d.toISOString().slice(0, 10)
          const active = iso === selected
          const isToday = iso === todayISO()
          const count = counts[iso] ?? 0
          return (
            <button
              key={iso}
              onClick={() => onSelect(iso)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl py-2 transition',
                active ? 'bg-rose-600 text-white shadow-[0_10px_20px_-12px_rgba(176,70,106,0.9)]' : 'hover:bg-rose-50',
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-medium uppercase tracking-wide',
                  active ? 'text-white/70' : 'text-ink/40',
                )}
              >
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][d.getDay()]}
              </span>
              <span
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full text-[14px] font-semibold',
                  active ? 'bg-white/15' : isToday ? 'bg-rose-100 text-rose-700' : 'text-ink/80',
                )}
              >
                {d.getDate()}
              </span>
              <span
                className={cn(
                  'h-1 w-1 rounded-full',
                  count > 0 ? (active ? 'bg-white' : 'bg-rose-400') : 'bg-transparent',
                )}
              />
            </button>
          )
        })}
      </div>
    </Card>
  )
}

function ReceiptModal({
  open,
  onClose,
  appointment,
  client,
  serviceName,
  settings,
}: {
  open: boolean
  onClose: () => void
  appointment: Appointment | null
  client?: Client
  serviceName: string
  settings: ReturnType<typeof useApp>['data']['settings']
}) {
  if (!appointment) return null
  const number = appointment.id.replace(/\D/g, '').slice(0, 6).padStart(6, '0')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Recibo"
      subtitle="Comprovante de atendimento"
      footer={
        <div className="flex gap-2">
          <button className="btn-outline flex-1" onClick={onClose}>
            Fechar
          </button>
          <button className="btn-primary flex-1" onClick={() => window.print()}>
            <ReceiptText size={16} />
            Imprimir / PDF
          </button>
        </div>
      }
    >
      <div className="receipt-print rounded-3xl bg-white p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-3">
          <div>
            <div className="font-display text-lg text-ink">{settings.businessName}</div>
            {settings.instagram && (
              <div className="text-[11px] text-ink/50">{settings.instagram}</div>
            )}
          </div>
          <div className="text-right text-[11px] text-ink/50">
            <div>Recibo nº {number}</div>
            <div>{fmtDateFull(appointment.date)}</div>
          </div>
        </div>
        <div className="space-y-2 py-4 text-[13px]">
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Cliente</span>
            <span className="text-right font-medium text-ink">{client?.name ?? '—'}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Serviço</span>
            <span className="text-right font-medium text-ink">{serviceName}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Horário</span>
            <span className="text-right font-medium text-ink">
              {appointment.start} — {endTime(appointment)}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Pagamento</span>
            <span className="text-right font-medium text-ink">
              {appointment.paymentMethod || '—'}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between border-y border-dashed border-ink/15 py-3">
          <span className="text-[13px] font-medium text-ink/60">Valor total</span>
          <span className="font-display text-2xl text-ink">{currency(appointment.price)}</span>
        </div>
        <p className="pt-4 text-center text-[11px] leading-relaxed text-ink/45">
          Obrigada pela confiança! 💕
          {settings.address && (
            <>
              <br />
              {settings.address}
            </>
          )}
          {settings.phone && (
            <>
              <br />
              {settings.phone}
            </>
          )}
        </p>
        <div className="mt-8 border-t border-ink/20 pt-2 text-center text-[10px] text-ink/40">
          Assinatura
        </div>
      </div>
    </Modal>
  )
}

export default function AgendaPage() {
  const { data, updateAppointment, deleteAppointment } = useApp()
  const { appointments, clients, services, settings } = data
  const [selected, setSelected] = useState(todayISO())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [detailId, setDetailId] = useState<ID | null>(null)
  const [receiptId, setReceiptId] = useState<ID | null>(null)

  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients])
  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services])

  const dayList = useMemo(
    () =>
      appointments
        .filter((a) => a.date === selected)
        .sort((a, b) => timeToMin(a.start) - timeToMin(b.start)),
    [appointments, selected],
  )

  const liveDay = dayList.filter((a) => a.status !== 'cancelado')
  const expected = liveDay.reduce((sum, a) => sum + a.price, 0)

  const todayList = appointments.filter(
    (a) => a.date === todayISO() && a.status !== 'cancelado',
  )
  const confirmed = todayList.filter(
    (a) => a.status === 'confirmado' || a.status === 'concluido',
  ).length

  const monthRevenue = appointments
    .filter((a) => a.status === 'concluido' && monthKey(a.date) === monthKey(todayISO()))
    .reduce((s, a) => s + a.price, 0)

  const detail = detailId ? appointments.find((a) => a.id === detailId) ?? null : null
  const detailClient = detail ? clientById.get(detail.clientId) : undefined
  const detailService = detail ? serviceById.get(detail.serviceId) : undefined
  const receipt = receiptId ? appointments.find((a) => a.id === receiptId) ?? null : null
  const receiptClient = receipt ? clientById.get(receipt.clientId) : undefined
  const receiptService = receipt ? serviceById.get(receipt.serviceId) : undefined

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (a: Appointment) => {
    setDetailId(null)
    setEditing(a)
    setFormOpen(true)
  }

  const sendMessage = (
    kind: keyof MessageTemplates,
    appt: Appointment,
    client: Client,
  ) => {
    const service = serviceById.get(appt.serviceId)
    const message = applyTemplate(settings.templates[kind], {
      nome: client.name.split(' ')[0],
      servico: service?.name ?? 'seu atendimento',
      data: fmtDateFull(appt.date),
      hora: appt.start,
      valor: currency(appt.price),
      negocio: settings.businessName,
    })
    window.open(waLink(client.phone, message), '_blank')
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Agenda"
        subtitle={fmtLongDate(todayISO())}
        action={
          <button onClick={openNew} className="btn-primary hidden sm:inline-flex">
            <Plus size={17} /> Novo
          </button>
        }
      />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 p-5 text-white shadow-lift">
        <div className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-gold/20 blur-2xl" />
        <div className="relative">
          <p className="text-[12px] font-medium text-white/70">
            {greeting()}, {settings.proName} 💕
          </p>
          <p className="mt-1 max-w-[22rem] font-display text-[22px] leading-snug">
            {todayList.length === 0
              ? 'Hoje está livre. Que tal divulgar sua agenda?'
              : `Hoje você tem ${todayList.length} ${todayList.length === 1 ? 'atendimento' : 'atendimentos'}.`}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur">
              <div className="text-[10.5px] text-white/65">Hoje</div>
              <div className="font-display text-lg">{todayList.length}</div>
            </div>
            <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur">
              <div className="text-[10.5px] text-white/65">Confirmados</div>
              <div className="font-display text-lg">{confirmed}</div>
            </div>
            <div className="rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur">
              <div className="text-[10.5px] text-white/65">Mês</div>
              <div className="font-display text-lg">{currency(monthRevenue)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <WeekStrip selected={selected} onSelect={setSelected} appointments={appointments} />
      </div>

      <div className="mb-3 mt-6 flex items-end justify-between gap-3 px-1">
        <div>
          <h2 className="font-display text-xl first-letter:uppercase leading-tight text-ink">
            {selected === todayISO() ? 'Hoje' : fmtLongDate(selected)}
          </h2>
          <p className="mt-0.5 text-[12px] text-ink/50">
            {liveDay.length} {liveDay.length === 1 ? 'atendimento' : 'atendimentos'} ·{' '}
            {currency(expected)} previstos
          </p>
        </div>
        <button onClick={openNew} className="btn-ghost sm:hidden">
          <Plus size={16} /> Novo
        </button>
      </div>

      {dayList.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="Nenhum horário nesse dia"
            text="Aproveite para descansar ou abrir novos horários na sua página de agendamento."
            action={
              <button onClick={openNew} className="btn-primary">
                <CalendarPlus size={16} /> Agendar cliente
              </button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-2">
          {dayList.map((a) => {
            const client = clientById.get(a.clientId)
            const service = serviceById.get(a.serviceId)
            const canceled = a.status === 'cancelado'
            return (
              <button
                key={a.id}
                onClick={() => setDetailId(a.id)}
                className={cn(
                  'card flex w-full items-center gap-3 p-3.5 text-left transition hover:shadow-lift',
                  canceled && 'opacity-55',
                )}
              >
                <div className="w-[52px] shrink-0 border-r border-ink/10 pr-2 text-center">
                  <div className="text-[15px] font-semibold text-ink">{a.start}</div>
                  <div className="text-[10.5px] text-ink/40">{endTime(a)}</div>
                </div>
                <Avatar name={client?.name ?? '?'} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'truncate text-[14px] font-semibold text-ink',
                        canceled && 'line-through',
                      )}
                    >
                      {client?.name ?? 'Cliente removida'}
                    </span>
                    {a.source === 'online' && (
                      <span className="rounded-full bg-sky-50 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-sky-600">
                        Online
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[12px] text-ink/55">{service?.name}</div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="text-[13px] font-semibold text-ink">{currency(a.price)}</span>
                  <StatusBadge status={a.status} />
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Resumo da semana */}
      <Card className="mt-6 flex items-center justify-between gap-3 p-4">
        <div>
          <div className="text-[12px] text-ink/50">Receita concluída no mês</div>
          <div className="font-display text-2xl text-ink">{currency(monthRevenue)}</div>
        </div>
        <button onClick={() => navigate('/relatorios')} className="btn-outline text-[12.5px]">
          Ver relatórios
        </button>
      </Card>

      {/* Detalhe do atendimento */}
      <Modal
        open={!!detail}
        onClose={() => setDetailId(null)}
        title="Atendimento"
        subtitle={detail ? fmtLongDate(detail.date) : ''}
        footer={
          detail && detailClient ? (
            <div className="flex gap-2">
              <button className="btn-outline flex-1" onClick={() => openEdit(detail)}>
                <Pencil size={15} /> Editar
              </button>
              <button
                className="btn-primary flex-1"
                onClick={() => {
                  setDetailId(null)
                  sendMessage('reminder', detail, detailClient)
                }}
              >
                <MessageCircle size={15} /> WhatsApp
              </button>
            </div>
          ) : null
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={detailClient?.name ?? '?'} size="lg" />
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold text-ink">
                  {detailClient?.name ?? 'Cliente removida'}
                </div>
                <div className="text-[12.5px] text-ink/50">{detailClient?.phone}</div>
                <div className="mt-1">
                  <StatusBadge status={detail.status} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 text-[13px] shadow-card">
              <div className="flex justify-between py-1">
                <span className="text-ink/50">Serviço</span>
                <span className="font-medium text-ink">{detailService?.name}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-ink/50">Horário</span>
                <span className="font-medium text-ink">
                  {detail.start} — {endTime(detail)} ({detail.durationMin} min)
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-ink/50">Valor</span>
                <span className="font-semibold text-ink">{currency(detail.price)}</span>
              </div>
              {detail.notes && (
                <p className="mt-2 border-t border-ink/5 pt-2 text-[12.5px] leading-relaxed text-ink/60">
                  {detail.notes}
                </p>
              )}
            </div>

            <Field label="Forma de pagamento">
              <div className="flex flex-wrap gap-1.5">
                {['Pix', 'Dinheiro', 'Cartão', 'A combinar'].map((m) => (
                  <button
                    key={m}
                    onClick={() => updateAppointment(detail.id, { paymentMethod: m })}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-[12px] font-medium transition',
                      detail.paymentMethod === m
                        ? 'bg-ink text-white'
                        : 'bg-white text-ink/60 ring-1 ring-black/5',
                    )}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-2">
              {detail.status !== 'confirmado' && detail.status !== 'concluido' && (
                <button
                  className="btn-outline justify-start text-emerald-700"
                  onClick={() => updateAppointment(detail.id, { status: 'confirmado' })}
                >
                  <Check size={16} /> Confirmar
                </button>
              )}
              {detail.status !== 'concluido' && (
                <button
                  className="btn-outline justify-start text-rose-700"
                  onClick={() => updateAppointment(detail.id, { status: 'concluido' })}
                >
                  <Check size={16} /> Concluir
                </button>
              )}
              {detail.status !== 'faltou' && (
                <button
                  className="btn-outline justify-start text-orange-700"
                  onClick={() => updateAppointment(detail.id, { status: 'faltou' })}
                >
                  <X size={16} /> Faltou
                </button>
              )}
              <button
                className="btn-outline justify-start"
                onClick={() => setReceiptId(detail.id)}
              >
                <ReceiptText size={16} /> Recibo
              </button>
              {detail.status !== 'agendado' && (
                <button
                  className="btn-outline justify-start"
                  onClick={() => updateAppointment(detail.id, { status: 'agendado' })}
                >
                  Reabrir
                </button>
              )}
              <button
                className="btn-outline justify-start text-red-600"
                onClick={() => {
                  if (confirm('Excluir este atendimento? Essa ação não pode ser desfeita.')) {
                    deleteAppointment(detail.id)
                    setDetailId(null)
                  }
                }}
              >
                <Trash2 size={16} /> Excluir
              </button>
            </div>

            <div className="flex gap-2">
              <button
                className="btn-ghost flex-1 text-[12.5px]"
                onClick={() => sendMessage('confirm', detail, detailClient!)}
              >
                Enviar confirmação
              </button>
              <button
                className="btn-ghost flex-1 text-[12.5px]"
                onClick={() => sendMessage('aftercare', detail, detailClient!)}
              >
                Pós-atendimento
              </button>
            </div>

            <button
              onClick={() => {
                setDetailId(null)
                navigate('/clientes')
              }}
              className="flex w-full items-center justify-center gap-1.5 py-1 text-[12px] text-ink/45 hover:text-ink/70"
            >
              <UserRound size={13} /> Ver ficha da cliente em Clientes
            </button>
          </div>
        )}
      </Modal>

      <AppointmentForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        appointment={editing}
        defaultDate={selected}
      />

      <ReceiptModal
        open={!!receipt}
        onClose={() => setReceiptId(null)}
        appointment={receipt}
        client={receiptClient}
        serviceName={receiptService?.name ?? '—'}
        settings={settings}
      />
    </div>
  )
}
