import { useState, type FormEvent } from 'react'
import {
  CalendarDays,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  Leaf,
  MapPin,
  Megaphone,
  Recycle,
  Route,
  Search,
  Trash2,
  Truck,
} from 'lucide-react'
import { DemoNote, Modal, Success } from './components'
import { formatAddress, notices, randomId, type AppState, type User } from './domain'

type Props = { state: AppState; update: (recipe: (state: AppState) => AppState) => void }
export function NoticesPage({ state, update }: Props) {
  const [selected, setSelected] = useState<(typeof notices)[number] | null>(null)
  const [query, setQuery] = useState('')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const unread = notices.filter((n) => !state.readNotices.includes(n.id)).length
  const normalized = (text: string) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const filtered = notices.filter(
    (n) =>
      (!unreadOnly || !state.readNotices.includes(n.id)) &&
      normalized(`${n.title} ${n.category}`).includes(normalized(query)),
  )
  function open(notice: (typeof notices)[number]) {
    setSelected(notice)
    update((s) => ({ ...s, readNotices: [...new Set([...s.readNotices, notice.id])] }))
  }
  return (
    <div className="notices-page">
      <p className="page-intro">Fique por dentro da coleta e dos cuidados com a sua cidade.</p>
      <label className="search-box">
        <Search size={20} />
        <input
          type="search"
          aria-label="Buscar avisos"
          placeholder="Buscar um aviso"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <div className="list-toolbar">
        <button
          className={`filter-chip ${unreadOnly ? 'selected' : ''}`}
          aria-pressed={unreadOnly}
          onClick={() => setUnreadOnly((v) => !v)}
        >
          Não lidos <span>{unread}</span>
        </button>
        <button
          className="text-button"
          disabled={!unread}
          onClick={() => update((s) => ({ ...s, readNotices: notices.map((n) => n.id) }))}
        >
          <CheckCheck size={16} />
          Marcar todos como lidos
        </button>
      </div>
      <div className="notice-list">
        {filtered.map((notice) => {
          const Icon =
            notice.icon === 'calendar' ? CalendarDays : notice.icon === 'recycle' ? Recycle : Route
          return (
            <button
              className={`notice-card ${state.readNotices.includes(notice.id) ? 'read' : 'unread'}`}
              key={notice.id}
              onClick={() => open(notice)}
            >
              <span className="notice-icon">
                <Icon size={27} />
              </span>
              <span className="notice-content">
                <span className="notice-category">{notice.category}</span>
                <strong>{notice.title}</strong>
                <small>{notice.date}</small>
              </span>
              <ChevronRight size={21} />
              {!state.readNotices.includes(notice.id) && (
                <span className="unread-dot" aria-label="Não lido" />
              )}
            </button>
          )
        })}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <Megaphone size={42} />
          <h2>{unreadOnly ? 'Tudo em dia!' : 'Nenhum aviso encontrado'}</h2>
          <p>
            {unreadOnly
              ? 'Você já leu os avisos desta seleção.'
              : 'Tente buscar por coleta, prefeitura ou itinerário.'}
          </p>
          <button
            className="button soft"
            onClick={() => {
              setQuery('')
              setUnreadOnly(false)
            }}
          >
            Ver todos os avisos
          </button>
        </div>
      )}
      <DemoNote>Comunicados ilustrativos, sem vínculo com a prefeitura.</DemoNote>
      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <span className="badge">{selected.category}</span>
          <div className="prose">
            <p>{selected.body}</p>
            <div className="info-box">{selected.footnote}</div>
            <button className="button primary" onClick={() => setSelected(null)}>
              Entendi
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

const services = [
  {
    id: 'Coleta não realizada',
    description: 'Informe uma coleta que não aconteceu.',
    Icon: Truck,
    className: 'mint',
  },
  {
    id: 'Descarte irregular',
    description: 'Ajude a cuidar dos espaços da cidade.',
    Icon: Trash2,
    className: 'blue',
  },
  {
    id: 'Limpeza urbana',
    description: 'Solicite a limpeza de uma área pública.',
    Icon: Leaf,
    className: 'green',
  },
]
export function ServicesPage({ user, state, update }: Props & { user: User }) {
  const [service, setService] = useState<string | null>(null)
  const [protocol, setProtocol] = useState<string | null>(null)
  const [error, setError] = useState('')
  const requests = state.requests.filter((r) => r.userId === user.id)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const description = String(form.get('description')).trim()
    const address = String(form.get('address')).trim()
    if (description.length < 10 || address.length < 5) {
      setError('Descreva a situação com pelo menos 10 caracteres e informe o local.')
      return
    }
    const id = `CC-${new Date().getFullYear()}-${randomId().slice(0, 8).toUpperCase()}`
    update((s) => ({
      ...s,
      requests: [
        {
          id,
          userId: user.id,
          type: service!,
          description,
          address,
          createdAt: new Date().toISOString(),
        },
        ...s.requests,
      ],
    }))
    setProtocol(id)
  }
  return (
    <div className="services-page">
      <div className="services-intro">
        <span className="detail-icon">
          <Leaf size={30} />
        </span>
        <div>
          <h2>Uma cidade melhor, juntos.</h2>
          <p>Escolha um serviço para registrar sua solicitação.</p>
        </div>
      </div>
      <div className="service-options">
        {services.map(({ id, description, Icon, className }) => (
          <button
            key={id}
            className={`service-card ${className}`}
            onClick={() => {
              setService(id)
              setProtocol(null)
              setError('')
            }}
          >
            <Icon size={30} />
            <span>
              <strong>{id}</strong>
              <small>{description}</small>
            </span>
            <ChevronRight size={20} />
          </button>
        ))}
      </div>
      <section className="requests-section">
        <h2>
          <ClipboardList size={24} />
          Minhas solicitações <span className="count-badge">{requests.length}</span>
        </h2>
        {requests.length ? (
          requests.map((request) => (
            <details className="request-card" key={request.id}>
              <summary>
                <span>
                  <strong>{request.type}</strong>
                  <small>{request.id}</small>
                </span>
                <span className="badge">Registrada</span>
              </summary>
              <p>{request.description}</p>
              <p className="request-address">
                <MapPin size={17} />
                {request.address}
              </p>
              <small>{new Date(request.createdAt).toLocaleString('pt-BR')} · Registro local</small>
            </details>
          ))
        ) : (
          <div className="empty-state compact">
            <ClipboardList size={34} />
            <p>Você ainda não tem solicitações.</p>
            <small>Seus registros aparecerão aqui.</small>
          </div>
        )}
      </section>
      <DemoNote>As solicitações ficam neste navegador e não são enviadas à prefeitura.</DemoNote>
      {service && (
        <Modal
          title={protocol ? 'Solicitação registrada' : service}
          onClose={() => setService(null)}
        >
          {protocol ? (
            <Success title="Seu registro está salvo!">
              <p>Protocolo de demonstração</p>
              <strong className="protocol">{protocol}</strong>
              <p className="helper-text">
                Acompanhe os detalhes em “Minhas solicitações”. Nenhum chamado foi enviado à
                prefeitura.
              </p>
              <button className="button primary" onClick={() => setService(null)}>
                Ver minhas solicitações
              </button>
            </Success>
          ) : (
            <form className="form" onSubmit={submit}>
              <label>
                Local da ocorrência
                <input
                  name="address"
                  defaultValue={formatAddress(user.address)}
                  required
                  minLength={5}
                  maxLength={180}
                />
              </label>
              <label>
                Descreva a situação
                <textarea
                  name="description"
                  placeholder="Conte o que aconteceu e inclua um ponto de referência, se possível."
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                />
              </label>
              <p className="helper-text">
                Não inclua dados sensíveis. Este registro é uma simulação local de atendimento.
              </p>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button primary">Registrar solicitação</button>
            </form>
          )}
        </Modal>
      )}
    </div>
  )
}
