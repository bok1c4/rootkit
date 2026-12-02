/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/48-zadatak13-izvrsilac.md, ai-log/50-zadatak14-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Testove je generisao AI izvršilac u Zadatku 8 iz plana (prvo testovi, pa
 *     kod); pregleda ih AI pregledač. Ispravka 1: testovi za nalaze pregleda. Fetch je zamenjen
 *     lažnim (vi.stubGlobal); nijedan pravi server se ne kontaktira. Zadatak 13: test da upit
 *     sadrži jezik interfejsa i nazive biljaka na oba jezika. Zadatak 14: uklonjena slaba provera
 *     toContain('en').
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { afterEach, expect, test, vi } from 'vitest'
import { prepoznajOllamom } from './ollama.ts'
import { ChatService } from '../ChatService.ts'
import { POCETNO_STANJE } from './korak.ts'
import { A, B, C } from '../probneBiljke.ts'

const ADRESA = 'http://ollama.test'
const biljke = [A, B, C]

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// Lažan odgovor servera: status 200 i telo { response: <tekst> }.
function lazniOdgovor(response: string, status = 200) {
  return { status, ok: status === 200, json: async () => ({ response }) }
}
function stubFetch(odgovor: unknown) {
  const f = vi.fn(async () => odgovor)
  vi.stubGlobal('fetch', f)
  return f
}
const pitaj = (poruka = 'xyz') => prepoznajOllamom(poruka, POCETNO_STANJE, biljke, ADRESA, 'm')

test('ispravan odgovor: namera order sa biljkaId 2; zahtev je POST na /api/generate', async () => {
  const f = stubFetch(lazniOdgovor('{"intent":"order","biljkaId":2}'))
  expect(await pitaj()).toEqual({ intent: 'order', biljkaId: 2 })
  const [url, opcije] = f.mock.calls[0] as unknown as [string, RequestInit]
  expect(url).toBe('http://ollama.test/api/generate')
  expect(opcije.method).toBe('POST')
  const telo = JSON.parse(String(opcije.body))
  expect(telo).toMatchObject({ model: 'm', stream: false, format: 'json' })
  expect(telo.prompt).toContain('xyz')
  expect(telo.prompt).toContain('Lavanda')
})

test('upit sadrži jezik interfejsa i nazive biljaka na oba jezika', async () => {
  const f = stubFetch(lazniOdgovor('{"intent":"greet"}'))
  await prepoznajOllamom('hello', POCETNO_STANJE, biljke, ADRESA, 'm', 'en')
  const en = JSON.parse(String((f.mock.calls[0] as unknown as [string, RequestInit])[1].body)).prompt as string
  expect(en).toContain('Jezik interfejsa: en')
  expect(en).toContain('Lavanda')
  expect(en).toContain('ZZ plant (Zamioculcas)')
  await pitaj()
  const sr = JSON.parse(String((f.mock.calls[1] as unknown as [string, RequestInit])[1].body)).prompt as string
  expect(sr).toContain('Jezik interfejsa: sr')
  expect(sr).toContain('Snake plant (Sansevieria)')
})

test('ostale ispravne namere prolaze, višak polja se odbacuje', async () => {
  stubFetch(lazniOdgovor('{"intent":"quantity","kolicina":3,"nesto":1}'))
  expect(await pitaj()).toEqual({ intent: 'quantity', kolicina: 3 })
  stubFetch(lazniOdgovor('{"intent":"pickup","preuzimanje":"dostava"}'))
  expect(await pitaj()).toEqual({ intent: 'pickup', preuzimanje: 'dostava' })
  stubFetch(lazniOdgovor('{"intent":"greet"}'))
  expect(await pitaj()).toEqual({ intent: 'greet' })
  stubFetch(lazniOdgovor('{"intent":"order"}'))
  expect(await pitaj()).toEqual({ intent: 'order' })
})

test('filter: nepoznati ključevi i pogrešni tipovi se odbacuju', async () => {
  stubFetch(lazniOdgovor('{"intent":"search","filter":{"cenaDo":1000,"boja":"zelena","minOcena":"4","tipovi":["sobna",5],"naziv":"lavanda"}}'))
  expect(await pitaj()).toEqual({ intent: 'search', filter: { cenaDo: 1000, tipovi: ['sobna'], naziv: 'lavanda' } })
})

const LOSI = [
  ['nije JSON', '{"response":"nije json"}'],
  ['nepoznat intent', '{"intent":"leti"}'],
  ['biljkaId koji ne postoji', '{"intent":"order","biljkaId":99}'],
  ['količina van opsega', '{"intent":"quantity","kolicina":100}'],
  ['količina nije ceo broj', '{"intent":"quantity","kolicina":1.5}'],
  ['preuzimanje nije dozvoljeno', '{"intent":"pickup","preuzimanje":"dron"}'],
  ['filter nije objekat', '{"intent":"search","filter":"do 1000"}'],
  ['nije objekat', '[1,2]'],
] as const

test.each(LOSI)('odbijeno: %s', async (_naziv, response) => {
  stubFetch(lazniOdgovor(response))
  await expect(pitaj()).rejects.toThrow()
})

test('status 500, odbijen zahtev i telo bez polja response bacaju grešku', async () => {
  stubFetch(lazniOdgovor('{"intent":"greet"}', 500))
  await expect(pitaj()).rejects.toThrow()
  vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('mreža'))))
  await expect(pitaj()).rejects.toThrow()
  stubFetch({ status: 200, ok: true, json: async () => ({ nesto: 1 }) })
  await expect(pitaj()).rejects.toThrow()
})

test('bez odgovora za 8 sekundi zahtev se prekida', async () => {
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi.fn((_url: string, opcije: RequestInit) =>
      new Promise((_resolve, reject) => {
        opcije.signal!.addEventListener('abort', () => reject(new DOMException('prekinuto', 'AbortError')))
      }),
    ),
  )
  const ishod = pitaj().then(
    () => 'odgovor',
    () => 'greška',
  )
  await vi.advanceTimersByTimeAsync(7999)
  await vi.advanceTimersByTimeAsync(2)
  expect(await ishod).toBe('greška')
})

// ChatService: uvek isti zaključak — rezultat je nlu_fallback i postavljeno upozorenje.
const okolina = { stanje: POCETNO_STANJE, biljke, prijavljen: false, ollama: { adresa: ADRESA, model: 'm' } }

test('ChatService sa Ollamom: pravila prvo, Ollama samo kad pravila ne razumeju', async () => {
  const f = stubFetch(lazniOdgovor('{"intent":"order","biljkaId":2}'))
  const jasno = await ChatService.handleUserInput('do 1000', okolina)
  expect(jasno.stanje.pogoci).toEqual([2])
  expect(f).not.toHaveBeenCalled()
  const nejasno = await ChatService.handleUserInput('hocu onu mirisnu', okolina)
  expect(f).toHaveBeenCalledTimes(1)
  expect(nejasno.stanje.korak).toBe('nar_kolicina')
  expect(nejasno.stanje.nacrt).toEqual({ biljkaId: 2 })
  expect(nejasno.upozorenje).toBeUndefined()
})

test.each([
  ['nije JSON', () => lazniOdgovor('nije json')],
  ['biljkaId 99', () => lazniOdgovor('{"intent":"order","biljkaId":99}')],
  ['status 500', () => lazniOdgovor('{"intent":"greet"}', 500)],
  ['odbijen zahtev', () => Promise.reject(new TypeError('mreža'))],
])('ChatService: %s → nlu_fallback i upozorenje', async (_naziv, napravi) => {
  vi.stubGlobal('fetch', vi.fn(async () => napravi()))
  const r = await ChatService.handleUserInput('hocu onu mirisnu', okolina)
  expect(r.stanje).toEqual(POCETNO_STANJE)
  expect(r.odgovori[0].tekst).toContain('Nisam razumeo')
  expect(r.upozorenje).toContain('Ollama')
})

test('ChatService: prazna poruka ne zove Ollamu', async () => {
  const f = stubFetch(lazniOdgovor('{"intent":"greet"}'))
  const r = await ChatService.handleUserInput('  ', okolina)
  expect(f).not.toHaveBeenCalled()
  expect(r.upozorenje).toBeUndefined()
})

test('ChatService bez Ollame koristi pravila', async () => {
  const r = await ChatService.handleUserInput('do 1000', { stanje: POCETNO_STANJE, biljke: [A, B, C], prijavljen: false })
  expect(r.stanje.pogoci).toEqual([2])
  expect(r.upozorenje).toBeUndefined()
})

test.each([
  ['confirm', '{"intent":"confirm"}'],
  ['quantity', '{"intent":"quantity","kolicina":5}'],
  ['pickup', '{"intent":"pickup","preuzimanje":"dostava"}'],
])('ChatService: Ollama ne sme da zada %s', async (_naziv, response) => {
  stubFetch(lazniOdgovor(response))
  const potvrda = {
    ...POCETNO_STANJE,
    korak: 'nar_potvrda' as const,
    nacrt: { biljkaId: 2, kolicina: 2, preuzimanje: 'licno' as const },
  }
  const r = await ChatService.handleUserInput('hocu onu mirisnu', { ...okolina, stanje: potvrda, prijavljen: true })
  expect(r.stanje).toEqual(potvrda)
  expect(r.odgovori.some((o) => o.prilog?.tip === 'create_order')).toBe(false)
  expect(r.odgovori[0].tekst).toContain('Nisam razumeo')
})

test('ChatService prosleđuje ime korisnika', async () => {
  const r = await ChatService.handleUserInput('ko sam ja', { stanje: POCETNO_STANJE, biljke, prijavljen: true, ime: 'Ana' })
  expect(r.odgovori[0].tekst).toContain('Prijavljeni ste kao Ana.')
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite vezu sa Ollamom bez ijednog pravog servera: fetch je zamenjen lažnim preko
 * vi.stubGlobal. AI ih je napisao u Zadatku 8, a pregled je dodao nalaze, pa je u Zadatku 14
 * uklonjena slaba provera toContain('en'). Vredi objasniti test da bez odgovora za 8 sekundi zahtev
 * prekida AbortController, uz lažne tajmere. Treba da razumem i da pravila idu prva, a Ollama samo
 * kad pravila ne razumeju poruku. Pre odbrane želim da proverim da adresa profesorovog servera
 * nigde ne postoji u kodu.
 */
