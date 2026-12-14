import type { AppData } from '../types'
import { addDays, toISO, uid } from '../lib/utils'

const day = (offset: number) => toISO(addDays(new Date(), offset))
const monthDay = (offsetMonths: number, dayOfMonth: number) => {
  const d = new Date()
  d.setMonth(d.getMonth() + offsetMonths, dayOfMonth)
  return toISO(d)
}
const now = new Date().toISOString()

const clients: AppData['clients'] = [
  {
    id: 'c-ana',
    name: 'Ana Beatriz Souza',
    phone: '(11) 98765-4321',
    birthday: '1996-03-12',
    notes: 'Prefere volume brasileiro. Sensibilidade a esparadrapo.',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-camila',
    name: 'Camila Ferreira',
    phone: '(11) 97654-3210',
    birthday: '1993-07-25',
    notes: 'Manutenção a cada 21 dias. Gosta de café.',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-juliana',
    name: 'Juliana Prado',
    phone: '(21) 98888-7777',
    birthday: '1990-11-03',
    notes: 'Efeito mais natural, fio a fio.',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-fernanda',
    name: 'Fernanda Lima',
    phone: '(11) 99123-4567',
    birthday: '1988-12-19',
    notes: '',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-patricia',
    name: 'Patrícia Gomes',
    phone: '(11) 99444-5566',
    birthday: '1999-01-30',
    notes: 'Indicação da Camila. Sobrancelhas com henna.',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-larissa',
    name: 'Larissa Martins',
    phone: '(11) 99333-2211',
    birthday: '1997-05-08',
    notes: '',
    createdAt: now,
    active: true,
  },
  {
    id: 'c-bianca',
    name: 'Bianca Ramos',
    phone: '(11) 99666-7788',
    birthday: '2000-09-14',
    notes: 'Estudante, prefere horários pela manhã.',
    createdAt: now,
    active: true,
  },
]

const services: AppData['services'] = [
  {
    id: 's-fio',
    name: 'Extensão Fio a Fio',
    category: 'cilios',
    durationMin: 90,
    price: 150,
    description: 'Efeito natural, um fio aplicado em cada cílio.',
    active: true,
  },
  {
    id: 's-brasileiro',
    name: 'Volume Brasileiro',
    category: 'cilios',
    durationMin: 120,
    price: 180,
    description: 'Leques de 3 a 5 fios, volume marcante e confortável.',
    active: true,
  },
  {
    id: 's-russo',
    name: 'Volume Russo',
    category: 'cilios',
    durationMin: 150,
    price: 220,
    description: 'Volume máximo com leques de 8 a 10 fios.',
    active: true,
  },
  {
    id: 's-hibrido',
    name: 'Volume Híbrido',
    category: 'cilios',
    durationMin: 120,
    price: 190,
    description: 'Mistura de fio a fio com volume.',
    active: true,
  },
  {
    id: 's-manutencao',
    name: 'Manutenção de Cílios',
    category: 'cilios',
    durationMin: 60,
    price: 90,
    description: 'Retoque para manter o volume impecável.',
    active: true,
  },
  {
    id: 's-remocao',
    name: 'Remoção de Cílios',
    category: 'cilios',
    durationMin: 30,
    price: 50,
    description: 'Remoção segura com produto específico.',
    active: true,
  },
  {
    id: 's-henna',
    name: 'Henna de Sobrancelha',
    category: 'sobrancelhas',
    durationMin: 30,
    price: 40,
    description: 'Preenchimento e definição com henna.',
    active: true,
  },
  {
    id: 's-design',
    name: 'Design de Sobrancelha',
    category: 'sobrancelhas',
    durationMin: 30,
    price: 35,
    description: 'Design personalizado com pinça e navalha.',
    active: true,
  },
  {
    id: 's-combo',
    name: 'Combo Cílios + Sobrancelha',
    category: 'combo',
    durationMin: 150,
    price: 210,
    description: 'Volume brasileiro + design de sobrancelha.',
    active: true,
  },
]

type Row = [string, string, string, string, number, AppData['appointments'][number]['status'], number]

const rows: Row[] = [
  // hoje
  ['a-1', 'c-ana', 's-brasileiro', '09:00', 120, 'confirmado', 0],
  ['a-2', 'c-camila', 's-manutencao', '11:30', 60, 'agendado', 0],
  ['a-3', 'c-juliana', 's-fio', '14:00', 90, 'agendado', 0],
  ['a-4', 'c-patricia', 's-henna', '16:00', 30, 'confirmado', 0],
  // passados recentes
  ['a-5', 'c-fernanda', 's-russo', '10:00', 150, 'concluido', -1],
  ['a-6', 'c-larissa', 's-design', '15:30', 30, 'concluido', -1],
  ['a-7', 'c-bianca', 's-hibrido', '09:30', 120, 'concluido', -3],
  ['a-8', 'c-patricia', 's-manutencao', '14:00', 60, 'concluido', -6],
  ['a-9', 'c-ana', 's-henna', '11:00', 30, 'concluido', -9],
  ['a-10', 'c-camila', 's-fio', '10:00', 90, 'concluido', -12],
  ['a-11', 'c-juliana', 's-brasileiro', '13:00', 120, 'concluido', -15],
  ['a-12', 'c-fernanda', 's-manutencao', '09:00', 60, 'concluido', -19],
  ['a-13', 'c-larissa', 's-combo', '14:30', 150, 'concluido', -22],
  ['a-14', 'c-bianca', 's-design', '16:00', 30, 'concluido', -26],
  // meses anteriores (para gráficos)
  ['a-15', 'c-ana', 's-brasileiro', '10:00', 120, 'concluido', -33],
  ['a-16', 'c-camila', 's-manutencao', '09:30', 60, 'concluido', -40],
  ['a-17', 'c-juliana', 's-fio', '15:00', 90, 'concluido', -47],
  ['a-18', 'c-patricia', 's-henna', '11:30', 30, 'concluido', -55],
  ['a-19', 'c-fernanda', 's-russo', '10:00', 150, 'concluido', -62],
  ['a-20', 'c-larissa', 's-design', '14:00', 30, 'concluido', -75],
  // futuros
  ['a-21', 'c-bianca', 's-manutencao', '10:00', 60, 'agendado', 1],
  ['a-22', 'c-fernanda', 's-fio', '09:00', 90, 'confirmado', 2],
  ['a-23', 'c-patricia', 's-design', '11:00', 30, 'agendado', 3],
  ['a-24', 'c-larissa', 's-brasileiro', '14:00', 120, 'agendado', 4],
  ['a-25', 'c-ana', 's-manutencao', '09:00', 60, 'agendado', 6],
]

const priceOf = (serviceId: string) => services.find((s) => s.id === serviceId)?.price ?? 0

const appointments: AppData['appointments'] = rows.map(
  ([id, clientId, serviceId, start, durationMin, status, offset]) => ({
    id,
    clientId,
    serviceId,
    date: day(offset),
    start,
    durationMin,
    price: priceOf(serviceId),
    status,
    source: 'app',
    createdAt: now,
  }),
)

const expenses: AppData['transactions'] = [
  {
    id: uid(),
    type: 'despesa',
    description: 'Aluguel do estúdio',
    amount: 900,
    date: monthDay(0, 5),
    category: 'Estrutura',
    method: 'Pix',
  },
  {
    id: uid(),
    type: 'despesa',
    description: 'Cola para cílios (5 un.)',
    amount: 180,
    date: day(-8),
    category: 'Materiais',
    method: 'Cartão',
  },
  {
    id: uid(),
    type: 'despesa',
    description: 'Kit de henna',
    amount: 65,
    date: day(-20),
    category: 'Materiais',
    method: 'Pix',
  },
  {
    id: uid(),
    type: 'despesa',
    description: 'Impulsionamento no Instagram',
    amount: 120,
    date: day(-12),
    category: 'Marketing',
    method: 'Cartão',
  },
  {
    id: uid(),
    type: 'receita',
    description: 'Venda de sérum fortalecedor',
    amount: 89,
    date: day(-4),
    category: 'Vendas',
    method: 'Pix',
  },
]

export const seedData = (): AppData => ({
  version: 1,
  clients,
  services,
  appointments,
  transactions: expenses,
  settings: {
    businessName: 'Lash Studio by Bia',
    proName: 'Bia',
    phone: '',
    instagram: '@lashstudiobya',
    address: 'Rua das Flores, 123 — São Paulo/SP',
    workStart: '09:00',
    workEnd: '19:00',
    workDays: [1, 2, 3, 4, 5, 6],
    defaultDuration: 60,
    monthlyGoal: 3500,
    loyaltyGoal: 10,
    templates: {
      confirm:
        'Oi, {nome}! 💕 Seu horário de {servico} na {negocio} está confirmado para {data} às {hora}. Qualquer imprevisto me avise por aqui. Até breve!',
      reminder:
        'Oi, {nome}! Passando para lembrar do seu {servico} amanhã, {data} às {hora}. Se precisar remarcar, me avisa com antecedência. 💕',
      birthday:
        'Feliz aniversário, {nome}! 🎉 Que seu novo ano seja lindo! Preparei um mimo especial pra você: 15% off no seu próximo {servico}. Válido este mês. 💕',
      aftercare:
        'Oi, {nome}! Como estão seus cílios? ✨ Lembre de evitar molhar nas primeiras 24h, não usar rímel à prova d’água e escovar todos os dias. Qualquer dúvida me chama!',
      rebooking:
        'Oi, {nome}! Já faz um tempinho desde seu último {servico}. Vamos agendar sua manutenção? Tenho horários essa semana. 💕',
    },
  },
})

export const emptyData = (): AppData => ({
  ...seedData(),
  clients: [],
  appointments: [],
  transactions: [],
  services: seedData().services.filter((s) => s.category !== 'combo'),
})
