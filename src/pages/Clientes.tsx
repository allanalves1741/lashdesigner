import { useMemo, useState } from 'react'
import {
  Cake,
  CalendarPlus,
  Gift,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import type { Appointment, Client, ID } from '../types'
import { useApp } from '../store'
import ClientForm from '../components/ClientForm'
import AppointmentForm from '../components/AppointmentForm'
import {
  Avatar,
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  StatusBadge,
  cn,
} from '../components/ui'
import {
  applyTemplate,
  birthdayInMonth,
  currency,
  fmtDateFull,
  fmtShortDate,
  fromISO,
  monthKey,
  todayISO,
  waLink,
} from '../lib/utils'

type Filter = 'all' | 'birthday' | 'winback'

export default function ClientesPage() {
  const { data, deleteClient, updateClient } = useApp()
  const { clients, appointments, services, settings } = data

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [detailId, setDetailId] = useState<ID | null>(null)
  const [apptOpen, setApptOpen] = useState(false)

  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services])

  const stats = useMemo(() => {
    const map = new Map<
      string,
      { visits: number; spent: number; last?: string; next?: string }
    >()
    const today = todayISO()
    for (const a of appointments) {
      if (a.status === 'cancelado') continue
      const entry = map.get(a.clientId) ?? { visits: 0, spent: 0 }
      if (a.status === 'concluido') {
        entry.visits += 1
        entry.spent += a.price
        if (!entry.last || a.date > entry.last) entry.last = a.date
      }
      if (a.date >= today && (!entry.next || a.date < entry.next)) entry.next = a.date
      map.set(a.clientId, entry)
    }
    return map
  }, [appointments])

  const filtered = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
    const ym = monthKey(todayISO())
    const today = fromISO(todayISO()).getTime()

    return clients
      .filter((c) => {
        if (q) {
          const hay = `${c.name} ${c.phone}`
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
          if (!hay.includes(q)) return false
        }
        if (filter === 'birthday') return birthdayInMonth(c.birthday, ym)
        if (filter === 'winback') {
          const last = stats.get(c.id)?.last
          if (!last) return true
          const days = Math.floor((today - fromISO(last).getTime()) / 86400000)
          return days >= 45
        }
        return true
      })
      .sort((a, b) => {
        const da = stats.get(a.id)?.next ?? '9999'
        const db = stats.get(b.id)?.next ?? '9999'
        if (da !== db) return da < db ? -1 : 1
        return a.name.localeCompare(b.name, 'pt-BR')
      })
  }, [clients, query, filter, stats])

  const detail = detailId ? clients.find((c) => c.id === detailId) ?? null : null
  const detailStats = detail ? stats.get(detail.id) : undefined
  const detailHistory = useMemo(() => {
    if (!detail) return []
    return appointments
      .filter((a) => a.clientId === detail.id)
      .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
      .slice(0, 8)
  }, [appointments, detail])

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const sendRebooking = (client: Client) => {
    const lastAppt = appointments
      .filter((a) => a.clientId === client.id && a.status === 'concluido')
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0]
    const service = lastAppt ? serviceById.get(lastAppt.serviceId) : undefined
    const message = applyTemplate(settings.templates.rebooking, {
      nome: client.name.split(' ')[0],
      servico: service?.name ?? 'sua manutenção',
      data: '',
      hora: '',
      valor: '',
      negocio: settings.businessName,
    })
    window.open(waLink(client.phone, message), '_blank')
  }

  const birthdayCount = clients.filter((c) =>
    birthdayInMonth(c.birthday, monthKey(todayISO())),
  ).length

  const loyaltyGoal = settings.loyaltyGoal || 10
  const completedCount = detailStats?.visits ?? 0
  const stamps = completedCount % loyaltyGoal
  const reached = completedCount > 0 && stamps === 0

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Clientes"
        subtitle={`${clients.length} cadastradas · ${birthdayCount} aniversariante(s) este mês`}
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus size={17} /> Nova
          </button>
        }
      />

      <div className="relative">
        <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
        <input
          className="input pl-11"
          placeholder="Buscar por nome ou telefone"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {(
          [
            { key: 'all', label: 'Todas' },
            { key: 'birthday', label: `Aniversariantes (${birthdayCount})` },
            { key: 'winback', label: 'Para reativar' },
          ] as { key: Filter; label: string }[]
        ).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-[12px] font-medium transition',
              filter === f.key
                ? 'bg-ink text-white'
                : 'bg-white text-ink/60 ring-1 ring-black/5',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={Users}
              title="Nenhuma cliente encontrada"
              text="Cadastre suas clientes para acompanhar histórico, fidelidade e aniversários."
              action={
                <button onClick={openNew} className="btn-primary">
                  <Plus size={16} /> Cadastrar cliente
                </button>
              }
            />
          </Card>
        ) : (
          filtered.map((c) => {
            const s = stats.get(c.id)
            const isBirthday = birthdayInMonth(c.birthday, monthKey(todayISO()))
            return (
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                onClick={() => setDetailId(c.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setDetailId(c.id)
                }}
                className="card flex w-full cursor-pointer items-center gap-3 p-3.5 text-left transition hover:shadow-lift"
              >
                <Avatar name={c.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[14px] font-semibold text-ink">{c.name}</span>
                    {isBirthday && <Cake size={14} className="shrink-0 text-rose-500" />}
                  </div>
                  <div className="truncate text-[12px] text-ink/50">
                    {c.phone}
                    {s?.last ? ` · última visita ${fmtShortDate(s.last)}` : ' · sem visitas'}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {s?.next && (
                      <span className="chip bg-emerald-50 text-emerald-700">
                        Próx. {fmtShortDate(s.next)}
                      </span>
                    )}
                    {s && s.visits > 0 && (
                      <span className="chip bg-ink/[0.04] text-ink/55">
                        {s.visits} visita{s.visits > 1 ? 's' : ''} · {currency(s.spent)}
                      </span>
                    )}
                  </div>
                </div>
                {isBirthday && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      const msg = applyTemplate(settings.templates.birthday, {
                        nome: c.name.split(' ')[0],
                        servico: 'procedimento',
                        data: '',
                        hora: '',
                        valor: '',
                        negocio: settings.businessName,
                      })
                      window.open(waLink(c.phone, msg), '_blank')
                    }}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600"
                    aria-label="Enviar mensagem de aniversário"
                  >
                    <Gift size={16} />
                  </button>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Ficha da cliente */}
      <Modal
        open={!!detail}
        onClose={() => setDetailId(null)}
        title={detail?.name ?? 'Cliente'}
        subtitle={detail?.phone}
        footer={
          detail ? (
            <div className="flex gap-2">
              <button
                className="btn-outline flex-1"
                onClick={() => {
                  setEditing(detail)
                  setFormOpen(true)
                }}
              >
                <Pencil size={15} /> Editar
              </button>
              <button
                className="btn-primary flex-[1.3]"
                onClick={() => setApptOpen(true)}
              >
                <CalendarPlus size={15} /> Agendar
              </button>
            </div>
          ) : null
        }
      >
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={detail.name} size="lg" />
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold text-ink">{detail.name}</div>
                <div className="text-[12.5px] text-ink/50">{detail.phone}</div>
                {detail.birthday && (
                  <div className="mt-0.5 text-[12px] text-ink/45">
                    Aniversário: {fromISO(detail.birthday).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white p-3 text-center shadow-card">
                <div className="font-display text-xl text-ink">{detailStats?.visits ?? 0}</div>
                <div className="text-[10.5px] text-ink/50">visitas</div>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-card">
                <div className="font-display text-xl text-ink">{currency(detailStats?.spent ?? 0)}</div>
                <div className="text-[10.5px] text-ink/50">total gasto</div>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-card">
                <div className="font-display text-xl text-ink">
                  {detailStats?.last ? fmtShortDate(detailStats.last) : '—'}
                </div>
                <div className="text-[10.5px] text-ink/50">última visita</div>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
                  <Gift size={15} className="text-rose-500" /> Cartão fidelidade
                </div>
                <span className="text-[11.5px] text-ink/50">
                  {completedCount} atendimento{completedCount === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-3 flex gap-1.5">
                {Array.from({ length: loyaltyGoal }).map((_, i) => {
                  const filled = reached || i < stamps
                  return (
                    <span
                      key={i}
                      className={cn(
                        'grid h-7 flex-1 place-items-center rounded-lg text-[10px] font-semibold transition',
                        filled ? 'bg-rose-500 text-white' : 'bg-ink/[0.05] text-ink/30',
                      )}
                    >
                      {filled ? '✓' : i + 1}
                    </span>
                  )
                })}
              </div>
              <p className="mt-2 text-[11.5px] text-ink/50">
                {reached
                  ? '🎁 Cartão completo! Ofereça o brinde de fidelidade.'
                  : `Faltam ${loyaltyGoal - stamps} atendimento(s) para fechar o cartão.`}
              </p>
            </div>

            <div className="flex gap-2">
              <a
                href={waLink(detail.phone, `Oi, ${detail.name.split(' ')[0]}! 💕`)}
                target="_blank"
                rel="noreferrer"
                className="btn-outline flex-1 text-emerald-700"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
              <a href={`tel:${detail.phone.replace(/\D/g, '')}`} className="btn-outline flex-1">
                <Phone size={15} /> Ligar
              </a>
            </div>

            {detail.notes && (
              <Field label="Observações">
                <div className="rounded-2xl bg-white p-3.5 text-[13px] leading-relaxed text-ink/70 shadow-card">
                  {detail.notes}
                </div>
              </Field>
            )}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[13px] font-medium text-ink/70">Histórico</span>
                <span className="text-[11.5px] text-ink/40">{detailHistory.length} registro(s)</span>
              </div>
              <div className="space-y-1.5">
                {detailHistory.length === 0 && (
                  <p className="rounded-2xl bg-white p-3 text-[12.5px] text-ink/45 shadow-card">
                    Nenhum atendimento registrado ainda.
                  </p>
                )}
                {detailHistory.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-card"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium text-ink">
                        {serviceById.get(a.serviceId)?.name}
                      </div>
                      <div className="text-[11px] text-ink/45">
                        {fmtDateFull(a.date)} · {a.start}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-[12px] font-semibold text-ink">{currency(a.price)}</span>
                      <StatusBadge status={a.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className="btn-ghost flex-1 text-[12.5px]" onClick={() => sendRebooking(detail)}>
                <MessageCircle size={14} /> Convidar para voltar
              </button>
              <button
                className="btn-ghost text-[12.5px] text-rose-800"
                onClick={() => updateClient(detail.id, { active: !detail.active })}
              >
                {detail.active ? 'Marcar inativa' : 'Reativar'}
              </button>
              <button
                className="btn-ghost text-[12.5px] text-red-600"
                onClick={() => {
                  if (confirm('Excluir esta cliente e todo o histórico dela?')) {
                    deleteClient(detail.id)
                    setDetailId(null)
                  }
                }}
              >
                <Trash2 size={14} /> Excluir
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ClientForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        client={editing}
        onSaved={(c) => setDetailId(c.id)}
      />

      <AppointmentForm
        open={apptOpen}
        onClose={() => setApptOpen(false)}
        defaultDate={todayISO()}
        defaultClientId={detail?.id}
      />
    </div>
  )
}
