/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI pregledač.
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

test('izmeniProfil: zamenjuje korisnika, ime može da se promeni ako je slobodno', () => {
  const marko = { ...dobar, korisnickoIme: 'marko' }
  const ulaz = [dobar, marko]
  const a = izmeniProfil(ulaz, 'ana', { ...dobar, ime: 'Anica' })
  expect(a.ok && a.korisnici.map((k) => k.ime)).toEqual(['Anica', 'Ana'])
  expect(ulaz[0].ime).toBe('Ana') // ulaz nije menjan
  const novoIme = izmeniProfil(ulaz, 'ana', { ...dobar, korisnickoIme: 'anica' })
  expect(novoIme.ok && novoIme.korisnici.map((k) => k.korisnickoIme)).toEqual(['anica', 'marko'])
  expect(izmeniProfil(ulaz, 'ana', { ...dobar, korisnickoIme: 'marko' }).ok).toBe(false)
  const losa = izmeniProfil(ulaz, 'ana', { ...dobar, telefon: '1' })
  expect(!losa.ok && losa.greske).toHaveProperty('telefon')
})

test('demo podaci', () => {
  expect(DEMO_REZERVACIJE.map((r) => r.status).sort()).toEqual(['otkazano', 'pristiglo', 'rezervisano'])
  expect(validirajKorisnika(DEMO_KORISNIK, [])).toEqual({})
  expect(DEMO_KORISNIK.korisnickoIme).toBe('demo')
  expect(DEMO_KORISNIK.lozinka).toBe('demo123')
  DEMO_REZERVACIJE.forEach((r) => {
    expect(r.korisnickoIme).toBe('demo')
    expect(BILJKE.some((b) => b.id === r.biljkaId)).toBe(true)
  })
})

/* REFLEKSIJA (autor, 50–100 reči): */
