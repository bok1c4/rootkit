/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: novi testovi za trim i zabranu izmene korisničkog
 *     imena. Zadatak 12: testovi prilagođeni ključevima grešaka i dopunjeni engleskim primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import type { Korisnik } from '../models/modeli.ts'
import { DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import { BILJKE } from './PlantService.ts'
import { izmeniProfil, prijavi, registruj, validirajKorisnika } from './UserService.ts'

const dobar: Korisnik = {
  ime: 'Ana',
  prezime: 'Anić',
  email: 'ana@primer.rs',
  telefon: '0641234567',
  adresa: 'Ulica 1, Beograd',
  omiljeneVrste: ['sobna'],
  korisnickoIme: 'ana',
  lozinka: 'tajna1',
}

test('validirajKorisnika: ispravan i neispravan unos', () => {
  expect(validirajKorisnika(dobar, [])).toEqual({})
  const losi = validirajKorisnika({ ...dobar, email: 'ana', lozinka: '123', omiljeneVrste: [], ime: ' ' }, [])
  expect(Object.keys(losi).sort()).toEqual(['email', 'ime', 'lozinka', 'omiljeneVrste'])
})

test('validirajKorisnika: korisničko ime je jedinstveno (osim starog)', () => {
  expect(validirajKorisnika(dobar, [dobar])).toHaveProperty('korisnickoIme')
  expect(validirajKorisnika(dobar, [dobar], 'ana')).toEqual({})
})

test('validirajKorisnika: email i telefon', () => {
  expect(validirajKorisnika({ ...dobar, email: 'ana@primer' }, [])).toHaveProperty('email')
  expect(validirajKorisnika({ ...dobar, email: 'a.na@primer' }, [])).toHaveProperty('email') // tačka mora posle @
  expect(validirajKorisnika({ ...dobar, telefon: '12345' }, [])).toHaveProperty('telefon')
  expect(validirajKorisnika({ ...dobar, telefon: '+381 64/123-45' }, [])).toEqual({}) // 11 cifara
  expect(validirajKorisnika({ ...dobar, prezime: '', adresa: '  ', korisnickoIme: '' }, [])).toMatchObject({
    prezime: expect.any(String),
    adresa: expect.any(String),
    korisnickoIme: expect.any(String),
  })
})

test('validirajKorisnika: vraća ključeve grešaka, a ne rečenice', () => {
  const g = validirajKorisnika(
    { ...dobar, ime: '', prezime: '', adresa: '', email: '', telefon: '', omiljeneVrste: [], korisnickoIme: '', lozinka: '' },
    [],
  )
  expect(g).toEqual({
    ime: 'imeObavezno',
    prezime: 'prezimeObavezno',
    adresa: 'adresaObavezna',
    email: 'emailPrazan',
    telefon: 'telefonPrazan',
    omiljeneVrste: 'vrsteObavezne',
    korisnickoIme: 'korisnickoImePrazno',
    lozinka: 'lozinkaPrazna',
  })
  expect(validirajKorisnika({ ...dobar, email: 'ana@primer' }, [])).toEqual({ email: 'emailOblik' })
  expect(validirajKorisnika({ ...dobar, telefon: '12345' }, [])).toEqual({ telefon: 'telefonOblik' })
  expect(validirajKorisnika({ ...dobar, lozinka: '123' }, [])).toEqual({ lozinka: 'lozinkaKratka' })
  expect(validirajKorisnika(dobar, [dobar])).toEqual({ korisnickoIme: 'korisnickoImeZauzeto' })
  expect(izmeniProfil([], 'ana', dobar)).toEqual({ ok: false, greske: { korisnickoIme: 'korisnikNijePronadjen' } })
  expect(izmeniProfil([dobar], 'ana', { ...dobar, korisnickoIme: 'bob' })).toEqual({
    ok: false,
    greske: { korisnickoIme: 'korisnickoImeSeNeMenja' },
  })
})

test('registruj', () => {
  const reg = registruj([], dobar)
  expect(reg.ok && reg.korisnici.length).toBe(1)
  const dup = registruj([dobar], dobar)
  expect(dup.ok).toBe(false)
  const losa = registruj([], { ...dobar, email: 'x' })
  expect(!losa.ok && losa.greske).toHaveProperty('email')
})

test('prijavi', () => {
  expect(prijavi([dobar], 'ana', 'tajna1')).toEqual(dobar)
  expect(prijavi([dobar], 'ana', 'pogresna')).toBeNull()
  expect(prijavi([dobar], 'niko', 'tajna1')).toBeNull()
})

test('izmeniProfil: zamenjuje korisnika, ostala polja se menjaju', () => {
  const marko = { ...dobar, korisnickoIme: 'marko' }
  const ulaz = [dobar, marko]
  const a = izmeniProfil(ulaz, 'ana', { ...dobar, ime: 'Anica', lozinka: 'novaLozinka' })
  expect(a.ok && a.korisnici.map((k) => k.ime)).toEqual(['Anica', 'Ana'])
  expect(a.ok && a.korisnici[0].lozinka).toBe('novaLozinka')
  expect(ulaz[0].ime).toBe('Ana') // ulaz nije menjan
  const losa = izmeniProfil(ulaz, 'ana', { ...dobar, telefon: '1' })
  expect(!losa.ok && losa.greske).toHaveProperty('telefon')
})

test('izmeniProfil: korisničko ime se ne može menjati', () => {
  const marko = { ...dobar, korisnickoIme: 'marko' }
  const r = izmeniProfil([dobar, marko], 'ana', { ...dobar, korisnickoIme: 'anica' })
  expect(r).toEqual({ ok: false, greske: { korisnickoIme: 'korisnickoImeSeNeMenja' } })
  expect(izmeniProfil([dobar, marko], 'ana', { ...dobar, korisnickoIme: 'marko' }).ok).toBe(false)
})

test('razmaci na krajevima se uklanjaju pri čuvanju i prijavi', () => {
  const sa = { ...dobar, korisnickoIme: 'ana ', ime: ' Ana ', email: ' ana@primer.rs ' }
  const reg = registruj([], sa)
  expect(reg.ok && reg.korisnici[0]).toEqual(dobar)
  expect(reg.ok && prijavi(reg.korisnici, ' ana ', 'tajna1')).toEqual(dobar)
  const izm = izmeniProfil([dobar], 'ana', { ...dobar, ime: ' Anica ', korisnickoIme: 'ana ' })
  expect(izm.ok && izm.korisnici[0].ime).toBe('Anica')
})

test('demo podaci', () => {
  expect(DEMO_REZERVACIJE.filter((r) => r.korisnickoIme === 'demo').map((r) => r.status).sort()).toEqual(['otkazano', 'pristiglo', 'rezervisano'])
  expect(validirajKorisnika(DEMO_KORISNIK, [])).toEqual({})
  expect(DEMO_KORISNIK.korisnickoIme).toBe('demo')
  expect(DEMO_KORISNIK.lozinka).toBe('demo123')
  DEMO_REZERVACIJE.filter((r) => r.korisnickoIme === 'demo').forEach((r) => {
    expect(BILJKE.some((b) => b.id === r.biljkaId)).toBe(true)
  })
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite validaciju korisnika, registraciju, prijavu i izmenu profila. AI ih je napisao
 * u Zadatku 3, posle pregleda dodao testove za trim i zabranu izmene korisničkog imena, a u Zadatku
 * 12 ih prilagodio ključevima grešaka. Vredi objasniti test da validirajKorisnika vraća ključeve
 * grešaka, a ne rečenice, jer se tek u interfejsu prevode. Treba da razumem toEqual nad praznim
 * objektom kao znak da nema grešaka. Pre odbrane želim da proverim zašto je korisničko ime
 * nepromenljivo (R19) i šta bi se pokvarilo.
 */
