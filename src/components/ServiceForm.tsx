import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { Service, ServiceCategory } from '../types'
import { CATEGORY_LABEL } from '../types'
import { useApp } from '../store'
import { Field, Modal } from './ui'

const CATEGORIES: ServiceCategory[] = ['cilios', 'sobrancelhas', 'combo', 'outro']

export default function ServiceForm({
  open,
  onClose,
  service,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  service?: Service | null
  onSaved?: (s: Service) => void
}) {
  const { addService, updateService } = useApp()
  const [name, setName] = useState('')
  const [category, setCategory] = useState<ServiceCategory>('cilios')
  const [durationMin, setDurationMin] = useState(60)
  const [price, setPrice] = useState(0)
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setName(service?.name ?? '')
    setCategory(service?.category ?? 'cilios')
    setDurationMin(service?.durationMin ?? 60)
    setPrice(service?.price ?? 0)
    setDescription(service?.description ?? '')
  }, [open, service?.id])

  const save = () => {
    if (!name.trim()) {
      setError('Informe o nome do serviço.')
      return
    }
    if (!durationMin || durationMin < 5) {
      setError('Informe a duração em minutos.')
      return
    }
    const payload = {
      name: name.trim(),
      category,
      durationMin: Number(durationMin),
      price: Number(price) || 0,
      description: description.trim(),
    }
    if (service) {
      updateService(service.id, payload)
      onSaved?.({ ...service, ...payload })
    } else {
      const created = addService(payload)
      onSaved?.(created)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={service ? 'Editar serviço' : 'Novo serviço'}
      subtitle="Aparece na sua agenda e na página de agendamento"
      footer={
        <div className="flex gap-2">
          <button className="btn-outline flex-1" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary flex-[1.4]" onClick={save}>
            <Check size={17} />
            Salvar
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <Field label="Nome do serviço">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Volume Brasileiro"
            autoFocus
          />
        </Field>

        <Field label="Categoria" as="div">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={
                  'rounded-full px-3 py-1.5 text-[12px] font-medium transition ' +
                  (category === c
                    ? 'bg-ink text-white'
                    : 'bg-white text-ink/60 ring-1 ring-black/5 hover:text-ink')
                }
              >
                {CATEGORY_LABEL[c]}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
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

        <Field label="Descrição" hint="Opcional — aparece na página de agendamento.">
          <textarea
            className="input min-h-[84px] resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detalhes do procedimento"
          />
        </Field>

        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
      </div>
    </Modal>
  )
}
