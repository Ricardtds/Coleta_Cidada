import { useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Grid2X2,
  Home as HomeIcon,
  MapPin,
  Megaphone,
  Recycle,
  RefreshCw,
  Route,
  Trash2,
  Truck,
} from 'lucide-react'
import { DemoNote, Modal, RouteMap } from './components'
import {
  formatAddress,
  nextCollection,
  routeStops,
  routeStopsForAddress,
  schedule,
  type User,
} from './domain'

export function HomePage({
  user,
  navigate,
  now,
}: {
  user: User
  navigate: (route: string) => void
  now: Date
}) {
  const next = nextCollection(now)
  return (
    <div className="home-page">
      <button
        className="next-card"
        onClick={() => navigate('calendario')}
        aria-label={`Próxima coleta: ${next.display}. Ver calendário`}
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/caminhao.jpg`}
          alt="Caminhão verde de coleta"
        />
        <div className="next-card-info">
          <h2>Próxima coleta</h2>
          <strong className="time-pill">
            <CalendarDays size={22} />
            {next.display}
          </strong>
          <span className="waste-caption">
            {next.type === 'reciclavel' ? <Recycle size={22} /> : <Trash2 size={22} />}
            <span>{next.type === 'reciclavel' ? 'Coleta seletiva' : 'Resíduos domiciliares'}</span>
          </span>
        </div>
      </button>
      <div className="quick-links">
        {[
          { id: 'calendario', label: 'Calendário', Icon: CalendarDays },
          { id: 'rastreamento', label: 'Rastreamento', Icon: MapPin },
          { id: 'avisos', label: 'Avisos', Icon: Megaphone },
          { id: 'servicos', label: 'Serviços', Icon: Grid2X2 },
        ].map(({ id, label, Icon }) => (
          <button key={id} className={`quick-link ${id}`} onClick={() => navigate(id)}>
            <Icon size={30} strokeWidth={1.8} />
            <span>{label}</span>
            <ChevronRight size={19} />
          </button>
        ))}
      </div>
      <section className="track-promo">
        <div>
          <span className="eyebrow">MAIS PERTO DE VOCÊ</span>
          <h2>Acompanhe o caminhão</h2>
          <p>Veja a localização e a previsão de chegada.</p>
          <button className="button primary small" onClick={() => navigate('rastreamento')}>
            Ver rastreamento <ChevronRight size={17} />
          </button>
        </div>
        <img
          src={`${import.meta.env.BASE_URL}assets/mapa.jpg`}
          alt="Ilustração do trajeto do caminhão pelo bairro"
        />
      </section>
      <button className="city-notice" onClick={() => navigate('avisos')}>
        <HomeIcon size={32} />
        <span>
          <strong>Avisos da prefeitura</strong>
          <small>Coleta antecipada no feriado</small>
        </span>
        <ChevronRight size={22} />
      </button>
      <p className="city-caption">
        <MapPin size={14} />
        {user.address.city} · {user.address.neighborhood}
      </p>
    </div>
  )
}

export function CalendarPage({
  user,
  now,
  editAddress,
}: {
  user: User
  now: Date
  editAddress: () => void
}) {
  const [filter, setFilter] = useState('todos')
  const [selected, setSelected] = useState<(typeof schedule)[number] | null>(null)
  const next = nextCollection(now, filter)
  return (
    <div className="calendar-page">
      <button className="address-select" onClick={editAddress}>
        <MapPin size={27} />
        <span>{formatAddress(user.address)}</span>
        <ChevronDown size={21} />
      </button>
      <section className="schedule-card">
        <div className="section-heading">
          <CalendarDays size={33} />
          <div>
            <h2>Programação semanal</h2>
            <p>Dias e horários da coleta no seu bairro</p>
          </div>
        </div>
        <div className="schedule-list">
          {schedule
            .filter((item) => filter === 'todos' || item.type === filter)
            .map((item) => (
              <button
                className={`schedule-row ${item.type} ${item.day === now.getDay() ? 'today' : ''}`}
                key={item.day}
                onClick={() => setSelected(item)}
                aria-label={`${item.label}, ${item.time}, ${item.type === 'reciclavel' ? 'coleta seletiva' : 'resíduos domiciliares'}${item.day === now.getDay() ? ', hoje' : ''}`}
              >
                {item.day === now.getDay() && <span className="today-label">HOJE</span>}
                <span className="day-label">{item.label}</span>
                <span className="schedule-time">
                  <Clock3 size={16} />
                  {item.time}
                </span>
                <span className="schedule-type">
                  {item.type === 'reciclavel' ? <Recycle size={27} /> : <Trash2 size={25} />}
                  <span>
                    {item.type === 'reciclavel' ? (
                      'Coleta seletiva'
                    ) : (
                      <>
                        Resíduos
                        <br />
                        domiciliares
                      </>
                    )}
                  </span>
                </span>
              </button>
            ))}
        </div>
        <p className="schedule-hint">Toque em um dia para ver as orientações.</p>
      </section>
      <div className="calendar-filters" role="group" aria-label="Filtrar tipo de coleta">
        <button
          aria-pressed={filter === 'domiciliar'}
          className={filter === 'domiciliar' ? 'selected' : ''}
          onClick={() => setFilter(filter === 'domiciliar' ? 'todos' : 'domiciliar')}
        >
          <Trash2 size={25} />
          Domiciliar
        </button>
        <button
          aria-pressed={filter === 'reciclavel'}
          className={filter === 'reciclavel' ? 'selected' : ''}
          onClick={() => setFilter(filter === 'reciclavel' ? 'todos' : 'reciclavel')}
        >
          <Recycle size={29} />
          Recicláveis
        </button>
      </div>
      {filter !== 'todos' && (
        <button className="text-button clear-filter" onClick={() => setFilter('todos')}>
          Mostrar todas as coletas
        </button>
      )}
      <div className="calendar-next">
        <img src={`${import.meta.env.BASE_URL}assets/caminhao.jpg`} alt="" />
        <div>
          <h2>Próxima coleta:</h2>
          <strong className="time-pill">{next.display}</strong>
        </div>
      </div>
      <DemoNote>Programação demonstrativa para {user.address.neighborhood}</DemoNote>
      {selected && (
        <Modal title={`${selected.label}, às ${selected.time}`} onClose={() => setSelected(null)}>
          <div className="collection-detail">
            <span className="detail-icon">
              {selected.type === 'reciclavel' ? <Recycle size={42} /> : <Trash2 size={42} />}
            </span>
            <h3>{selected.type === 'reciclavel' ? 'Coleta seletiva' : 'Resíduos domiciliares'}</h3>
            <p>
              {selected.type === 'reciclavel'
                ? 'Separe papel, plástico, metal e vidro. Mantenha os materiais limpos e secos e proteja os objetos cortantes.'
                : 'Acondicione os resíduos em sacos bem fechados. Evite deixar líquidos ou materiais cortantes soltos.'}
            </p>
            <div className="info-box">
              <Clock3 size={22} />
              <span>
                Disponibilize os resíduos até <strong>30 minutos antes</strong> do horário da
                coleta.
              </span>
            </div>
            <p className="helper-text">
              Endereço de referência: {formatAddress(user.address)}. Horário de demonstração.
            </p>
            <button className="button primary" onClick={() => setSelected(null)}>
              Entendi
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export type Tracking = { step: number; updatedAt: Date; loading: boolean }
export function TrackingPage({
  tracking,
  updateLocation,
  navigate,
  address,
  neighborhood,
}: {
  tracking: Tracking
  updateLocation: () => void
  navigate: (route: string) => void
  address: User['address']
  neighborhood: string
}) {
  const atHome = tracking.step === 2
  const done = tracking.step === routeStops.length - 1
  const passedHome = tracking.step > 2 && !done
  const personalizedStops = routeStopsForAddress(address)
  const currentAddress = personalizedStops[Math.min(tracking.step, personalizedStops.length - 1)]
  const nextAddress = personalizedStops[Math.min(tracking.step + 1, personalizedStops.length - 1)]
  return (
    <div className="tracking-page">
      <div className="update-stamp">
        <RefreshCw size={19} />
        <span className="update-time">
          Última atualização:{' '}
          <strong>
            {tracking.updatedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </strong>
        </span>
        <span className="current-location" aria-label={`Local atual: ${currentAddress}`}>
          <MapPin size={15} />
          <span>Local: {currentAddress}</span>
        </span>
      </div>
      <RouteMap step={tracking.step} address={formatAddress(address)} />
      <div className="route-banner">
        <Truck size={32} />
        <strong>Linha do bairro {neighborhood}</strong>
        <span className={`status-pill ${passedHome || done ? 'collection-passed' : ''}`}>
          <span className="live-dot" />
          {done
            ? 'Rota concluída'
            : passedHome
              ? 'Já passou da sua casa'
              : atHome
                ? 'Na sua casa'
                : 'A caminho'}
        </span>
      </div>
      <div className="tracking-details" aria-live="polite">
        <div>
          <span className="detail-icon blue">
            <MapPin size={31} />
          </span>
          <span>
            <strong>Próxima rua:</strong>
            <span className="detail-value">{nextAddress}</span>
          </span>
        </div>
        <div className={passedHome || done ? 'collection-status' : ''}>
          <span className="detail-icon">
            <Clock3 size={31} />
          </span>
          <span>
            <strong>
              {passedHome || done ? 'Status da coleta:' : 'Previsão até sua casa:'}
            </strong>
            <span className="eta">
              {done
                ? 'Coleta realizada'
                : atHome
                  ? 'Chegou agora'
                  : passedHome
                    ? 'Coleta realizada'
                    : `${[12, 8][tracking.step]} min`}
            </span>
            {atHome && <span className="tracking-state">O caminhão está no seu endereço.</span>}
            {(passedHome || done) && (
              <span className="tracking-state">A coleta já foi realizada na sua casa.</span>
            )}
          </span>
        </div>
      </div>
      <button className="button primary" onClick={() => navigate('itinerario')}>
        Ver itinerário completo <ChevronRight size={20} />
      </button>
      <button className="button blue" disabled={tracking.loading} onClick={updateLocation}>
        <RefreshCw size={21} className={tracking.loading ? 'spinning' : ''} />
        {tracking.loading
          ? 'Atualizando…'
          : done
            ? 'Reiniciar simulação'
            : 'Atualizar localização'}
      </button>
      <DemoNote>Rastreamento simulado. Atualize para avançar a rota.</DemoNote>
    </div>
  )
}

export function ItineraryPage({
  tracking,
  navigate,
  address,
}: {
  tracking: Tracking
  navigate: (route: string) => void
  address: User['address']
}) {
  const done = tracking.step === routeStops.length - 1
  const personalizedStops = routeStopsForAddress(address)
  return (
    <div className="itinerary-page">
      <div className="info-box">
        <Route size={25} />
        <span>
          Trajeto de demonstração com <strong>{routeStops.length} pontos de coleta</strong>, em rota aberta.
        </span>
      </div>
      <ol className="itinerary-list">
        {personalizedStops.map((stop, i) => {
          const passed = done || i < tracking.step
          const active = i === tracking.step && !done
          return (
            <li key={`${stop}-${i}`} className={passed ? 'passed' : active ? 'current' : ''}>
              <span className="stop-dot">
                {passed ? <Check size={19} /> : active ? <Truck size={20} /> : i + 1}
              </span>
              <div>
                <h2>{stop}</h2>
                <p>
                  {passed
                    ? 'Coleta realizada'
                    : active
                      ? 'Caminhão neste trecho'
                      : 'Aguardando coleta'}
                </p>
              </div>
              {active && <span className="live-dot" />}
            </li>
          )
        })}
      </ol>
      <button className="button primary" onClick={() => navigate('rastreamento')}>
        Voltar ao mapa <ArrowRight size={19} />
      </button>
      <DemoNote />
    </div>
  )
}
