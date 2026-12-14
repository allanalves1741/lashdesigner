import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Target,
  TrendingUp,
  Trash2,
  Wallet,
} from 'lucide-react'
import type { Transaction, TxType } from '../types'
import { useApp } from '../store'
import { navigate } from '../components/Layout'
import {
  Card,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  Progress,
  Segmented,
  Stat,
  cn,
} from '../components/ui'
import {
  addMonths,
  addDays,
  currency,
  fmtMonth,
  fromISO,
  monthKeysBack,
  monthRange,
  toISO,
  todayISO,
} from '../lib/utils'

type Filter = 'todos' | 'receitas' | 'despesas'

const INCOME_CATEGORIES = ['Atendimento extra', 'Vendas', 'Gorjeta', 'Outros']
const EXPENSE_CATEGORIES = ['Materiais', 'Estrutura', 'Marketing', 'Cursos', 'Impostos', 'Outros']

export default function FinanceiroPage() {
  const { data, addTransaction, deleteTransaction } = useApp()
  const { appointments, transactions, services, clients, settings } = data

  const [ym, setYm] = useState(todayISO().slice(0, 7))
  const [filter, setFilter] = useState<Filter>('todos')
  const [txOpen, setTxOpen] = useState(false)

  const [type, setType] = useState<TxType>('despesa')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [category, setCategory] = useState('Materiais')
  const [method, setMethod] = useState('Pix')
  const [error, setError] = useState('')

  const serviceById = useMemo(() => new Map(services.map((s) => [s.id, s])), [services])
  const clientById = useMemo(() => new Map(clients.map((c) => [c.id, c])), [clients])

  const { start, end } = monthRange(ym)
  const inMonth = (iso: string) => iso >= start && iso <= end

  const monthAppts = useMemo(
    () => appointments.filter((a) => a.status === 'concluido' && inMonth(a.date)),
    [appointments, start, end],
  )
  const monthTx = useMemo(
    () => transactions.filter((t) => inMonth(t.date)),
    [transactions, start, end],
  )

  const apptRevenue = monthAppts.reduce((s, a) => s + a.price, 0)
  const extraRevenue = monthTx
    .filter((t) => t.type === 'receita')
    .reduce((s, t) => s + t.amount, 0)
  const revenue = apptRevenue + extraRevenue
  const expenses = monthTx
    .filter((t) => t.type === 'despesa')
    .reduce((s, t) => s + t.amount, 0)
  const profit = revenue - expenses
  const ticket = monthAppts.length ? apptRevenue / monthAppts.length : 0
  const goalPct = settings.monthlyGoal > 0 ? (revenue / settings.monthlyGoal) * 100 : 0

  type Entry = {
    key: string
    date: string
    kind: 'atendimento' | 'receita' | 'despesa'
    title: string
    subtitle: string
    amount: number
    deletable?: string
  }

  const entries = useMemo<Entry[]>(() => {
    const list: Entry[] = []
    for (const a of monthAppts) {
      list.push({
        key: `a-${a.id}`,
        date: a.date,
        kind: 'atendimento',
        title: clientById.get(a.clientId)?.name ?? 'Cliente',
        subtitle: `${serviceById.get(a.serviceId)?.name ?? 'Serviço'}${a.paymentMethod ? ` · ${a.paymentMethod}` : ''}`,
        amount: a.price,
      })
    }
    for (const t of monthTx) {
      list.push({
        key: `t-${t.id}`,
        date: t.date,
        kind: t.type,
        title: t.description,
        subtitle: `${t.category}${t.method ? ` · ${t.method}` : ''}`,
        amount: t.amount,
        deletable: t.id,
      })
    }
    return list.sort((a, b) => (a.date === b.date ? a.key.localeCompare(b.key) : a.date < b.date ? 1 : -1))
  }, [monthAppts, monthTx, clientById, serviceById])

  const visible = entries.filter((e) => {
    if (filter === 'receitas') return e.kind !== 'despesa'
    if (filter === 'despesas') return e.kind === 'despesa'
    return true
  })

  const chartKeys = monthKeysBack(6, fromISO(`${ym}-01`))
  const chart = chartKeys.map((k) => {
    const r =
      appointments
        .filter((a) => a.status === 'concluido' && a.date.startsWith(k))
        .reduce((s, a) => s + a.price, 0) +
      transactions
        .filter((t) => t.type === 'receita' && t.date.startsWith(k))
        .reduce((s, t) => s + t.amount, 0)
    const d = transactions
      .filter((t) => t.type === 'despesa' && t.date.startsWith(k))
      .reduce((s, t) => s + t.amount, 0)
    return { key: k, revenue: r, expense: d }
  })
  const chartMax = Math.max(...chart.map((c) => Math.max(c.revenue, c.expense)), 1)

  const changeMonth = (delta: number) => {
    const d = addMonths(fromISO(`${ym}-01`), delta)
    setYm(toISO(d).slice(0, 7))
  }

  const openTx = (initial: TxType = 'despesa') => {
    setType(initial)
    setCategory(initial === 'despesa' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0])
    setDescription('')
    setAmount('')
    setDate(todayISO())
    setMethod('Pix')
    setError('')
    setTxOpen(true)
  }

  const saveTx = () => {
    if (!description.trim()) {
      setError('Descreva o lançamento.')
      return
    }
    if (!amount || Number(amount) <= 0) {
      setError('Informe um valor maior que zero.')
      return
    }
    addTransaction({
      type,
      description: description.trim(),
      amount: Number(amount),
      date,
      category,
      method,
    })
    setTxOpen(false)
  }

  const canGoNext = ym < todayISO().slice(0, 7)

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Financeiro"
        subtitle="Receitas, despesas e lucro do seu negócio"
        action={
          <button onClick={() => openTx('despesa')} className="btn-primary hidden sm:inline-flex">
            <Plus size={17} /> Lançamento
          </button>
        }
      />

      <div className="mb-4 flex items-center justify-between rounded-full bg-white p-1 shadow-card">
        <button
          onClick={() => changeMonth(-1)}
          className="grid h-9 w-9 place-items-center rounded-full text-ink/50 hover:bg-ink/5"
          aria-label="Mês anterior"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="text-[13.5px] font-medium first-letter:uppercase text-ink">{fmtMonth(ym)}</span>
        <button
          onClick={() => canGoNext && changeMonth(1)}
          disabled={!canGoNext}
          className="grid h-9 w-9 place-items-center rounded-full text-ink/50 hover:bg-ink/5 disabled:opacity-25"
          aria-label="Próximo mês"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Receitas" value={currency(revenue)} icon={ArrowUpRight} tone="emerald" />
        <Stat label="Despesas" value={currency(expenses)} icon={ArrowDownLeft} tone="amber" />
        <Stat
          label="Lucro"
          value={currency(profit)}
          icon={TrendingUp}
          tone="rose"
          hint={`Ticket médio ${currency(ticket)}`}
        />
      </div>

      <Card className="mt-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
            <Target size={16} className="text-rose-500" /> Meta do mês
          </div>
          <span className="text-[12px] text-ink/50">
            {currency(revenue)} de {currency(settings.monthlyGoal)}
          </span>
        </div>
        <Progress value={revenue} max={settings.monthlyGoal} className="mt-2.5" />
        <p className="mt-2 text-[11.5px] text-ink/50">
          {goalPct >= 100
            ? `🎉 Meta batida! ${Math.round(goalPct)}% do objetivo.`
            : `Faltam ${currency(Math.max(0, settings.monthlyGoal - revenue))} para bater a meta (${Math.round(goalPct)}%).`}
        </p>
      </Card>

      <Card className="mt-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-medium text-ink">Últimos 6 meses</h2>
          <div className="flex items-center gap-3 text-[10.5px] text-ink/50">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Receita
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-ink/20" /> Despesa
            </span>
          </div>
        </div>
        <div className="mt-4 flex h-32 items-end gap-2">
          {chart.map((c) => (
            <div key={c.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div className="flex h-full w-full items-end justify-center gap-1">
                <div
                  className="w-2.5 rounded-t-full bg-rose-400 transition-all"
                  style={{ height: `${Math.max(c.revenue ? 4 : 0, (c.revenue / chartMax) * 100)}%` }}
                  title={`Receita: ${currency(c.revenue)}`}
                />
                <div
                  className="w-2.5 rounded-t-full bg-ink/20 transition-all"
                  style={{ height: `${Math.max(c.expense ? 4 : 0, (c.expense / chartMax) * 100)}%` }}
                  title={`Despesa: ${currency(c.expense)}`}
                />
              </div>
              <span className="text-[9.5px] capitalize text-ink/45">
                {fromISO(`${c.key}-01`).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-3 mt-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl text-ink">Lançamentos</h2>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'todos', label: 'Tudo' },
            { value: 'receitas', label: 'Receitas' },
            { value: 'despesas', label: 'Despesas' },
          ]}
        />
      </div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wallet}
            title="Nada por aqui neste mês"
            text="Conclua atendimentos na agenda para gerar receita automática, ou adicione um lançamento manual."
            action={
              <button onClick={() => openTx('despesa')} className="btn-primary">
                <Plus size={16} /> Adicionar lançamento
              </button>
            }
          />
        </Card>
      ) : (
        <div className="space-y-1.5">
          {visible.map((e) => {
            const isExpense = e.kind === 'despesa'
            return (
              <Card key={e.key} className="flex items-center gap-3 p-3.5">
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-full',
                    isExpense ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600',
                  )}
                >
                  {isExpense ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13.5px] font-medium text-ink">{e.title}</span>
                    {e.kind === 'atendimento' && (
                      <span className="chip bg-rose-50 text-rose-600">Agenda</span>
                    )}
                  </div>
                  <div className="truncate text-[11.5px] text-ink/45">
                    {fromISO(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} ·{' '}
                    {e.subtitle}
                  </div>
                </div>
                <span
                  className={cn(
                    'shrink-0 text-[13.5px] font-semibold',
                    isExpense ? 'text-amber-700' : 'text-emerald-700',
                  )}
                >
                  {isExpense ? '−' : '+'}
                  {currency(e.amount)}
                </span>
                {e.deletable ? (
                  <button
                    onClick={() => {
                      if (confirm('Excluir este lançamento?')) deleteTransaction(e.deletable!)
                    }}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink/30 hover:bg-red-50 hover:text-red-600"
                    aria-label="Excluir lançamento"
                  >
                    <Trash2 size={14} />
                  </button>
                ) : (
                  <span className="w-8 shrink-0" />
                )}
              </Card>
            )
          })}
        </div>
      )}

      <p className="mt-4 px-1 text-[11.5px] leading-relaxed text-ink/40">
        Atendimentos com status “Concluído” entram automaticamente como receita. Lançamentos manuais
        servem para vendas, extras e despesas.
      </p>

      <div className="mt-4 flex gap-2">
        <button onClick={() => openTx('receita')} className="btn-outline flex-1">
          <ArrowUpRight size={16} className="text-emerald-600" /> Receita extra
        </button>
        <button onClick={() => openTx('despesa')} className="btn-outline flex-1">
          <ArrowDownLeft size={16} className="text-amber-600" /> Despesa
        </button>
        <button
          onClick={() => navigate('/relatorios')}
          className="btn-outline flex-1 text-[12.5px]"
        >
          Relatórios
        </button>
      </div>

      <Modal
        open={txOpen}
        onClose={() => setTxOpen(false)}
        title="Novo lançamento"
        subtitle="Receita extra ou despesa"
        footer={
          <div className="flex gap-2">
            <button className="btn-outline flex-1" onClick={() => setTxOpen(false)}>
              Cancelar
            </button>
            <button className="btn-primary flex-[1.4]" onClick={saveTx}>
              Salvar
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-ink/[0.04] p-1">
            {(
              [
                { value: 'receita', label: 'Receita' },
                { value: 'despesa', label: 'Despesa' },
              ] as { value: TxType; label: string }[]
            ).map((t) => (
              <button
                key={t.value}
                onClick={() => {
                  setType(t.value)
                  setCategory(t.value === 'despesa' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0])
                }}
                className={cn(
                  'rounded-xl py-2 text-[13px] font-medium transition',
                  type === t.value ? 'bg-white text-ink shadow-sm' : 'text-ink/55',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          <Field label="Descrição">
            <input
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={type === 'despesa' ? 'Ex.: Cola para cílios' : 'Ex.: Venda de sérum'}
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Valor (R$)">
              <input
                type="number"
                min={0}
                step={0.01}
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
              />
            </Field>
            <Field label="Data">
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Categoria" as="div">
            <div className="flex flex-wrap gap-1.5">
              {(type === 'despesa' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-medium transition',
                    category === c
                      ? 'bg-ink text-white'
                      : 'bg-white text-ink/60 ring-1 ring-black/5',
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Forma de pagamento" as="div">
            <div className="flex flex-wrap gap-1.5">
              {['Pix', 'Dinheiro', 'Cartão', 'Transferência'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-medium transition',
                    method === m ? 'bg-ink text-white' : 'bg-white text-ink/60 ring-1 ring-black/5',
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </Field>

          {error && (
            <p className="rounded-2xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>
          )}
        </div>
      </Modal>
    </div>
  )
}
