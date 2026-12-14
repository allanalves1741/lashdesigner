import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Mark, cn } from '../components/ui'
import {
  addDays,
  availableSlots,
  currency,
  fmtDateFull,
  fmtLongDate,
  fromISO,
  todayISO,
  waLink,
} from '../lib/utils'

export default function AgendarPublico() {
  const { data } = useApp()
  const { settings, services, appointments } = data
  const activeServices = useMemo(() => services.filter((s) => s.active), [services])

  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? '')
  const [date, setDate] = useState(() => {
    let d = new Date()
    for (let i = 0; i < 30; i++) {
      if (settings.workDays.includes(d.getDay()) || i === 29) break
      d = addDays(d, 1)
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  const [time, setTime] = useState('')
  const [flexible, setFlexible] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [sent, setSent] = useState(false)
  const [lastUrl, setLastUrl] = useState('')

  const service = activeServices.find((s) => s.id === serviceId)
  const phoneOk = settings.phone.replace(/\D/g, '').length >= 10

  const slots = useMemo(() => {
    if (!service) return []
    const list = availableSlots(date, service.durationMin, settings, appointments)
    if (date !== todayISO()) return list
    const now = new Date()
    const minNow = now.getHours() * 60 + now.getMinutes() + 30
    return list.filter((s) => {
      const [h, m] = s.split(':').map(Number)
      return h * 60 + m >= minNow
    })
  }, [service, date, settings, appointments])

  useEffect(() => {
    if (time && !slots.includes(time)) setTime('')
  }, [slots, time])

  const days = useMemo(() => Array.from({ length: 21 }, (_, i) => addDays(new Date(), i)), [])

  const canSubmit = !!service && !!name.trim() && !!phone.trim() && (!!time || flexible) && phoneOk

  const submit = () => {
    if (!service || !canSubmit) return
    const lines = [
      `Olá, ${settings.proName}! 💕 Gostaria de agendar um horário.`,
      '',
      `• Serviço: ${service.name}`,
      `• Data: ${fmtDateFull(date)}`,
      `• Horário: ${time || 'a combinar'}`,
      `• Duração: ${service.durationMin} min`,
      `• Valor: ${currency(service.price)}`,
      '',
      `Meu nome: ${name.trim()}`,
      `Meu WhatsApp: ${phone.trim()}`,
      notes.trim() ? `Observação: ${notes.trim()}` : '',
      '',
      'Aguardo sua confirmação. Obrigada!',
    ].filter(Boolean)

    const url = waLink(settings.phone, lines.join('\n'))
    setLastUrl(url)
    window.open(url, '_blank')
    setSent(true)
  }

  if (sent) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-cream px-5 py-10">
        <div className="w-full max-w-md animate-fade-up text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600">
            <Check size={38} strokeWidth={2.4} />
          </div>
          <h1 className="mt-5 font-display text-3xl text-ink">Pedido enviado!</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink/55">
            Se o WhatsApp não abriu, toque no botão abaixo para enviar novamente. A confirmação
            chega por lá. 💕
          </p>
          <button onClick={() => setSent(false)} className="btn-primary mt-6 w-full">
            Fazer outro pedido
          </button>
          {lastUrl && (
            <a href={lastUrl} target="_blank" rel="noreferrer" className="btn-outline mt-2 w-full">
              <MessageCircle size={15} /> Abrir WhatsApp novamente
            </a>
          )}
          <a
            href="#/"
            className="mt-4 inline-flex items-center gap-1 text-[12px] text-ink/40 hover:text-ink/60"
          >
            <ArrowLeft size={13} /> Área do estúdio
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-cream pb-40">
      {/* Hero */}
      <header className="relative overflow-hidden bg-gradient-to-br from-rose-600 via-rose-700 to-rose-900 px-5 pb-10 pt-8 text-white">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gold/25 blur-3xl" />
        <div className="relative mx-auto max-w-lg">
          <div className="flex items-center gap-2.5">
            <Mark className="h-10 w-10" />
            <div>
              <p className="font-display text-[19px] leading-tight">{settings.businessName}</p>
              <p className="text-[11px] text-white/65">Agendamento online</p>
            </div>
          </div>
          <h1 className="mt-6 font-display text-[30px] leading-tight">
            Reserve seu <em className="not-italic text-rose-100">momento</em> de beleza
          </h1>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-white/70">
            Escolha o procedimento, o dia e o horário. Seu pedido chega direto no meu WhatsApp e eu
            confirmo rapidinho. 💕
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-white/80">
            {settings.instagram && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <Instagram size={12} /> {settings.instagram}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
              <Clock size={12} /> {settings.workStart} às {settings.workEnd}
            </span>
            {settings.address && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1">
                <MapPin size={12} /> {settings.address.split('—')[0]}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-5 px-4 pt-5">
        {!phoneOk && (
          <div className="rounded-2xl bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-800 ring-1 ring-amber-200/70">
            O WhatsApp do estúdio ainda não foi configurado. Peça para a profissional adicionar o
            número em <strong>Mais → Perfil do negócio</strong>.
          </div>
        )}

        {/* Serviços */}
        <section>
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
              1
            </span>
            <h2 className="text-[14px] font-semibold text-ink">Escolha o serviço</h2>
          </div>
          <div className="grid gap-2">
            {activeServices.map((s) => {
              const selected = s.id === serviceId
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setServiceId(s.id)
                    setTime('')
                  }}
                  className={cn(
                    'card flex w-full min-w-0 items-center gap-3 p-3.5 text-left transition',
                    selected ? 'ring-2 ring-rose-500' : 'hover:shadow-lift',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-2xl',
                      selected ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-500',
                    )}
                  >
                    <Sparkles size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold text-ink">
                      {s.name}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink/50">
                      {s.durationMin} min
                      {s.description ? ` · ${s.description}` : ''}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[14px] font-semibold text-ink">
                      {currency(s.price)}
                    </span>
                    {selected && (
                      <span className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-medium text-rose-600">
                        <Check size={11} /> escolhido
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
            {activeServices.length === 0 && (
              <div className="card p-5 text-center text-[13px] text-ink/50">
                Nenhum serviço disponível no momento.
              </div>
            )}
          </div>
        </section>

        {/* Data */}
        <section>
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
              2
            </span>
            <h2 className="text-[14px] font-semibold text-ink">Escolha o dia</h2>
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {days.map((d) => {
              const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
              const closed = !settings.workDays.includes(d.getDay())
              const selected = iso === date
              return (
                <button
                  key={iso}
                  disabled={closed}
                  onClick={() => {
                    setDate(iso)
                    setTime('')
                  }}
                  className={cn(
                    'flex w-[58px] shrink-0 flex-col items-center gap-0.5 rounded-2xl py-2.5 transition',
                    closed && 'opacity-35',
                    selected
                      ? 'bg-rose-600 text-white shadow-[0_10px_20px_-12px_rgba(176,70,106,0.9)]'
                      : 'bg-white text-ink shadow-card',
                  )}
                >
                  <span
                    className={cn(
                      'text-[10px] font-medium uppercase',
                      selected ? 'text-white/70' : 'text-ink/40',
                    )}
                  >
                    {['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()]}
                  </span>
                  <span className="text-[17px] font-semibold leading-none">{d.getDate()}</span>
                  <span
                    className={cn(
                      'text-[9.5px] capitalize',
                      selected ? 'text-white/70' : 'text-ink/40',
                    )}
                  >
                    {d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Horário */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
                3
              </span>
              <h2 className="text-[14px] font-semibold text-ink">Escolha o horário</h2>
            </div>
            <span className="text-[11px] first-letter:uppercase text-ink/45">
              {fmtLongDate(date).replace('-feira', '')}
            </span>
          </div>

          {slots.length === 0 ? (
            <div className="card p-4 text-[12.5px] leading-relaxed text-ink/55">
              Não há horários livres nesse dia. Escolha outra data{flexible ? '' : ' ou marque “quero combinar”'}.
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-1.5">
              {slots.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setTime(s)
                    setFlexible(false)
                  }}
                  className={cn(
                    'rounded-xl py-2.5 text-[12.5px] font-medium transition',
                    time === s && !flexible
                      ? 'bg-ink text-white'
                      : 'bg-white text-ink/70 shadow-card hover:bg-rose-50',
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() => {
              setFlexible((f) => !f)
              setTime('')
            }}
            className={cn(
              'mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12px] font-medium transition',
              flexible
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'text-ink/45 hover:text-ink/70',
            )}
          >
            {flexible ? <Check size={14} /> : <MessageCircle size={14} />}
            {flexible ? 'Vou combinar o horário pelo WhatsApp' : 'Não sei o horário — quero combinar'}
          </button>
        </section>

        {/* Dados */}
        <section>
          <div className="mb-2.5 flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-rose-600 text-[11px] font-bold text-white">
              4
            </span>
            <h2 className="text-[14px] font-semibold text-ink">Seus dados</h2>
          </div>
          <div className="card space-y-3 p-4">
            <label className="block">
              <span className="label">Seu nome</span>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30" />
                <input
                  className="input pl-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como posso te chamar?"
                />
              </div>
            </label>
            <label className="block">
              <span className="label">Seu WhatsApp</span>
              <div className="relative">
                <MessageCircle
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30"
                />
                <input
                  className="input pl-10"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </div>
            </label>
            <label className="block">
              <span className="label">Observação (opcional)</span>
              <textarea
                className="input min-h-[72px] resize-y"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: é minha primeira vez, tenho sensibilidade…"
              />
            </label>
          </div>
        </section>

        <div className="flex items-center justify-center gap-1.5 pb-2 text-[10.5px] text-ink/35">
          <CalendarDays size={12} /> Seus dados são enviados apenas para o WhatsApp do estúdio.
        </div>
      </main>

      {/* Barra fixa */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11.5px] text-ink/50">
              {service ? service.name : 'Escolha um serviço'}
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl text-ink">
                {service ? currency(service.price) : '—'}
              </span>
              {time && (
                <span className="text-[11px] text-ink/45">
                  · {fromISO(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} {time}
                </span>
              )}
              {flexible && <span className="text-[11px] text-emerald-600">· combinar</span>}
            </div>
          </div>
          <button
            onClick={submit}
            disabled={!canSubmit}
            className="btn-primary h-12 shrink-0 px-5 text-[13.5px]"
          >
            <MessageCircle size={17} />
            Enviar pedido
            <ChevronRight size={16} />
          </button>
        </div>
        {!canSubmit && (
          <p className="mx-auto mt-1.5 max-w-lg px-4 text-[10px] text-ink/35">
            {!phoneOk
              ? 'O WhatsApp do estúdio ainda não foi configurado.'
              : !service
                ? 'Escolha um serviço para continuar.'
                : !name.trim() || !phone.trim()
                  ? 'Preencha seu nome e WhatsApp.'
                  : 'Escolha um horário ou marque “combinar”.'}
          </p>
        )}
      </div>
    </div>
  )
}
