import { sha256 } from '@noble/hashes/sha2.js'

export type Address = {
  street: string
  number: string
  complement: string
  neighborhood: string
  city: string
  location?: { latitude: number; longitude: number }
}
export type User = {
  id: string
  name: string
  email: string
  cpf?: string
  passwordHash?: string
  address: Address
}
export type ServiceRequest = {
  id: string
  type: string
  description: string
  address: string
  createdAt: string
  userId: string
}
export type AppState = {
  version: 1
  sessionId: string | null
  users: User[]
  notifications: { collection: boolean; route: boolean; reminder: boolean }
  accessibility: { largeText: boolean; highContrast: boolean; reducedMotion: boolean }
  readNotices: string[]
  requests: ServiceRequest[]
}
export const STORAGE_KEY = 'coleta-cidada:v1'
export const defaultAddress: Address = {
  street: 'Rua da Matriz',
  number: '123',
  complement: 'Apto 45',
  neighborhood: 'Centro',
  city: 'Cruz das Almas',
}
export function initialState(): AppState {
  return {
    version: 1,
    sessionId: null,
    users: [
      {
        id: 'demo',
        name: 'Ricardo Teixeira',
        email: 'ricardo@gmail.com',
        cpf: '52998224725',
        address: { ...defaultAddress },
      },
      { id: 'guest', name: 'Visitante', email: '', address: { ...defaultAddress } },
    ],
    notifications: { collection: false, route: true, reminder: true },
    accessibility: { largeText: false, highContrast: false, reducedMotion: false },
    readNotices: [],
    requests: [],
  }
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object'
}
export function loadState(): AppState {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.users) || !data.users.length)
      return initialState()
    const validUsers = data.users.every(
      (u: unknown) =>
        isRecord(u) &&
        typeof u.id === 'string' &&
        typeof u.name === 'string' &&
        typeof u.email === 'string' &&
        isRecord(u.address) &&
        ['street', 'number', 'complement', 'neighborhood', 'city'].every(
          (k) => typeof (u.address as Record<string, unknown>)[k] === 'string',
        ),
    )
    if (
      !validUsers ||
      !data.users.some((u) => u.id === 'guest') ||
      !data.users.some((u) => u.id === 'demo')
    )
      return initialState()
    const defaults = initialState()
    const parsed = data as unknown as AppState
    return {
      ...defaults,
      users: parsed.users,
      sessionId: parsed.users.some((u) => u.id === parsed.sessionId) ? parsed.sessionId : null,
      notifications: Object.fromEntries(
        Object.entries(defaults.notifications).map(([k, v]) => [
          k,
          typeof parsed.notifications?.[k as keyof AppState['notifications']] === 'boolean'
            ? parsed.notifications[k as keyof AppState['notifications']]
            : v,
        ]),
      ) as AppState['notifications'],
      accessibility: Object.fromEntries(
        Object.entries(defaults.accessibility).map(([k, v]) => [
          k,
          typeof parsed.accessibility?.[k as keyof AppState['accessibility']] === 'boolean'
            ? parsed.accessibility[k as keyof AppState['accessibility']]
            : v,
        ]),
      ) as AppState['accessibility'],
      readNotices: Array.isArray(parsed.readNotices)
        ? parsed.readNotices.filter((n) => typeof n === 'string')
        : [],
      requests: Array.isArray(parsed.requests)
        ? parsed.requests.filter(
            (r) =>
              r &&
              ['id', 'type', 'description', 'address', 'createdAt', 'userId'].every(
                (k) => typeof r[k as keyof ServiceRequest] === 'string',
              ),
          )
        : [],
    }
  } catch {
    return initialState()
  }
}
export const schedule = [
  { day: 1, label: 'Segunda', time: '19:00', type: 'domiciliar' },
  { day: 2, label: 'Terça', time: '14:00', type: 'reciclavel' },
  { day: 3, label: 'Quarta', time: '19:00', type: 'domiciliar' },
  { day: 5, label: 'Sexta', time: '19:00', type: 'domiciliar' },
] as const
export function nextCollection(now = new Date(), filter = 'todos') {
  const options = schedule
    .filter((item) => filter === 'todos' || item.type === filter)
    .map((item) => {
      const date = new Date(now)
      const [hour = 0, minute = 0] = item.time.split(':').map(Number)
      const offset = (item.day - now.getDay() + 7) % 7
      date.setDate(date.getDate() + offset)
      date.setHours(hour, minute, 0, 0)
      if (date.getTime() <= now.getTime()) date.setDate(date.getDate() + 7)
      return { ...item, date }
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime())
  const next = options[0]!
  const tomorrow = new Date(now)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const dayLabel =
    next.date.toDateString() === now.toDateString()
      ? 'Hoje'
      : next.date.toDateString() === tomorrow.toDateString()
        ? 'Amanhã'
        : next.label
  return { ...next, display: `${dayLabel}, ${next.time}` }
}
export function formatAddress(address: Address) {
  return `${address.street}, ${address.number}${address.complement ? `, ${address.complement}` : ''} – ${address.neighborhood}`
}
export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
export function validCpf(input: string) {
  const cpf = input.replace(/\D/g, '')
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false
  return [9, 10].every((length) => {
    const sum = cpf
      .slice(0, length)
      .split('')
      .reduce((total, digit, i) => total + Number(digit) * (length + 1 - i), 0)
    const remainder = (sum * 10) % 11
    return (remainder === 10 ? 0 : remainder) === Number(cpf[length])
  })
}
export async function hashPassword(password: string) {
  const bytes = sha256(new TextEncoder().encode(password))
  return Array.from(bytes)
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
}
export function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes)
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('')
}
export const notices = [
  {
    id: 'feriado',
    title: 'Coleta antecipada no feriado',
    category: 'Prefeitura',
    date: 'Comunicado de exemplo',
    icon: 'calendar',
    body: 'Em feriados, os horários da coleta podem ser alterados. Neste exemplo, a coleta domiciliar do bairro Centro será antecipada para as 17h. Coloque seus resíduos para fora até 30 minutos antes da passagem do caminhão.',
    footnote:
      'Este aviso é fictício e demonstra como os comunicados da prefeitura aparecerão no aplicativo.',
  },
  {
    id: 'seletiva',
    title: 'Cada resíduo no lugar certo',
    category: 'Coleta seletiva',
    date: 'Dica de descarte',
    icon: 'recycle',
    body: 'Separe papel, plástico, metal e vidro dos resíduos orgânicos. Os materiais recicláveis devem estar limpos e secos. Embale vidros quebrados em uma caixa resistente e identifique a embalagem para proteger a equipe de coleta.',
    footnote: 'No calendário de demonstração, a coleta seletiva acontece às terças-feiras, às 14h.',
  },
  {
    id: 'rota',
    title: 'Acompanhe a rota do seu bairro',
    category: 'Itinerário',
    date: 'Novidade do aplicativo',
    icon: 'route',
    body: 'Agora você pode consultar o itinerário do caminhão e a estimativa de chegada à próxima rua. Na tela de rastreamento, toque em “Ver itinerário completo” para acompanhar cada etapa.',
    footnote: 'As posições e os horários exibidos neste protótipo são simulados.',
  },
]
export const routeStops = [
  'Avenida Alberto Passos',
  'Praça Senador Temístocles',
  'Rua da Matriz',
  'Rua das Flores',
  'Rua Moreira Coelho',
  'Rua da Estação',
  'Rua do Mercado',
  'Avenida Dois de Julho',
  'Rua do Bosque',
  'Rua da Vitória',
]

export function routeStopsForAddress(address: Address) {
  return routeStops.map((stop) =>
    stop === 'Rua da Matriz' ? formatAddress(address) : stop,
  )
}
