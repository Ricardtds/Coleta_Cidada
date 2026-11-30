import { useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { Brand, Modal, Success, Waves } from './components'
import {
  defaultAddress,
  hashPassword,
  randomId,
  validCpf,
  validEmail,
  type AppState,
  type User,
} from './domain'

type Props = {
  page: string
  navigate: (route: string) => void
  state: AppState
  update: (recipe: (state: AppState) => AppState) => void
  notify: (message: string) => void
}
export default function Auth({ page, navigate, state, update, notify }: Props) {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [recoverySent, setRecoverySent] = useState(false)
  const register = page === 'cadastro'
  function enter(id: string) {
    update((s) => ({ ...s, sessionId: id }))
    navigate('inicio')
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '')
      .trim()
      .toLowerCase()
    const password = String(data.get('password') || '')
    try {
      if (register ? !validEmail(email) : !validEmail(email) && !validCpf(email)) {
        setError(register ? 'Digite um e-mail válido.' : 'Digite um e-mail ou CPF válido.')
        return
      }
      if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres.')
        return
      }
      if (register) {
        const name = String(data.get('name') || '').trim()
        if (name.length < 3) {
          setError('Informe seu nome com pelo menos 3 caracteres.')
          return
        }
        if (password !== data.get('confirmation')) {
          setError('As senhas não conferem. Verifique e tente novamente.')
          return
        }
        if (state.users.some((u) => u.email.toLowerCase() === email)) {
          setError('Este e-mail já está cadastrado neste navegador. Use a aba Entrar.')
          return
        }
        const cpf = String(data.get('cpf') || '').replace(/\D/g, '')
        if (cpf && !validCpf(cpf)) {
          setError('Confira os números do CPF ou deixe o campo em branco.')
          return
        }
        if (cpf && state.users.some((u) => u.cpf === cpf)) {
          setError('Este CPF já está cadastrado neste navegador.')
          return
        }
        const user: User = {
          id: randomId(),
          name,
          email,
          cpf,
          passwordHash: await hashPassword(password),
          address: { ...defaultAddress },
        }
        update((s) => ({ ...s, sessionId: user.id, users: [...s.users, user] }))
        notify('Conta de demonstração criada. Boas-vindas!')
        navigate('inicio')
      } else {
        const user = state.users.find(
          (u) =>
            u.id !== 'guest' &&
            (u.email.toLowerCase() === email ||
              (validCpf(email) && u.cpf === email.replace(/\D/g, ''))),
        )
        const matches =
          user?.id === 'demo'
            ? password === 'coleta123'
            : user?.passwordHash === (await hashPassword(password))
        if (!user || !matches) {
          setError('E-mail ou senha incorretos. Você também pode usar a conta de demonstração.')
          return
        }
        enter(user.id)
      }
    } catch {
      setError('Não foi possível acessar agora. Tente novamente ou continue sem login.')
    } finally {
      setBusy(false)
    }
  }
  if (page === 'boas-vindas')
    return (
      <main className="welcome-screen" id="main-content" tabIndex={-1}>
        <div className="welcome-image">
          <img
            src={`${import.meta.env.BASE_URL}assets/boas-vindas.jpg`}
            alt="Caminhão de coleta passando por uma cidade verde e arborizada"
          />
        </div>
        <div className="welcome-content">
          <span className="eyebrow">COLETA CIDADÃ</span>
          <h1>
            Sua coleta na
            <br />
            palma da mão
            <span className="heading-spark" aria-hidden="true">
              ✳
            </span>
          </h1>
          <p>Consulte dias e horários, acompanhe o caminhão e receba avisos de limpeza urbana.</p>
          <div className="welcome-actions">
            <button className="button primary" onClick={() => navigate('entrar')}>
              Entrar <ArrowRight size={21} />
            </button>
            <button className="button outline" onClick={() => navigate('cadastro')}>
              Criar conta
            </button>
            <button className="text-button" onClick={() => enter('guest')}>
              Continuar sem login
            </button>
          </div>
        </div>
        <Waves />
      </main>
    )
  return (
    <div className="auth-screen">
      <Brand />
      <main className="auth-content" id="main-content" tabIndex={-1}>
        <div className="auth-tabs">
          <button
            className="icon-button back-button"
            onClick={() => navigate('boas-vindas')}
            aria-label="Voltar"
          >
            <ArrowLeft size={22} />
          </button>
          <div className="segmented" aria-label="Acesso à conta">
            <button
              className={!register ? 'selected' : ''}
              onClick={() => {
                navigate('entrar')
                setError('')
              }}
            >
              Entrar
            </button>
            <button
              className={register ? 'selected' : ''}
              onClick={() => {
                navigate('cadastro')
                setError('')
              }}
            >
              Cadastrar
            </button>
          </div>
        </div>
        <button className="text-button guest-login" onClick={() => enter('guest')}>
          Continuar sem login
        </button>
        <h1 className="sr-only">{register ? 'Criar conta' : 'Entrar na sua conta'}</h1>
        <form className="form auth-form" onSubmit={submit} key={page}>
          {register && (
            <label>
              <span>
                <UserRound />
                Nome completo
              </span>
              <input
                name="name"
                placeholder="Como podemos chamar você?"
                autoComplete="name"
                required
                minLength={3}
                maxLength={70}
              />
            </label>
          )}
          <label>
            <span>
              <Mail />
              {register ? 'E-mail' : 'E-mail ou CPF'}
            </span>
            <input
              name="email"
              type={register ? 'email' : 'text'}
              placeholder={register ? 'Digite seu e-mail' : 'Digite seu e-mail ou CPF'}
              autoComplete={register ? 'email' : 'username'}
              required
              maxLength={100}
            />
          </label>
          {register && (
            <label>
              <span>
                CPF <small>(opcional)</small>
              </span>
              <input
                name="cpf"
                inputMode="numeric"
                placeholder="Use apenas dados de exemplo"
                maxLength={14}
              />
            </label>
          )}
          <label>
            <span>
              <LockKeyhole />
              Senha
            </span>
            <div className="password-input">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  register ? 'Crie uma senha de 6 ou mais caracteres' : 'Digite sua senha'
                }
                autoComplete={register ? 'new-password' : 'current-password'}
                required
                minLength={6}
                maxLength={128}
              />
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>
          </label>
          {register && (
            <label>
              <span>
                <LockKeyhole />
                Confirmar senha
              </span>
              <input
                name="confirmation"
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite a senha novamente"
                autoComplete="new-password"
                required
                minLength={6}
                maxLength={128}
              />
            </label>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button primary" type="submit" disabled={busy}>
            {busy ? 'Aguarde…' : register ? 'Criar minha conta' : 'Acessar'}
          </button>
        </form>
        {!register && (
          <>
            <button
              className="text-button forgot-link"
              onClick={() => {
                setForgot(true)
                setRecoverySent(false)
              }}
            >
              Esqueci minha senha
            </button>
            <div className="demo-login">
              <p>Quer conhecer o aplicativo?</p>
              <button className="button soft small" onClick={() => enter('demo')}>
                Acessar conta de demonstração <ArrowRight size={17} />
              </button>
              <small>ricardo@gmail.com · senha: coleta123</small>
            </div>
            <div className="signup-promo">
              <img
                src={`${import.meta.env.BASE_URL}assets/caminhao.jpg`}
                alt="Caminhão de coleta seletiva"
              />
              <div>
                <h2>Novo por aqui?</h2>
                <p>Crie sua conta em segundos</p>
                <button className="button outline small" onClick={() => navigate('cadastro')}>
                  Cadastrar
                </button>
              </div>
            </div>
          </>
        )}
        <p className="helper-text auth-disclaimer">
          Protótipo acadêmico. As contas são salvas apenas neste navegador. Use uma senha de
          exemplo.
        </p>
      </main>
      <Waves />
      {forgot && (
        <Modal title="Recuperar acesso" onClose={() => setForgot(false)}>
          {recoverySent ? (
            <Success title="Simulação concluída">
              <p>
                Em um aplicativo conectado, você receberia um link para redefinir sua senha. Este
                protótipo não envia e-mails.
              </p>
              <button className="button primary" onClick={() => setForgot(false)}>
                Entendi
              </button>
            </Success>
          ) : (
            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault()
                setRecoverySent(true)
              }}
            >
              <p>Informe seu e-mail para experimentar o fluxo de recuperação de acesso.</p>
              <label>
                E-mail
                <input type="email" required placeholder="voce@exemplo.com" autoComplete="email" />
              </label>
              <p className="helper-text">
                Esta é uma simulação; nenhum e-mail será enviado. A conta de demonstração usa a
                senha <strong>coleta123</strong>.
              </p>
              <button className="button primary">Simular recuperação</button>
            </form>
          )}
        </Modal>
      )}
    </div>
  )
}
