import { useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  Database,
  Download,
  ExternalLink,
  Link2,
  MessageSquare,
  RefreshCw,
  Share2,
  Smartphone,
  Sparkles,
  Store,
  Target,
  Trash2,
  Upload,
  Clock,
} from 'lucide-react'
import type { MessageTemplates, Settings } from '../types'
import { WEEKDAYS_LONG } from '../types'
import { useApp } from '../store'
import { Card, Field, PageHeader, cn } from '../components/ui'
import { appBaseUrl, currency, download, safeFile, toCSV, todayISO } from '../lib/utils'

const TEMPLATE_META: { key: keyof MessageTemplates; label: string; hint: string }[] = [
  { key: 'confirm', label: 'Confirmação de horário', hint: 'Enviada quando o horário é confirmado.' },
  { key: 'reminder', label: 'Lembrete', hint: 'Envie 1 dia antes do atendimento.' },
  { key: 'birthday', label: 'Aniversário', hint: 'Mimo e desconto de aniversário.' },
  { key: 'aftercare', label: 'Pós-atendimento', hint: 'Cuidados e acompanhamento.' },
  { key: 'rebooking', label: 'Reativação', hint: 'Para clientes que não voltam há um tempo.' },
]

export default function MaisPage() {
  const { data, updateSettings, exportData, importData, resetData } = useApp()
  const { settings, appointments, clients, services } = data
  const [copied, setCopied] = useState(false)
  const [importMsg, setImportMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const bookingUrl = `${appBaseUrl()}#/agendar`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      prompt('Copie o link da sua página de agendamento:', bookingUrl)
    }
  }

  const updateTemplate = (key: keyof MessageTemplates, value: string) => {
    updateSettings({ templates: { ...settings.templates, [key]: value } })
  }

  const toggleDay = (day: number) => {
    const next = settings.workDays.includes(day)
      ? settings.workDays.filter((d) => d !== day)
      : [...settings.workDays, day].sort()
    updateSettings({ workDays: next })
  }

  const handleImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importData(String(reader.result ?? ''))
      setImportMsg(ok ? 'Backup restaurado com sucesso! ✅' : 'Arquivo inválido. Verifique o backup. ❌')
      setTimeout(() => setImportMsg(''), 4000)
    }
    reader.readAsText(file)
  }

  const exportBackup = () => {
    download(
      `backup-lash-studio-${todayISO()}.json`,
      exportData(),
      'application/json;charset=utf-8',
    )
  }

  const exportAll = () => {
    const rows: (string | number)[][] = [
      ['Tipo', 'Data', 'Cliente', 'Serviço', 'Valor', 'Status'],
      ...appointments.map((a) => {
        const c = clients.find((x) => x.id === a.clientId)
        const s = services.find((x) => x.id === a.serviceId)
        return ['Atendimento', a.date, c?.name ?? '', s?.name ?? '', a.price, a.status]
      }),
    ]
    download(`agendamentos-${safeFile(settings.businessName)}.csv`, toCSV(rows), 'text/csv;charset=utf-8')
  }

  const shareWhatsApp = () => {
    const message = `Oi! 💕 Agende seu horário comigo pelo link:\n${bookingUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank')
  }

  return (
    <div className="animate-fade-up">
      <PageHeader title="Mais" subtitle="Ajustes do seu espaço e dos seus dados" />

      {/* Página pública */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-rose-600 to-rose-900 p-5 text-white">
          <div className="flex items-center gap-1.5 text-[12px] font-medium text-white/75">
            <Link2 size={14} /> Página pública de agendamento
          </div>
          <p className="mt-1.5 font-display text-lg leading-snug">
            Compartilhe o link e receba pedidos de horário.
          </p>
          <div className="mt-3 rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur">
            <p className="truncate text-[11.5px] text-white/85">{bookingUrl}</p>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={copyLink}
              className="btn flex-1 bg-white py-2.5 text-[12.5px] text-rose-800"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copiado!' : 'Copiar link'}
            </button>
            <button
              onClick={shareWhatsApp}
              className="btn flex-1 bg-white/15 py-2.5 text-[12.5px] text-white ring-1 ring-white/25"
            >
              <Share2 size={15} /> Compartilhar
            </button>
            <a
              href="#/agendar"
              className="btn grid w-11 place-items-center bg-white/15 text-white ring-1 ring-white/25"
              aria-label="Abrir página"
            >
              <ExternalLink size={16} />
            </a>
          </div>
        </div>
        <div className="space-y-2 p-4 text-[12px] leading-relaxed text-ink/55">
          <p>
            <strong className="text-ink/80">Como funciona:</strong> a cliente escolhe serviço, dia e
            horário, e o pedido chega no seu WhatsApp com tudo preenchido. Você confirma e cadastra
            na agenda.
          </p>
          <p className="flex items-start gap-1.5">
            <Smartphone size={14} className="mt-0.5 shrink-0 text-rose-500" />
            Dica: coloque o link na bio do Instagram e nos stories.
          </p>
        </div>
      </Card>

      {/* Perfil */}
      <Card className="mt-4 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Store size={16} />
          </span>
          <h2 className="text-[14px] font-semibold text-ink">Perfil do negócio</h2>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Nome do estúdio">
              <input
                className="input"
                value={settings.businessName}
                onChange={(e) => updateSettings({ businessName: e.target.value })}
              />
            </Field>
            <Field label="Seu nome">
              <input
                className="input"
                value={settings.proName}
                onChange={(e) => updateSettings({ proName: e.target.value })}
              />
            </Field>
            <Field label="WhatsApp (recebe os pedidos)">
              <input
                className="input"
                inputMode="tel"
                value={settings.phone}
                onChange={(e) => updateSettings({ phone: e.target.value })}
                placeholder="(11) 99999-9999"
              />
            </Field>
            <Field label="Instagram">
              <input
                className="input"
                value={settings.instagram}
                onChange={(e) => updateSettings({ instagram: e.target.value })}
                placeholder="@seuestudio"
              />
            </Field>
          </div>
          <Field label="Endereço / ponto de referência">
            <input
              className="input"
              value={settings.address}
              onChange={(e) => updateSettings({ address: e.target.value })}
              placeholder="Rua, número, cidade"
            />
          </Field>
        </div>
      </Card>

      {/* Horários */}
      <Card className="mt-4 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Clock size={16} />
          </span>
          <div>
            <h2 className="text-[14px] font-semibold text-ink">Funcionamento</h2>
            <p className="text-[11px] text-ink/45">Usado para calcular horários livres</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Abre às">
            <input
              type="time"
              className="input"
              value={settings.workStart}
              onChange={(e) => updateSettings({ workStart: e.target.value })}
            />
          </Field>
          <Field label="Fecha às">
            <input
              type="time"
              className="input"
              value={settings.workEnd}
              onChange={(e) => updateSettings({ workEnd: e.target.value })}
            />
          </Field>
        </div>
        <div className="mt-3">
          <span className="label">Dias de atendimento</span>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS_LONG.map((label, day) => {
              const active = settings.workDays.includes(day)
              return (
                <button
                  key={day}
                  onClick={() => toggleDay(day)}
                  className={cn(
                    'rounded-xl py-2 text-[11px] font-medium transition',
                    active ? 'bg-rose-600 text-white' : 'bg-white text-ink/45 ring-1 ring-black/5',
                  )}
                  title={label}
                >
                  {label.slice(0, 3)}
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Metas */}
      <Card className="mt-4 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Target size={16} />
          </span>
          <h2 className="text-[14px] font-semibold text-ink">Metas e preferências</h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Meta mensal (R$)">
            <input
              type="number"
              min={0}
              step={100}
              className="input"
              value={settings.monthlyGoal}
              onChange={(e) => updateSettings({ monthlyGoal: Number(e.target.value) })}
            />
          </Field>
          <Field label="Selos do cartão fidelidade" hint="Ex.: 10 atendimentos = brinde">
            <input
              type="number"
              min={2}
              max={20}
              className="input"
              value={settings.loyaltyGoal}
              onChange={(e) => updateSettings({ loyaltyGoal: Number(e.target.value) })}
            />
          </Field>
          <Field label="Duração padrão (min)">
            <input
              type="number"
              min={15}
              step={5}
              className="input"
              value={settings.defaultDuration}
              onChange={(e) => updateSettings({ defaultDuration: Number(e.target.value) })}
            />
          </Field>
        </div>
      </Card>

      {/* Mensagens */}
      <Card className="mt-4 p-4">
        <div className="mb-1 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <MessageSquare size={16} />
          </span>
          <div>
            <h2 className="text-[14px] font-semibold text-ink">Mensagens prontas</h2>
            <p className="text-[11px] text-ink/45">Personalize os textos enviados pelo WhatsApp</p>
          </div>
        </div>
        <p className="mb-2 mt-2 rounded-xl bg-ink/[0.03] px-3 py-2 text-[11px] leading-relaxed text-ink/50">
          Use variáveis: <code className="font-semibold text-ink/70">{'{nome}'}</code>,{' '}
          <code className="font-semibold text-ink/70">{'{servico}'}</code>,{' '}
          <code className="font-semibold text-ink/70">{'{data}'}</code>,{' '}
          <code className="font-semibold text-ink/70">{'{hora}'}</code>,{' '}
          <code className="font-semibold text-ink/70">{'{valor}'}</code>,{' '}
          <code className="font-semibold text-ink/70">{'{negocio}'}</code>.
        </p>
        <div className="divide-y divide-ink/5">
          {TEMPLATE_META.map(({ key, label, hint }) => (
            <details key={key} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-1 py-2.5">
                <span>
                  <span className="block text-[13px] font-medium text-ink">{label}</span>
                  <span className="block text-[11px] text-ink/45">{hint}</span>
                </span>
                <ChevronDown
                  size={16}
                  className="shrink-0 text-ink/40 transition group-open:rotate-180"
                />
              </summary>
              <textarea
                className="input mb-2 min-h-[96px] resize-y bg-white text-[12.5px]"
                value={settings.templates[key]}
                onChange={(e) => updateTemplate(key, e.target.value)}
              />
            </details>
          ))}
        </div>
      </Card>

      {/* Dados */}
      <Card className="mt-4 p-4">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Database size={16} />
          </span>
          <div>
            <h2 className="text-[14px] font-semibold text-ink">Backup e dados</h2>
            <p className="text-[11px] text-ink/45">
              {clients.length} clientes · {appointments.length} atendimentos
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportBackup} className="btn-outline text-[12px]">
            <Download size={14} /> Baixar backup
          </button>
          <button onClick={() => fileRef.current?.click()} className="btn-outline text-[12px]">
            <Upload size={14} /> Restaurar backup
          </button>
          <button onClick={exportAll} className="btn-outline text-[12px]">
            <Download size={14} /> Exportar CSV
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImport(file)
              e.target.value = ''
            }}
          />
        </div>
        {importMsg && (
          <p className="mt-2 rounded-xl bg-ink/[0.04] px-3 py-2 text-[12px] text-ink/70">{importMsg}</p>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-ink/40">
          Os dados ficam salvos neste navegador/aparelho. Faça um backup antes de trocar de celular.
        </p>
      </Card>

      {/* Instalar */}
      <Card className="mt-4 p-4">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-rose-50 text-rose-600">
            <Smartphone size={16} />
          </span>
          <h2 className="text-[14px] font-semibold text-ink">Instalar no celular</h2>
        </div>
        <ol className="ml-4 list-decimal space-y-1.5 text-[12px] leading-relaxed text-ink/60">
          <li>
            <strong className="text-ink/80">iPhone:</strong> abra no Safari → toque em Compartilhar →
            “Adicionar à Tela de Início”.
          </li>
          <li>
            <strong className="text-ink/80">Android:</strong> abra no Chrome → menu ⋮ → “Instalar
            app” ou “Adicionar à tela inicial”.
          </li>
        </ol>
      </Card>

      {/* Reset */}
      <Card className="mt-4 p-4">
        <h2 className="text-[14px] font-semibold text-ink">Zona de risco</h2>
        <p className="mt-0.5 text-[11.5px] text-ink/45">
          Ações definitivas. Faça backup antes.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => {
              if (
                confirm(
                  'Começar do zero com o catálogo de serviços atualizado?\n\nIsso apaga clientes, agendamentos e lançamentos financeiros (inclusive os de exemplo) e recarrega a lista de serviços com os preços atuais. Seu perfil, horários e mensagens são mantidos.',
                )
              ) {
                resetData('catalog')
              }
            }}
            className="btn-outline text-[12px]"
          >
            <Sparkles size={14} /> Começar do zero
          </button>
          <button
            onClick={() => {
              if (confirm('Recarregar os dados de exemplo? Isso substitui tudo que está salvo.')) {
                resetData('demo')
              }
            }}
            className="btn-outline text-[12px]"
          >
            <RefreshCw size={14} /> Dados de exemplo
          </button>
          <button
            onClick={() => {
              if (confirm('Apagar todos os dados e começar do zero? Não dá para desfazer.')) {
                resetData('empty')
              }
            }}
            className="btn-outline text-[12px] text-red-600"
          >
            <Trash2 size={14} /> Apagar tudo
          </button>
        </div>
      </Card>

      <p className="mt-6 text-center text-[10.5px] text-ink/35">
        {data.settings.businessName} · feito com 💕 para valorizar seu trabalho
      </p>
    </div>
  )
}
