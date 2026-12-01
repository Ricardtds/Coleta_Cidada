import { useState, type FormEvent } from 'react'
import {
  Accessibility,
  Bell,
  CalendarDays,
  CircleHelp,
  Globe2,
  LocateFixed,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Route,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Truck,
  UserRound,
} from 'lucide-react'
import { Modal, RowButton, Toggle } from './components'
import { validEmail, type Address, type AppState, type User } from './domain'

type Props = {
  user: User
  state: AppState
  update: (recipe: (state: AppState) => AppState) => void
  navigate: (route: string) => void
  notify: (message: string) => void
  editAddress: () => void
}
const faqs = [
  [
    'Como consultar o dia da coleta?',
    'Abra o Calendário para ver a programação semanal do seu bairro. Você pode filtrar a coleta domiciliar ou a coleta de recicláveis e tocar em um dia para ver as orientações.',
  ],
  [
    'O caminhão é rastreado em tempo real?',
    'Neste protótipo, o trajeto é simulado. Toque em Atualizar localização para avançar o caminhão no mapa e acompanhar as etapas no itinerário. Uma versão de produção precisaria de integração com o GPS da frota.',
  ],
  [
    'Como separar os materiais recicláveis?',
    'Separe papel, plástico, metal e vidro limpos e secos. Embale materiais cortantes com cuidado e identifique a embalagem. Não misture resíduos orgânicos aos recicláveis.',
  ],
  [
    'Como alterar meu endereço?',
    'No Perfil, toque em Endereço principal. Você também pode tocar no endereço exibido no Calendário. O endereço é salvo neste navegador.',
  ],
  [
    'Minha solicitação foi enviada à prefeitura?',
    'Não. O registro de serviços é uma demonstração local, com um protocolo fictício. Nenhuma informação é enviada à prefeitura.',
  ],
]
export default function Profile({ user, state, update, navigate, notify, editAddress }: Props) {
  const [modal, setModal] = useState<string | null>(null)
  const [error, setError] = useState('')
  const guest = user.id === 'guest'
  function editAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim().toLowerCase()
    if (name.length < 3 || !validEmail(email)) {
      setError('Informe um nome e um e-mail válidos.')
      return
    }
    if (state.users.some((u) => u.id !== user.id && u.email === email)) {
      setError('Este e-mail já pertence a outra conta neste navegador.')
      return
    }
    update((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === user.id ? { ...u, name, email } : u)),
    }))
    setModal(null)
    notify('Seus dados foram atualizados.')
  }
  const notificationItems = [
    { key: 'collection' as const, label: 'Avisos da coleta', Icon: Truck },
    { key: 'route' as const, label: 'Mudanças no itinerário', Icon: Route },
    { key: 'reminder' as const, label: 'Lembrete da próxima coleta', Icon: CalendarDays },
  ]
  return (
    <div className="profile-page">
      <RowButton
        className="identity-card"
        icon={
          <span className="avatar">
            <UserRound size={45} />
          </span>
        }
        detail={guest ? 'Entre ou crie sua conta' : user.email}
        onClick={() => {
          if (guest) navigate('entrar')
          else {
            setModal('account')
            setError('')
          }
        }}
      >
        {user.name}
      </RowButton>
      <RowButton
        className="profile-address"
        icon={<MapPin size={36} />}
        detail={`Bairro ${user.address.neighborhood}, ${user.address.city}`}
        onClick={editAddress}
      >
        Endereço principal
      </RowButton>
      <section className="profile-section notification-settings">
        <h2>
          <span className="section-icon">
            <Bell size={28} />
          </span>
          Notificações
        </h2>
        {notificationItems.map(({ key, label, Icon }) => (
          <Toggle
            key={key}
            label={label}
            checked={state.notifications[key]}
            icon={<Icon size={25} />}
            onChange={() => {
              update((s) => ({
                ...s,
                notifications: { ...s.notifications, [key]: !s.notifications[key] },
              }))
              notify('Preferência salva neste navegador.')
            }}
          />
        ))}
      </section>
      <section className="profile-section blue-section">
        <h2>
          <span className="section-icon">
            <Settings size={28} />
          </span>
          Preferências
        </h2>
        <RowButton icon={<Globe2 size={23} />} onClick={() => setModal('language')}>
          Idioma
        </RowButton>
        <RowButton icon={<Accessibility size={23} />} onClick={() => setModal('accessibility')}>
          Acessibilidade
        </RowButton>
        <RowButton icon={<ShieldCheck size={23} />} onClick={() => setModal('privacy')}>
          Privacidade
        </RowButton>
      </section>
      <section className="profile-section blue-section">
        <h2>
          <span className="section-icon">
            <TriangleAlert size={28} />
          </span>
          Ajuda e suporte
        </h2>
        <RowButton icon={<MessageSquare size={23} />} onClick={() => setModal('help')}>
          Central de ajuda
        </RowButton>
        <RowButton icon={<CircleHelp size={23} />} onClick={() => setModal('faq')}>
          Perguntas frequentes
        </RowButton>
      </section>
      <button className="logout-button" onClick={() => setModal('logout')}>
        <LogOut size={26} />
        {guest ? 'Sair do modo visitante' : 'Sair da conta'}
      </button>
      <p className="helper-text centered">Coleta Cidadã · versão de demonstração 1.0</p>
      {modal === 'account' && (
        <Modal title="Meus dados" onClose={() => setModal(null)}>
          <form className="form" onSubmit={editAccount}>
            <label>
              <span>
                <UserRound size={19} />
                Nome completo
              </span>
              <input
                name="name"
                defaultValue={user.name}
                required
                minLength={3}
                maxLength={70}
                autoComplete="name"
              />
            </label>
            <label>
              <span>
                <Mail size={19} />
                E-mail
              </span>
              <input
                name="email"
                type="email"
                defaultValue={user.email}
                required
                maxLength={100}
                autoComplete="email"
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button className="button primary">Salvar alterações</button>
          </form>
        </Modal>
      )}
      {modal === 'language' && (
        <Modal title="Idioma" onClose={() => setModal(null)}>
          <label className="language-option">
            <input type="radio" checked readOnly name="language" />
            Português (Brasil)<span className="badge">Ativo</span>
          </label>
          <p className="helper-text">O protótipo está disponível em português brasileiro.</p>
          <button className="button primary" onClick={() => setModal(null)}>
            Concluir
          </button>
        </Modal>
      )}
      {modal === 'accessibility' && (
        <Modal title="Acessibilidade" onClose={() => setModal(null)}>
          <p>Adapte o aplicativo para uma leitura mais confortável.</p>
          {[
            { key: 'largeText' as const, label: 'Texto ampliado' },
            { key: 'highContrast' as const, label: 'Alto contraste' },
            { key: 'reducedMotion' as const, label: 'Reduzir animações' },
          ].map(({ key, label }) => (
            <Toggle
              key={key}
              label={label}
              checked={state.accessibility[key]}
              onChange={() =>
                update((s) => ({
                  ...s,
                  accessibility: { ...s.accessibility, [key]: !s.accessibility[key] },
                }))
              }
            />
          ))}
          <p className="helper-text">
            As alterações são aplicadas imediatamente e salvas neste navegador.
          </p>
          <button className="button primary" onClick={() => setModal(null)}>
            Concluir
          </button>
        </Modal>
      )}
      {modal === 'privacy' && (
        <Modal title="Sua privacidade" onClose={() => setModal(null)}>
          <div className="prose">
            <ShieldCheck size={38} />
            <h3>Seus dados ficam neste dispositivo</h3>
            <p>
              Este protótipo armazena contas de exemplo, endereços, preferências e solicitações no
              armazenamento local do navegador. Não há envio de dados a servidores ou à prefeitura.
            </p>
            <p>
              As senhas de cadastro são armazenadas como um resumo SHA-256, nunca como texto
              simples. Isso serve apenas para demonstrar o acesso local, sem oferecer a segurança de
              uma autenticação de produção.
            </p>
            <p>
              As opções de notificação salvam suas preferências, mas não enviam notificações fora do
              aplicativo.
            </p>
            <button className="button outline danger" onClick={() => setModal('clear')}>
              Apagar dados deste protótipo
            </button>
          </div>
        </Modal>
      )}
      {modal === 'clear' && (
        <Modal title="Apagar dados locais?" onClose={() => setModal(null)}>
          <p>
            Isso remove as contas criadas, os endereços, as preferências e o histórico de serviços
            deste protótipo neste navegador. Esta ação não pode ser desfeita.
          </p>
          <button
            className="button danger-solid"
            onClick={() => {
              localStorage.removeItem('coleta-cidada:v1')
              window.location.hash = '/boas-vindas'
              window.location.reload()
            }}
          >
            Apagar todos os dados
          </button>
          <button className="button soft" onClick={() => setModal('privacy')}>
            Cancelar
          </button>
        </Modal>
      )}
      {modal === 'help' && (
        <Modal title="Central de ajuda" onClose={() => setModal(null)}>
          <div className="prose">
            <MessageSquare size={35} />
            <h3>Como podemos ajudar?</h3>
            <p>Encontre orientações sobre a coleta, o calendário e o uso do aplicativo.</p>
            <RowButton icon={<CircleHelp size={25} />} onClick={() => setModal('faq')}>
              Ver perguntas frequentes
            </RowButton>
            <RowButton
              icon={<Truck size={25} />}
              onClick={() => {
                setModal(null)
                navigate('servicos')
              }}
            >
              Registrar uma solicitação
            </RowButton>
            <div className="info-box">
              Este é um canal demonstrativo. Para atendimento real, consulte os canais oficiais da
              prefeitura do seu município.
            </div>
          </div>
        </Modal>
      )}
      {modal === 'faq' && (
        <Modal title="Perguntas frequentes" onClose={() => setModal(null)}>
          <div className="faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </Modal>
      )}
      {modal === 'logout' && (
        <Modal
          title={guest ? 'Sair do modo visitante?' : 'Sair da conta?'}
          onClose={() => setModal(null)}
        >
          <p>Suas informações e preferências continuarão salvas neste navegador.</p>
          <button
            className="button primary"
            onClick={() => {
              update((s) => ({ ...s, sessionId: null }))
              navigate('boas-vindas')
              notify('Você saiu do aplicativo.')
            }}
          >
            Sim, sair
          </button>
          <button className="button soft" onClick={() => setModal(null)}>
            Continuar no aplicativo
          </button>
        </Modal>
      )}
    </div>
  )
}

export function AddressModal({
  user,
  update,
  onClose,
  notify,
}: {
  user: User
  update: Props['update']
  onClose: () => void
  notify: Props['notify']
}) {
  const [error, setError] = useState('')
  const [locating, setLocating] = useState(false)
  const [gpsLocation, setGpsLocation] = useState(user.address.location)
  const [locationMessage, setLocationMessage] = useState('')
  const [formAddress, setFormAddress] = useState<Address>(user.address)
  function useCurrentLocation() {
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      setError(
        'O GPS do celular exige HTTPS. Abra o aplicativo por um endereço https:// ou publique-o em um domínio seguro.',
      )
      return
    }
    if (!navigator.geolocation) {
      setError('Este aparelho não disponibilizou o GPS para o aplicativo.')
      return
    }
    setError('')
    setLocationMessage('')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const location = { latitude: coords.latitude, longitude: coords.longitude }
        setGpsLocation(location)
        try {
          const query = new URLSearchParams({
            lat: String(coords.latitude),
            lon: String(coords.longitude),
            format: 'jsonv2',
            addressdetails: '1',
            'accept-language': 'pt-BR',
          })
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${query.toString()}`,
            { headers: { Accept: 'application/json' } },
          )
          if (!response.ok) throw new Error('Falha ao consultar o endereço')
          const data = (await response.json()) as {
            address?: Record<string, string | undefined>
          }
          const address = data.address
          if (!address) throw new Error('Endereço não encontrado')
          setFormAddress((current) => ({
            ...current,
            street: address.road || address.pedestrian || current.street,
            number: address.house_number || current.number,
            neighborhood:
              address.suburb || address.neighbourhood || address.quarter || current.neighborhood,
            city: address.city || address.town || address.village || current.city,
            location,
          }))
          setLocationMessage('Endereço preenchido pela localização. Confira os campos e salve.')
        } catch {
          setLocationMessage('Localização recebida, mas não foi possível preencher o endereço automaticamente.')
        } finally {
          setLocating(false)
        }
      },
      (positionError) => {
        setLocating(false)
        setError(
          positionError.code === positionError.PERMISSION_DENIED
            ? 'Permita o acesso à localização para usar o GPS.'
            : 'Não foi possível obter sua localização agora.',
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }
  function updateField(field: Exclude<keyof Address, 'location'>, value: string) {
    setFormAddress((current) => ({ ...current, [field]: value }))
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const address = {
      street: String(data.get('street')).trim(),
      number: String(data.get('number')).trim(),
      complement: String(data.get('complement')).trim(),
      neighborhood: String(data.get('neighborhood')).trim(),
      city: String(data.get('city')).trim(),
      location: gpsLocation,
    }
    if (!address.street || !address.number || !address.neighborhood || !address.city) {
      setError('Preencha rua, número, bairro e cidade.')
      return
    }
    update((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? { ...u, address } : u)) }))
    onClose()
    notify('Endereço atualizado com sucesso.')
  }
  return (
    <Modal title="Endereço principal" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label>
          Rua
          <input
            name="street"
            value={formAddress.street}
            onChange={(event) => updateField('street', event.target.value)}
            required
            maxLength={100}
            autoComplete="address-line1"
          />
        </label>
        <div className="form-columns">
          <label>
            Número
            <input
              name="number"
              value={formAddress.number}
              onChange={(event) => updateField('number', event.target.value)}
              required
              maxLength={12}
            />
          </label>
          <label>
            Complemento
            <input
              name="complement"
              value={formAddress.complement}
              onChange={(event) => updateField('complement', event.target.value)}
              placeholder="Opcional"
              maxLength={50}
              autoComplete="address-line2"
            />
          </label>
        </div>
        <label>
          Bairro
          <input
            name="neighborhood"
            value={formAddress.neighborhood}
            onChange={(event) => updateField('neighborhood', event.target.value)}
            required
            maxLength={60}
          />
        </label>
        <label>
          Cidade
          <input
            name="city"
            value={formAddress.city}
            onChange={(event) => updateField('city', event.target.value)}
            required
            maxLength={60}
            autoComplete="address-level2"
          />
        </label>
        <button className="button soft small gps-button" type="button" onClick={useCurrentLocation} disabled={locating}>
          <LocateFixed size={19} />
          {locating ? 'Obtendo localização…' : 'Usar minha localização'}
        </button>
        {locationMessage && (
          <p className="gps-message" role="status">
            {locationMessage}
          </p>
        )}
        <p className="helper-text">
          O GPS envia suas coordenadas junto ao endereço. A programação e a rota são exemplos, sem
          consulta aos serviços do município.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary">Salvar endereço</button>
      </form>
    </Modal>
  )
}
