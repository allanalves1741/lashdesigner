import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppData, Appointment, Client, Service, Settings, Transaction } from './types'
import { emptyData, seedData, seedServices } from './data/seed'
import { uid } from './lib/utils'

const STORAGE_KEY = 'lashstudio.data.v1'

const mergeWithDefaults = (parsed: AppData): AppData => {
  const base = seedData()
  return {
    ...base,
    ...parsed,
    settings: {
      ...base.settings,
      ...(parsed.settings ?? {}),
      templates: { ...base.settings.templates, ...(parsed.settings?.templates ?? {}) },
    },
    clients: parsed.clients ?? [],
    services: parsed.services ?? [],
    appointments: parsed.appointments ?? [],
    transactions: parsed.transactions ?? [],
  }
}

function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData()
    const parsed = JSON.parse(raw) as AppData
    if (!parsed || typeof parsed !== 'object') return seedData()
    return mergeWithDefaults(parsed)
  } catch {
    return seedData()
  }
}

type NewClient = Omit<Client, 'id' | 'createdAt' | 'active'> & { active?: boolean }
type NewService = Omit<Service, 'id' | 'active'> & { active?: boolean }
type NewAppointment = Omit<Appointment, 'id' | 'createdAt'>
type NewTransaction = Omit<Transaction, 'id'>

interface AppContextValue {
  data: AppData
  addClient: (client: NewClient) => Client
  updateClient: (id: string, patch: Partial<Client>) => void
  deleteClient: (id: string) => void
  addService: (service: NewService) => Service
  updateService: (id: string, patch: Partial<Service>) => void
  deleteService: (id: string) => void
  addAppointment: (appointment: NewAppointment) => Appointment
  updateAppointment: (id: string, patch: Partial<Appointment>) => void
  deleteAppointment: (id: string) => void
  addTransaction: (tx: NewTransaction) => Transaction
  updateTransaction: (id: string, patch: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  updateSettings: (patch: Partial<Settings>) => void
  resetData: (mode: 'demo' | 'empty' | 'catalog') => void
  importData: (raw: string) => boolean
  exportData: () => string
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadData)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      /* storage full or unavailable */
    }
  }, [data])

  const addClient = useCallback((client: NewClient) => {
    const created: Client = {
      ...client,
      id: uid(),
      createdAt: new Date().toISOString(),
      active: client.active ?? true,
    }
    setData((d) => ({ ...d, clients: [created, ...d.clients] }))
    return created
  }, [])

  const updateClient = useCallback((id: string, patch: Partial<Client>) => {
    setData((d) => ({
      ...d,
      clients: d.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }, [])

  const deleteClient = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      clients: d.clients.filter((c) => c.id !== id),
      appointments: d.appointments.filter((a) => a.clientId !== id),
    }))
  }, [])

  const addService = useCallback((service: NewService) => {
    const created: Service = { ...service, id: uid(), active: service.active ?? true }
    setData((d) => ({ ...d, services: [...d.services, created] }))
    return created
  }, [])

  const updateService = useCallback((id: string, patch: Partial<Service>) => {
    setData((d) => ({
      ...d,
      services: d.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }, [])

  const deleteService = useCallback((id: string) => {
    setData((d) => ({ ...d, services: d.services.filter((s) => s.id !== id) }))
  }, [])

  const addAppointment = useCallback((appointment: NewAppointment) => {
    const created: Appointment = {
      ...appointment,
      id: uid(),
      createdAt: new Date().toISOString(),
    }
    setData((d) => ({ ...d, appointments: [...d.appointments, created] }))
    return created
  }, [])

  const updateAppointment = useCallback((id: string, patch: Partial<Appointment>) => {
    setData((d) => ({
      ...d,
      appointments: d.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }))
  }, [])

  const deleteAppointment = useCallback((id: string) => {
    setData((d) => ({ ...d, appointments: d.appointments.filter((a) => a.id !== id) }))
  }, [])

  const addTransaction = useCallback((tx: NewTransaction) => {
    const created: Transaction = { ...tx, id: uid() }
    setData((d) => ({ ...d, transactions: [created, ...d.transactions] }))
    return created
  }, [])

  const updateTransaction = useCallback((id: string, patch: Partial<Transaction>) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }))
  }, [])

  const deleteTransaction = useCallback((id: string) => {
    setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }))
  }, [])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }))
  }, [])

  const resetData = useCallback((mode: 'demo' | 'empty' | 'catalog') => {
    if (mode === 'demo') {
      setData(seedData())
      return
    }
    if (mode === 'empty') {
      setData(emptyData())
      return
    }
    // 'catalog': mantém perfil/horários, recarrega o catálogo de serviços e limpa a movimentação
    setData((d) => ({
      ...d,
      services: seedServices(),
      clients: [],
      appointments: [],
      transactions: [],
    }))
  }, [])

  const importData = useCallback((raw: string) => {
    try {
      const parsed = JSON.parse(raw) as AppData
      if (!parsed || !Array.isArray(parsed.clients) || !Array.isArray(parsed.services)) return false
      setData(mergeWithDefaults(parsed))
      return true
    } catch {
      return false
    }
  }, [])

  const exportData = useCallback(() => JSON.stringify(data, null, 2), [data])

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      addClient,
      updateClient,
      deleteClient,
      addService,
      updateService,
      deleteService,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      resetData,
      importData,
      exportData,
    }),
    [
      data,
      addClient,
      updateClient,
      deleteClient,
      addService,
      updateService,
      deleteService,
      addAppointment,
      updateAppointment,
      deleteAppointment,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      resetData,
      importData,
      exportData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
