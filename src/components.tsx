import { useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  ChevronRight,
  Home,
  MapPin,
  UserRound,
  X,
  Truck,
  Check,
} from 'lucide-react'

export function Brand() {
  return (
    <img
      className="brand"
      src={`${import.meta.env.BASE_URL}assets/marca.jpg`}
      alt="Coleta Cidadã — Coleta de resíduos do seu município"
    />
  )
}
export function Waves() {
  return (
    <svg className="waves" viewBox="0 0 500 65" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 28Q70 60 195 31T350 30T500 9V65H0" fill="#afe7c0" />
      <path d="M0 42Q100 66 220 43T380 40T500 29V65H0" fill="#d6f5e6" />
    </svg>
  )
}
export function Header({
  title,
  subtitle,
  back,
  onNotices,
  unread = false,
}: {
  title: string
  subtitle?: ReactNode
  back?: () => void
  onNotices?: () => void
  unread?: boolean
}) {
  return (
    <header className="page-header">
      {back && (
        <button className="icon-button back-button" aria-label="Voltar" onClick={back}>
          <ArrowLeft size={22} />
        </button>
      )}
      <div className="header-text">
        <h1 tabIndex={-1} id="page-title">
          {title}
        </h1>
        {subtitle && <div className="subtitle">{subtitle}</div>}
      </div>
      {onNotices && (
        <button
          className="icon-button notification-button"
          aria-label={unread ? 'Avisos, há novidades' : 'Avisos'}
          onClick={onNotices}
        >
          <Bell size={29} />
          {unread && <span className="notification-dot" />}
        </button>
      )}
    </header>
  )
}
export function BottomNav({
  current,
  navigate,
}: {
  current: string
  navigate: (route: string) => void
}) {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      {[
        { id: 'inicio', label: 'Início', Icon: Home },
        { id: 'calendario', label: 'Calendário', Icon: CalendarDays },
        { id: 'rastreamento', label: 'Rastreamento', Icon: MapPin },
        { id: 'perfil', label: 'Perfil', Icon: UserRound },
      ].map(({ id, label, Icon }) => (
        <a
          href={`#/${id}`}
          key={id}
          className={
            current === id || (id === 'rastreamento' && current === 'itinerario') ? 'active' : ''
          }
          aria-current={current === id ? 'page' : undefined}
          onClick={(e) => {
            e.preventDefault()
            navigate(id)
          }}
        >
          <Icon size={27} strokeWidth={1.8} />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
export function RowButton({
  icon,
  children,
  onClick,
  className = '',
  detail,
}: {
  icon?: ReactNode
  children: ReactNode
  onClick: () => void
  className?: string
  detail?: string
}) {
  return (
    <button type="button" className={`row-button ${className}`} onClick={onClick}>
      {icon}
      <span>
        {children}
        {detail && <small>{detail}</small>}
      </span>
      <ChevronRight size={20} />
    </button>
  )
}
export function Toggle({
  label,
  checked,
  onChange,
  icon,
}: {
  label: string
  checked: boolean
  onChange: () => void
  icon?: ReactNode
}) {
  return (
    <div className="toggle-row">
      {icon}
      <span>{label}</span>
      <button
        type="button"
        className={`toggle ${checked ? 'on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
      >
        <span />
      </button>
    </div>
  )
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const node = dialog.current!
    const focused = document.activeElement as HTMLElement | null
    node.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = previousOverflow
      focused?.focus()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault()
        closeRef.current()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect()
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose()
        }
      }}
    >
      <div className="modal-header">
        <h2 id="modal-title">{title}</h2>
        <button className="icon-button" aria-label="Fechar" onClick={onClose}>
          <X size={22} />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  )
}
export function RouteMap({ step = 0 }: { step?: number }) {
  const positions = [
    { x: 189, y: 159 },
    { x: 259, y: 151 },
    { x: 320, y: 130 },
    { x: 370, y: 91 },
  ]
  const position = positions[Math.min(step, 3)]!
  return (
    <div className="route-map">
      <svg
        viewBox="0 0 460 260"
        role="img"
        aria-label={`Mapa ilustrativo: caminhão na etapa ${step + 1} de 4 da rota simulada do bairro Centro`}
      >
        <defs>
          <pattern
            id="blocks"
            width="90"
            height="80"
            patternTransform="rotate(-18)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="90" height="80" fill="#e8ecef" />
            <path d="M0 0H90M0 0V80" stroke="white" strokeWidth="9" />
          </pattern>
        </defs>
        <rect width="460" height="260" fill="url(#blocks)" />
        <path
          d="m13 58 43-15 18 48-43 16zM130 28l48-16 17 46-48 17zM346 167l48-16 18 47-48 16zM219 221l47-16 17 46-47 16z"
          fill="#c5e6ad"
        />
        <path d="M70-20 168 280M280-20 196 280M379-20 447 280" stroke="white" strokeWidth="9" />
        <path
          d="M49 204 115 196 118 174 179 162 237 157 251 149 316 138 316 108 369 96 370 74"
          fill="none"
          stroke="white"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path
          d="M49 204 115 196 118 174 179 162 237 157 251 149 316 138 316 108 369 96 370 74"
          fill="none"
          stroke="#12b734"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <circle cx="49" cy="204" r="10" fill="#0dbb43" stroke="white" strokeWidth="4" />
        <path
          d="M370 37c-24 0-22 26 0 47 22-21 24-47 0-47"
          fill="#40b818"
          stroke="white"
          strokeWidth="3"
        />
        <circle cx="370" cy="54" r="7" fill="white" />
        <g
          className="map-truck"
          style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
        >
          <circle r="31" fill="#19b34d" opacity=".15" />
          <circle className="map-pulse" r="23" fill="#19b34d" opacity=".15" />
          <rect
            x="-23"
            y="-22"
            width="32"
            height="27"
            rx="4"
            fill="#139438"
            stroke="#087b2a"
            strokeWidth="2"
          />
          <path d="M9-16h13l9 12V6H9" fill="#fff" stroke="#116356" strokeWidth="2" />
          <path d="M14-12h6l6 9H14" fill="#61b8cf" />
          <text x="-8" y="-2" textAnchor="middle" fill="white" fontSize="23">
            ♻
          </text>
          <circle cx="-13" cy="7" r="7" fill="#1e4248" />
          <circle cx="21" cy="7" r="7" fill="#1e4248" />
          <circle cx="-13" cy="7" r="3" fill="#a4bcc3" />
          <circle cx="21" cy="7" r="3" fill="#a4bcc3" />
        </g>
        <text x="22" y="240" fill="#52685d" fontSize="10" fontFamily="sans-serif">
          CENTRO · CRUZ DAS ALMAS
        </text>
      </svg>
      <span className="map-label">
        <span className="live-dot" />
        Rota demonstrativa
      </span>
    </div>
  )
}
export function Success({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="success-state">
      <div className="success-icon">
        <Check size={30} />
      </div>
      <h3>{title}</h3>
      {children}
    </div>
  )
}
export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <p className="demo-note">
      <Truck size={15} />
      {children || 'Demonstração · dados de coleta simulados'}
    </p>
  )
}
