import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { Client } from '../types'
import { useApp } from '../store'
import { formatPhone } from '../lib/utils'
import { Field, Modal } from './ui'

export default function ClientForm({
  open,
  onClose,
  client,
  onSaved,
}: {
  open: boolean
  onClose: () => void
  client?: Client | null
  onSaved?: (c: Client) => void
}) {
  const { addClient, updateClient } = useApp()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [birthday, setBirthday] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setName(client?.name ?? '')
    setPhone(client?.phone ?? '')
    setBirthday(client?.birthday ?? '')
    setNotes(client?.notes ?? '')
  }, [open, client?.id])

  const save = () => {
    if (!name.trim()) {
      setError('Informe o nome da cliente.')
      return
    }
    if (!phone.trim()) {
      setError('Informe o WhatsApp para contato.')
      return
    }
    const payload = {
      name: name.trim(),
      phone: formatPhone(phone),
      birthday: birthday || undefined,
      notes: notes.trim(),
    }
    if (client) {
      updateClient(client.id, payload)
      onSaved?.({ ...client, ...payload })
    } else {
      const created = addClient(payload)
      onSaved?.(created)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={client ? 'Editar cliente' : 'Nova cliente'}
      subtitle="Dados de contato e preferências"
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
        <Field label="Nome completo">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Maria Silva"
            autoFocus
          />
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="WhatsApp">
            <input
              className="input"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              placeholder="(11) 99999-9999"
            />
          </Field>
          <Field label="Aniversário">
            <input
              type="date"
              className="input"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Observações" hint="Preferências, alergias, histórico relevante…">
          <textarea
            className="input min-h-[92px] resize-y"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Opcional"
          />
        </Field>
        {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
      </div>
    </Modal>
  )
}
