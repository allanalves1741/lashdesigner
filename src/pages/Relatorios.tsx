import { useMemo, useState } from 'react'
import {
  BarChart3,
  CalendarCheck,
  Cake,
  Download,
  MessageCircle,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import type { Appointment, Client } from '../types'
import { STATUS_LABEL } from '../types'
import { useApp } from '../store'
import { Card, EmptyState, PageHeader, Progress, Segmented, Stat, cn } from '../components/ui'
import {
  addDays,
  applyTemplate,
  birthdayInMonth,
  currency,
  download,
  fmtDateFull,
  fromISO,
  monthKey,
  monthRange,
  safeFile,
  toCSV,
  todayISO,
  waLink,
} from '../lib/utils'

type Period = 'month' | 'last' | '30' | 'year'

export default function RelatoriosPage() {
  const { data } = useApp()
  const { appointments, clients, services, settings } = data
  const [period, setPeriod] = useState<Period>('month')

  const today = todayISO()

  const { start, end, label } = useMemo(() => {
    if (period === 'month') {
      const ym = monthKey(today)
      const r = monthRange(ym)
      return { ...r, label: 'Este mês' }
    }
    if (period === 'last') {
      const d = fromISO(`${monthKey(today)}-01`)
      d.setMonth(d.getMonth() - 1)
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const r = monthRange(ym)
      return { ...r, label: 'Mês passado' }
    }
    if (period === '30') {
      return { start: addDays(new Date(), -29).toISOString().slice(0, 10), end: today, label: 'Últimos 30 dias' }
    }
    const y = new Date().getFullYear()
    return { start: `${y}-01-01`, end: `${y}-12-31`, label: `Ano ${y}` }
  }, [period, today])

  const inRange = (iso: string) => iso >= start && iso <= end
  const periodAppts = useMemo(
    () => appointments.filter((a) => inRange(a.date)),
    [appointments, start, end],
  )
  const concluded = periodAppts.filter((a) => a.status === 'concluido')
  const noShows = periodAppts.filter((a) => a.status === 'faltou')
  const scheduled = periodAppts.filter((a) => a.status !== 'cancelado')

  const revenue = concluded.reduce((s, a) => s + a.price, 0)
  const ticket = concluded.length ? revenue / concluded.length : 0
  const noShowRate = concluded.length + noShows.length > 0
    ? (noShows.length / (concluded.length + noShows.length)) * 100
    : 0

  const newClients = clients.filter((c) => inRange(c.createdAt.slice(0, 10))).length

  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services])
  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients])

  const topServices = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>()
    for (const a of concluded) {
      const e = map.get(a.serviceId) ?? { count: 0, revenue: 0 }
      e.count += 1
      e.revenue += a.price
      map.set(a.serviceId, e)
    }
    return [...map.entries()]
      .map(([id, v]) => ({ id, name: serviceById.get(id)?.name ?? 'Serviço', ...v }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  }, [concluded, serviceById])

  const topClients = useMemo(() => {
    const map = new Map<string, { visits: number; spent: number; name: string }>()
    for (const a of concluded) {
      const e = map.get(a.clientId) ?? {
        visits: 0,
        spent: 0,
        name: clientById.get(a.clientId)?.name ?? 'Cliente',
      }
      e.visits += 1
      e.spent += a.price
      map.set(a.clientId, e)
    }
    return [...map.entries()]
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 5)
  }, [concluded, clientById])

  const statusBreakdown = useMemo(() => {
    const statuses = ['concluido', 'confirmado', 'agendado', 'faltou', 'cancelado'] as const
    return statuses.map((s) => ({
      status: s,
      count: periodAppts.filter((a) => a.status === s).length,
    }))
  }, [periodAppts])

  const peakHours = useMemo(() => {
    const map = new Map<number, number>()
    for (const a of scheduled) {
      const h = Number(a.start.split(':')[0])
      map.set(h, (map.get(h) ?? 0) + 1)
    }
    const hours: number[] = []
    for (let h = 8; h <= 20; h++) if (map.get(h)) hours.push(h)
    const max = Math.max(...hours.map((h) => map.get(h) ?? 0), 1)
    return { hours, map, max }
  }, [scheduled])

  const occupancy = useMemo(() => {
    const availableMin = (() => {
      let total = 0
      for (let d = fromISO(start); d <= fromISO(end); d = addDays(d, 1)) {
        if (settings.workDays.includes(d.getDay())) {
          const [sh, sm] = settings.workStart.split(':').map(Number)
          const [eh, em] = settings.workEnd.split(':').map(Number)
          total += eh * 60 + em - (sh * 60 + sm)
        }
      }
      return total
    })()
    const booked = scheduled.reduce((s, a) => s + a.durationMin, 0)
    return availableMin > 0 ? Math.min(100, (booked / availableMin) * 100) : 0
  }, [scheduled, start, end, settings])

  const birthdays = clients.filter((c) => birthdayInMonth(c.birthday, monthKey(today)))

  const winback = useMemo(() => {
    const now = fromISO(today).getTime()
    return clients
      .map((c) => {
        const last = appointments
          .filter((a) => a.clientId === c.id && a.status === 'concluido')
          .sort((a, b) => (a.date < b.date ? 1 : -1))[0]
        if (!last) return null
        const days = Math.floor((now - fromISO(last.date).getTime()) / 86400000)
        return days >= 45 ? { client: c, days, last } : null
      })
      .filter((v): v is { client: Client; days: number; last: Appointment } => v !== null)
      .sort((a, b) => b.days - a.days)
      .slice(0, 5)
  }, [clients, appointments, today])

  const sendMessage = (client: Client, kind: 'birthday' | 'rebooking', appt?: Appointment) => {
    const service = appt ? serviceById.get(appt.serviceId) : services[0]
    const message = applyTemplate(settings.templates[kind], {
      nome: client.name.split(' ')[0],
      servico: service?.name ?? 'seu procedimento',
      data: '',
      hora: '',
      valor: '',
      negocio: settings.businessName,
    })
    window.open(waLink(client.phone, message), '_blank')
  }

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['Data', 'Hora', 'Cliente', 'Telefone', 'Serviço', 'Duração (min)', 'Valor', 'Status', 'Pagamento', 'Origem'],
      ...periodAppts
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .map((a) => {
          const c = clientById.get(a.clientId)
          return [
            a.date,
            a.start,
            c?.name ?? '',
            c?.phone ?? '',
            serviceById.get(a.serviceId)?.name ?? '',
            a.durationMin,
            a.price.toFixed(2).replace('.', ','),
            STATUS_LABEL[a.status],
            a.paymentMethod ?? '',
            a.source,
          ]
        }),
    ]
    download(`agendamentos-${safeFile(label)}.csv`, toCSV(rows), 'text/csv;charset=utf-8')
  }

  const exportClients = () => {
    const rows: (string | number)[][] = [
      ['Nome', 'Telefone', 'Aniversário', 'Visitas', 'Total gasto', 'Observações'],
      ...clients.map((c) => {
        const done = appointments.filter((a) => a.clientId === c.id && a.status === 'concluido')
        return [
          c.name,
          c.phone,
          c.birthday ?? '',
          done.length,
          done.reduce((s, a) => s + a.price, 0).toFixed(2).replace('.', ','),
          c.notes ?? '',
        ]
      }),
    ]
    download('clientes.csv', toCSV(rows), 'text/csv;charset=utf-8')
  }

  return (
    <div className="animate-fade-up">
      <PageHeader title="Relatórios" subtitle="Entenda seu negócio e cresça com dados" />

      <Segmented
        value={period}
        onChange={setPeriod}
        className="mb-4"
        options={[
          { value: 'month', label: 'Este mês' },
          { value: 'last', label: 'Mês passado' },
          { value: '30', label: '30 dias' },
          { value: 'year', label: 'Ano' },
        ]}
      />

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Atendimentos" value={String(concluded.length)} icon={CalendarCheck} />
        <Stat label="Receita" value={currency(revenue)} icon={TrendingUp} tone="rose" />
        <Stat label="Ticket médio" value={currency(ticket)} icon={Sparkles} />
        <Stat label="Novas clientes" value={String(newClients)} icon={UserPlus} />
        <Stat label="Faltas" value={`${noShowRate.toFixed(0)}%`} icon={Users} />
        <Stat label="Ocupação" value={`${occupancy.toFixed(0)}%`} icon={BarChart3} />
      </div>

      <Card className="mt-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-medium text-ink">Ocupação da agenda</h2>
          <span className="text-[12px] text-ink/50">
            {Math.round(scheduled.reduce((s, a) => s + a.durationMin, 0) / 60)}h agendadas
          </span>
        </div>
        <Progress value={occupancy} max={100} className="mt-2.5" />
        <p className="mt-2 text-[11.5px] text-ink/50">
          Considera seus dias e horários de funcionamento em “Mais”.
        </p>
      </Card>

      {periodAppts.length === 0 ? (
        <Card className="mt-4">
          <EmptyState
            icon={BarChart3}
            title="Sem dados nesse período"
            text="Escolha outro período ou registre atendimentos concluídos na agenda."
          />
        </Card>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Card className="p-4">
              <h2 className="text-[13px] font-medium text-ink">Serviços mais vendidos</h2>
              <div className="mt-3 space-y-3">
                {topServices.length === 0 && (
                  <p className="text-[12.5px] text-ink/45">Nenhum atendimento concluído.</p>
                )}
                {topServices.map((s) => (
                  <div key={s.id}>
                    <div className="flex items-center justify-between gap-2 text-[12.5px]">
                      <span className="truncate text-ink/75">{s.name}</span>
                      <span className="shrink-0 font-semibold text-ink">{currency(s.revenue)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <Progress value={s.revenue} max={topServices[0]?.revenue || 1} className="h-1.5" />
                      <span className="w-10 shrink-0 text-right text-[10.5px] text-ink/40">
                        {s.count}x
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4">
              <h2 className="text-[13px] font-medium text-ink">Clientes que mais gastam</h2>
              <div className="mt-2 space-y-1.5">
                {topClients.length === 0 && (
                  <p className="text-[12.5px] text-ink/45">Nenhum atendimento concluído.</p>
                )}
                {topClients.map((c, i) => (
                  <div key={c.id} className="flex items-center gap-2.5 rounded-xl px-1 py-1.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rose-50 text-[11px] font-semibold text-rose-600">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink/75">{c.name}</span>
                    <span className="shrink-0 text-[11px] text-ink/40">{c.visits}x</span>
                    <span className="shrink-0 text-[12.5px] font-semibold text-ink">
                      {currency(c.spent)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="mt-4 p-4">
            <h2 className="text-[13px] font-medium text-ink">Status dos agendamentos</h2>
            <div className="mt-3 space-y-2">
              {statusBreakdown.map((s) => (
                <div key={s.status} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-[11.5px] text-ink/55">{STATUS_LABEL[s.status]}</span>
                  <Progress value={s.count} max={periodAppts.length || 1} className="h-2" />
                  <span className="w-8 shrink-0 text-right text-[11.5px] font-medium text-ink/60">
                    {s.count}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {peakHours.hours.length > 0 && (
            <Card className="mt-4 p-4">
              <h2 className="text-[13px] font-medium text-ink">Horários de pico</h2>
              <div className="mt-3 flex items-end gap-1.5" style={{ height: 88 }}>
                {peakHours.hours.map((h) => {
                  const count = peakHours.map.get(h) ?? 0
                  return (
                    <div key={h} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                      <div
                        className={cn(
                          'w-full max-w-[22px] rounded-t-lg',
                          count === peakHours.max ? 'bg-rose-500' : 'bg-rose-200',
                        )}
                        style={{ height: `${Math.max(6, (count / peakHours.max) * 100)}%` }}
                        title={`${h}h — ${count} atendimento(s)`}
                      />
                      <span className="text-[9px] text-ink/40">{h}h</span>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </>
      )}

      {birthdays.length > 0 && (
        <Card className="mt-4 p-4">
          <div className="flex items-center gap-1.5">
            <Cake size={16} className="text-rose-500" />
            <h2 className="text-[13px] font-medium text-ink">Aniversariantes do mês</h2>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10.5px] font-semibold text-rose-600">
              {birthdays.length}
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {birthdays.map((c) => (
              <div key={c.id} className="flex items-center gap-2 rounded-xl px-1 py-1.5">
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink/75">{c.name}</span>
                <span className="shrink-0 text-[11px] text-ink/40">
                  {fromISO(c.birthday!).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </span>
                <button
                  onClick={() => sendMessage(c, 'birthday')}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
                  aria-label="Enviar mensagem de aniversário"
                >
                  <MessageCircle size={14} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {winback.length > 0 && (
        <Card className="mt-4 p-4">
          <div className="flex items-center gap-1.5">
            <Users size={16} className="text-amber-500" />
            <h2 className="text-[13px] font-medium text-ink">Clientes para reativar</h2>
          </div>
          <div className="mt-2 space-y-1.5">
            {winback.map(({ client, days, last }) => (
              <div key={client.id} className="flex items-center gap-2 rounded-xl px-1 py-1.5">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] text-ink/75">{client.name}</div>
                  <div className="text-[10.5px] text-ink/40">
                    Última visita {fmtDateFull(last.date)} · {days} dias
                  </div>
                </div>
                <button
                  onClick={() => sendMessage(client, 'rebooking', last)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100"
                  aria-label="Convidar para voltar"
                >
                  <MessageCircle size={14} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="mt-4 p-4">
        <h2 className="text-[13px] font-medium text-ink">Exportar dados</h2>
        <p className="mt-1 text-[11.5px] text-ink/50">Abra no Excel ou Google Planilhas.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button onClick={exportCsv} className="btn-outline text-[12px]">
            <Download size={14} /> Agendamentos (CSV)
          </button>
          <button onClick={exportClients} className="btn-outline text-[12px]">
            <Download size={14} /> Clientes (CSV)
          </button>
        </div>
      </Card>
    </div>
  )
}
