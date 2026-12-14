import { useMemo, useState } from 'react'
import { Clock, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import type { Service, ServiceCategory } from '../types'
import { CATEGORY_LABEL } from '../types'
import { useApp } from '../store'
import ServiceForm from '../components/ServiceForm'
import { Card, EmptyState, PageHeader, cn } from '../components/ui'
import { currency } from '../lib/utils'

const ORDER: ServiceCategory[] = ['cilios', 'sobrancelhas', 'combo', 'outro']

export default function ServicosPage() {
  const { data, deleteService, updateService } = useApp()
  const { services, appointments } = data
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)

  const usage = useMemo(() => {
    const map: Record<string, number> = {}
    for (const a of appointments) {
      if (a.status === 'cancelado') continue
      map[a.serviceId] = (map[a.serviceId] ?? 0) + 1
    }
    return map
  }, [appointments])

  const grouped = useMemo(() => {
    const map = new Map<ServiceCategory, Service[]>()
    for (const s of services) {
      const list = map.get(s.category) ?? []
      list.push(s)
      map.set(s.category, list)
    }
    return map
  }, [services])

  const active = services.filter((s) => s.active)
  const avgPrice = active.length
    ? active.reduce((sum, s) => sum + s.price, 0) / active.length
    : 0

  const openNew = () => {
    setEditing(null)
    setFormOpen(true)
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Serviços"
        subtitle="Preços, duração e categorias do seu menu"
        action={
          <button onClick={openNew} className="btn-primary">
            <Plus size={17} /> Novo
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3.5">
          <div className="text-[11px] text-ink/50">Ativos</div>
          <div className="font-display text-xl text-ink">{active.length}</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-ink/50">Ticket médio</div>
          <div className="font-display text-xl text-ink">{currency(avgPrice)}</div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] text-ink/50">Categorias</div>
          <div className="font-display text-xl text-ink">{grouped.size}</div>
        </Card>
      </div>

      {services.length === 0 ? (
        <Card className="mt-4">
          <EmptyState
            icon={Sparkles}
            title="Nenhum serviço cadastrado"
            text="Adicione seus procedimentos com duração e valor para agilizar os agendamentos."
            action={
              <button onClick={openNew} className="btn-primary">
                <Plus size={16} /> Criar primeiro serviço
              </button>
            }
          />
        </Card>
      ) : (
        <div className="mt-5 space-y-5">
          {ORDER.filter((cat) => grouped.get(cat)?.length).map((cat) => (
            <section key={cat}>
              <div className="mb-2 flex items-center gap-2 px-1">
                <h2 className="font-display text-[17px] text-ink">{CATEGORY_LABEL[cat]}</h2>
                <span className="rounded-full bg-ink/[0.05] px-2 py-0.5 text-[10.5px] font-medium text-ink/50">
                  {grouped.get(cat)!.length}
                </span>
              </div>
              <div className="space-y-2">
                {grouped.get(cat)!.map((s) => (
                  <Card key={s.id} className={cn('p-4', !s.active && 'opacity-55')}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[14.5px] font-semibold text-ink">{s.name}</span>
                          {!s.active && (
                            <span className="chip bg-ink/[0.05] text-ink/45">inativo</span>
                          )}
                        </div>
                        {s.description && (
                          <p className="mt-0.5 text-[12px] leading-relaxed text-ink/50">
                            {s.description}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11.5px] text-ink/55">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} /> {s.durationMin} min
                          </span>
                          <span className="text-ink/25">•</span>
                          <span className="font-semibold text-ink">{currency(s.price)}</span>
                          {usage[s.id] ? (
                            <>
                              <span className="text-ink/25">•</span>
                              <span>{usage[s.id]}x usado</span>
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => {
                            setEditing(s)
                            setFormOpen(true)
                          }}
                          className="grid h-9 w-9 place-items-center rounded-full bg-ink/[0.04] text-ink/55 hover:bg-ink/10"
                          aria-label="Editar serviço"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Excluir o serviço "${s.name}"?`)) deleteService(s.id)
                          }}
                          className="grid h-9 w-9 place-items-center rounded-full bg-ink/[0.04] text-ink/40 hover:bg-red-50 hover:text-red-600"
                          aria-label="Excluir serviço"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-2.5">
                      <span className="text-[11.5px] text-ink/45">Aparece na página pública</span>
                      <button
                        onClick={() => updateService(s.id, { active: !s.active })}
                        className={cn(
                          'relative h-6 w-10 rounded-full transition',
                          s.active ? 'bg-emerald-500' : 'bg-ink/15',
                        )}
                        aria-label="Ativar/desativar serviço"
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition',
                            s.active ? 'left-[18px]' : 'left-0.5',
                          )}
                        />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <ServiceForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        service={editing}
      />
    </div>
  )
}
