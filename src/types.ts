export type ID = string

export type ApptStatus = 'agendado' | 'confirmado' | 'concluido' | 'faltou' | 'cancelado'

export type ServiceCategory = 'cilios' | 'sobrancelhas' | 'combo' | 'outro'

export interface Client {
  id: ID
  name: string
  phone: string
  birthday?: string // YYYY-MM-DD
  notes?: string
  createdAt: string // ISO datetime
  active: boolean
}

export interface Service {
  id: ID
  name: string
  category: ServiceCategory
  durationMin: number
  price: number
  description?: string
  active: boolean
}

export interface Appointment {
  id: ID
  clientId: ID
  serviceId: ID
  date: string // YYYY-MM-DD
  start: string // HH:MM
  durationMin: number
  price: number
  status: ApptStatus
  notes?: string
  paymentMethod?: string
  source: 'app' | 'online' | 'whatsapp'
  createdAt: string
}

export type TxType = 'receita' | 'despesa'

export interface Transaction {
  id: ID
  type: TxType
  description: string
  amount: number
  date: string // YYYY-MM-DD
  category: string
  method?: string
}

export interface MessageTemplates {
  confirm: string
  reminder: string
  birthday: string
  aftercare: string
  rebooking: string
}

export interface Settings {
  businessName: string
  proName: string
  phone: string
  instagram: string
  address: string
  workStart: string
  workEnd: string
  workDays: number[] // 0 = domingo
  defaultDuration: number
  monthlyGoal: number
  loyaltyGoal: number
  templates: MessageTemplates
}

export interface AppData {
  version: number
  clients: Client[]
  services: Service[]
  appointments: Appointment[]
  transactions: Transaction[]
  settings: Settings
}

export const STATUS_LABEL: Record<ApptStatus, string> = {
  agendado: 'Agendado',
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  faltou: 'Faltou',
  cancelado: 'Cancelado',
}

export const STATUS_STYLE: Record<ApptStatus, string> = {
  agendado: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
  confirmado: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
  concluido: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
  faltou: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200/70',
  cancelado: 'bg-black/[0.04] text-ink/45 ring-1 ring-black/5',
}

export const CATEGORY_LABEL: Record<ServiceCategory, string> = {
  cilios: 'Cílios',
  sobrancelhas: 'Sobrancelhas',
  combo: 'Combos',
  outro: 'Outros',
}

export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const WEEKDAYS_LONG = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]
