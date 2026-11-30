import { describe, expect, it, vi, afterEach } from 'vitest'
import {
  formatAddress,
  hashPassword,
  initialState,
  loadState,
  nextCollection,
  validCpf,
} from './domain'

afterEach(() => vi.unstubAllGlobals())
describe('Acesso local', () => {
  it('aceita CPF formatado e rejeita dígitos inválidos', () => {
    expect(validCpf('529.982.247-25')).toBe(true)
    expect(validCpf('529.982.247-20')).toBe(false)
    expect(validCpf('111.111.111-11')).toBe(false)
  })
  it('gera SHA-256 mesmo sem as APIs restritas a HTTPS', async () => {
    vi.stubGlobal('crypto', { subtle: undefined, randomUUID: undefined })
    expect(await hashPassword('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })
})
describe('Próxima coleta', () => {
  it('mostra a coleta de hoje antes do horário programado', () => {
    expect(nextCollection(new Date(2026, 10, 30, 18, 59)).display).toBe('Hoje, 19:00')
  })
  it('passa para a coleta seletiva depois do horário de segunda', () => {
    const next = nextCollection(new Date(2026, 10, 30, 19, 0))
    expect(next.display).toBe('Amanhã, 14:00')
    expect(next.type).toBe('reciclavel')
  })
  it('respeita o filtro domiciliar e não retorna a coleta seletiva', () => {
    const next = nextCollection(new Date(2026, 10, 30, 20, 0), 'domiciliar')
    expect(next.display).toBe('Quarta, 19:00')
    expect(next.date.getDate()).toBe(2)
  })
  it('avança para a semana seguinte após a coleta de sexta', () => {
    const next = nextCollection(new Date(2026, 11, 4, 20, 0))
    expect(next.display).toBe('Segunda, 19:00')
    expect(next.date.getDate()).toBe(7)
  })
  it('avança até a próxima terça ao filtrar recicláveis depois das 14h', () => {
    const next = nextCollection(new Date(2026, 11, 1, 14, 1), 'reciclavel')
    expect(next.date.getDate()).toBe(8)
    expect(next.display).toBe('Terça, 14:00')
  })
})
describe('Dados locais', () => {
  it('recupera o estado inicial quando o armazenamento está corrompido', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{invalid json' })
    expect(loadState().sessionId).toBeNull()
    expect(loadState().users[0]?.name).toBe('Ricardo Teixeira')
  })
  it('não aceita uma sessão sem uma conta correspondente', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify({ ...initialState(), sessionId: 'missing' }),
    })
    expect(loadState().sessionId).toBeNull()
  })
  it('mantém perfil, sessão e preferências salvos', () => {
    const state = initialState()
    state.sessionId = 'demo'
    state.notifications.collection = true
    state.users[0]!.name = 'Ricardo Atualizado'
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(state) })
    expect(loadState()).toEqual(state)
  })
  it('formata endereços sem complemento sem deixar vírgulas vazias', () => {
    expect(
      formatAddress({
        street: 'Rua A',
        number: '10',
        complement: '',
        neighborhood: 'Centro',
        city: 'Cruz das Almas',
      }),
    ).toBe('Rua A, 10 – Centro')
  })
})
