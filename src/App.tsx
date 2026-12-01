import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, MapPin, Truck, X } from 'lucide-react'
import Auth from './Auth'
import { BottomNav, Brand, Header } from './components'
import {
  CalendarPage,
  HomePage,
  ItineraryPage,
  TrackingPage,
  type Tracking,
} from './CollectionPages'
import { NoticesPage, ServicesPage } from './CommunityPages'
import Profile, { AddressModal } from './Profile'
import { loadState, notices, routeStops, STORAGE_KEY, type AppState } from './domain'

const publicPages = ['boas-vindas', 'entrar', 'cadastro']
const privatePages = [
  'inicio',
  'calendario',
  'rastreamento',
  'perfil',
  'itinerario',
  'avisos',
  'servicos',
]
function readRoute() {
  return window.location.hash.replace(/^#\/?/, '').split('?')[0] || 'boas-vindas'
}
export default function App() {
  const [state, setState] = useState<AppState>(loadState)
  const [route, setRoute] = useState(() =>
    window.location.hash ? readRoute() : state.sessionId ? 'inicio' : 'boas-vindas',
  )
  const [toast, setToast] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [addressOpen, setAddressOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const [tracking, setTracking] = useState<Tracking>({
    step: 0,
    updatedAt: new Date(),
    loading: false,
  })
  const trackingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const navigate = useCallback((next: string) => {
    window.location.hash = `/${next}`
    setRoute(next)
  }, [])
  const update = useCallback((recipe: (state: AppState) => AppState) => setState(recipe), [])
  const notify = useCallback((message: string) => {
    clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = setTimeout(() => setToast(''), 4200)
  }, [])
  const page = !state.sessionId && !publicPages.includes(route) ? 'boas-vindas' : route
  const user =
    state.users.find((u) => u.id === state.sessionId) || state.users.find((u) => u.id === 'guest')!
  const unread = notices.some((n) => !state.readNotices.includes(n.id))
  useEffect(() => {
    const handler = () => setRoute(readRoute())
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [state])
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(
    () => () => {
      clearTimeout(trackingTimer.current)
      clearTimeout(toastTimer.current)
    },
    [],
  )
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.getElementById('page-title')?.focus({ preventScroll: true })
    document.title = `${({ inicio: 'Início', calendario: 'Calendário', rastreamento: 'Rastreamento', perfil: 'Perfil', avisos: 'Avisos', servicos: 'Serviços', itinerario: 'Itinerário', entrar: 'Entrar', cadastro: 'Criar conta' } as Record<string, string>)[page] || 'Sua coleta na palma da mão'} · Coleta Cidadã`
  }, [page])
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', state.accessibility.largeText)
    document.documentElement.classList.toggle('high-contrast', state.accessibility.highContrast)
    document.documentElement.classList.toggle('reduced-motion', state.accessibility.reducedMotion)
  }, [state.accessibility])
  function updateLocation() {
    if (tracking.loading) return
    setTracking((t) => ({ ...t, loading: true }))
    trackingTimer.current = setTimeout(() => {
      setTracking((t) => ({
        step: t.step >= routeStops.length - 1 ? 0 : t.step + 1,
        loading: false,
        updatedAt: new Date(),
      }))
      notify('Localização simulada atualizada.')
    }, 650)
  }
  const titles: Record<string, string> = {
    inicio: `Olá, ${user.name.split(' ')[0]}`,
    calendario: 'Calendário da coleta',
    rastreamento: 'Rastreamento',
    perfil: 'Perfil',
    itinerario: 'Itinerário completo',
    avisos: 'Avisos',
    servicos: 'Serviços',
  }
  const publicPage = publicPages.includes(page)
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        Pular para o conteúdo
      </a>
      <div className={`app-shell ${publicPage ? 'public-shell' : ''}`}>
        {storageError && (
          <p className="storage-warning" role="alert">
            O navegador não permitiu salvar os dados. As alterações serão mantidas apenas enquanto o
            aplicativo estiver aberto.
          </p>
        )}
        {publicPage ? (
          <Auth
            key={page}
            page={page}
            state={state}
            update={update}
            navigate={navigate}
            notify={notify}
          />
        ) : (
          <>
            {['inicio', 'rastreamento', 'itinerario', 'avisos', 'servicos'].includes(page) && (
              <Brand />
            )}
            <main className={`app-content ${page}-content`} id="main-content" tabIndex={-1}>
              <Header
                title={titles[page] || 'Página não encontrada'}
                back={
                  page !== 'inicio' && page !== 'perfil'
                    ? () => navigate(page === 'itinerario' ? 'rastreamento' : 'inicio')
                    : undefined
                }
                onNotices={page !== 'avisos' ? () => navigate('avisos') : undefined}
                unread={unread}
                subtitle={
                  page === 'inicio' ? (
                    <button className="location-link" onClick={() => setAddressOpen(true)}>
                      <MapPin size={20} />
                      Bairro {user.address.neighborhood}
                    </button>
                  ) : page === 'rastreamento' ? (
                    <>
                      <Truck size={18} />
                      {tracking.step === routeStops.length - 1
                        ? 'Rota concluída'
                        : 'Caminhão em operação'}
                    </>
                  ) : undefined
                }
              />
              {page === 'inicio' && <HomePage user={user} navigate={navigate} now={now} />}
              {page === 'calendario' && (
                <CalendarPage user={user} now={now} editAddress={() => setAddressOpen(true)} />
              )}
              {page === 'rastreamento' && (
                <TrackingPage
                  tracking={tracking}
                  updateLocation={updateLocation}
                  navigate={navigate}
                  address={user.address}
                  neighborhood={user.address.neighborhood}
                />
              )}
              {page === 'itinerario' && (
                <ItineraryPage tracking={tracking} navigate={navigate} address={user.address} />
              )}
              {page === 'perfil' && (
                <Profile
                  user={user}
                  state={state}
                  update={update}
                  navigate={navigate}
                  notify={notify}
                  editAddress={() => setAddressOpen(true)}
                />
              )}
              {page === 'avisos' && <NoticesPage state={state} update={update} />}
              {page === 'servicos' && <ServicesPage user={user} state={state} update={update} />}
              {!privatePages.includes(page) && (
                <div className="empty-state">
                  <MapPin size={42} />
                  <p>Esse caminho não foi encontrado.</p>
                  <button className="button primary" onClick={() => navigate('inicio')}>
                    Voltar ao início
                  </button>
                </div>
              )}
            </main>
            <BottomNav current={page} navigate={navigate} />
          </>
        )}
        {addressOpen && (
          <AddressModal
            user={user}
            update={update}
            onClose={() => setAddressOpen(false)}
            notify={notify}
          />
        )}
      </div>
      <div className="toast-region" aria-live="polite" role="status">
        {toast && (
          <div className="toast">
            <CheckCircle2 size={21} />
            <span>{toast}</span>
            <button
              className="icon-button"
              aria-label="Dispensar mensagem"
              onClick={() => setToast('')}
            >
              <X size={18} />
            </button>
          </div>
        )}
      </div>
    </>
  )
}
