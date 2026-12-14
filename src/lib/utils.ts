import type { Appointment, Settings } from '../types'

const pad = (n: number) => String(n).padStart(2, '0')

export const uid = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export const todayISO = () => toISO(new Date())

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

export const addMonths = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth() + n, 1)

export const currency = (n: number) =>
  (Number.isFinite(n) ? n : 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const compactCurrency = (n: number) => {
  if (Math.abs(n) >= 1000) return `R$ ${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k`
  return currency(n)
}

export const timeToMin = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const minToTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`

export const endTime = (a: Pick<Appointment, 'start' | 'durationMin'>) =>
  minToTime(timeToMin(a.start) + a.durationMin)

export const fmtLongDate = (iso: string) =>
  fromISO(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })

export const fmtShortDate = (iso: string) =>
  fromISO(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

export const fmtDateFull = (iso: string) =>
  fromISO(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

export const fmtMonth = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}

export const monthKey = (iso: string) => iso.slice(0, 7)

export const monthKeysBack = (count: number, from = new Date()) => {
  const keys: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(from.getFullYear(), from.getMonth() - i, 1)
    keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`)
  }
  return keys
}

export const monthRange = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  const start = `${ym}-01`
  const last = new Date(y, m, 0).getDate()
  return { start, end: `${ym}-${pad(last)}` }
}

export const isSameMonth = (iso: string, ym: string) => iso.startsWith(ym)

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

export const firstName = (name: string) => name.trim().split(/\s+/)[0] || name

export const onlyDigits = (v: string) => v.replace(/\D/g, '')

export const formatPhone = (v: string) => {
  const d = onlyDigits(v).slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

export const waNumber = (phone: string) => {
  const d = onlyDigits(phone)
  if (!d) return ''
  if (d.startsWith('55')) return d
  if (d.length >= 10) return `55${d}`
  return d
}

export const waLink = (phone: string, message: string) => {
  const num = waNumber(phone)
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`
}

export const applyTemplate = (template: string, vars: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`)

export const safeFile = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()

export const overlaps = (
  startA: string,
  durA: number,
  startB: string,
  durB: number,
) => {
  const a1 = timeToMin(startA)
  const a2 = a1 + durA
  const b1 = timeToMin(startB)
  const b2 = b1 + durB
  return a1 < b2 && b1 < a2
}

export const dayAppointments = (appointments: Appointment[], iso: string) =>
  appointments
    .filter((a) => a.date === iso && a.status !== 'cancelado')
    .sort((a, b) => timeToMin(a.start) - timeToMin(b.start))

/** Time slots available for a given day, based on working hours and existing appointments */
export const availableSlots = (
  iso: string,
  durationMin: number,
  settings: Settings,
  appointments: Appointment[],
  step = 30,
) => {
  const weekday = fromISO(iso).getDay()
  if (!settings.workDays.includes(weekday)) return []
  const open = timeToMin(settings.workStart)
  const close = timeToMin(settings.workEnd)
  const busy = appointments.filter(
    (a) => a.date === iso && a.status !== 'cancelado' && a.status !== 'faltou',
  )
  const slots: string[] = []
  for (let t = open; t + durationMin <= close; t += step) {
    const clash = busy.some((a) => overlaps(minToTime(t), durationMin, a.start, a.durationMin))
    if (!clash) slots.push(minToTime(t))
  }
  return slots
}

export const birthdayInMonth = (birthday: string | undefined, ym: string) =>
  !!birthday && birthday.slice(5, 7) === ym.slice(5, 7)

export const ageOn = (birthday: string) => {
  const b = fromISO(birthday)
  const now = new Date()
  let age = now.getFullYear() - b.getFullYear()
  const beforeBirthday =
    now.getMonth() < b.getMonth() ||
    (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())
  if (beforeBirthday) age--
  return age
}

export const download = (filename: string, content: string, type: string) => {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const toCSV = (rows: (string | number)[][]) =>
  '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n')

export const appBaseUrl = () => {
  const { origin, pathname } = window.location
  return `${origin}${pathname}`.replace(/index\.html$/, '')
}
