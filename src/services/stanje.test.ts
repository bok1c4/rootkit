/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/11-zadatak4-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u ispravci Zadatka 4 posle pregleda; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import type { Korisnik, Rezervacija } from '../models/modeli.ts'
import { reducer, type Podaci } from './stanje.ts'

const demo = DEMO_KORISNIK.korisnickoIme
const ana: Korisnik = { ...DEMO_KORISNIK, ime: 'Ana', prezime: 'Petrović', korisnickoIme: 'ana', lozinka: 'tajna1' }

function rezervacija(id: string, status: Rezervacija['status'], korisnik = demo, biljkaId = 1): Rezervacija {
  return { id, korisnickoIme: korisnik, biljkaId, kolicina: 1, preuzimanje: 'licno', napomena: '', status, datum: '2026-11-01' }
}

function pocetno(rezervacije: Rezervacija[], aktivni: string | null = demo): Podaci {
  return { korisnici: [DEMO_KORISNIK, ana], aktivni, rezervacije, recenzije: {}, obrisano: null, demoEpoha: 0 }
}

test('tuđa rezervacija se ignoriše', () => {
  const s = pocetno([rezervacija('a', 'rezervisano', 'ana')])
  expect(reducer(s, { tip: 'otkazi', id: 'a' })).toBe(s)
  expect(reducer(s, { tip: 'izmeni', id: 'a', izmene: { kolicina: 5, preuzimanje: 'dostava', napomena: '' } })).toBe(s)
  const p = pocetno([rezervacija('b', 'pristiglo', 'ana')])
  expect(reducer(p, { tip: 'obrisi', id: 'b' })).toBe(p)
  expect(reducer(p, { tip: 'oceni', id: 'b', ocena: 5, tekst: 'x', autor: 'Demo K.', datum: '2026-12-01' })).toBe(p)
})

test('brisanje stavke koja nije „pristiglo” ne pamti ništa', () => {
  const s = pocetno([rezervacija('a', 'rezervisano')])
  const novo = reducer(s, { tip: 'obrisi', id: 'a' })
  expect(novo.rezervacije).toHaveLength(1)
  expect(novo.obrisano).toBeNull()
})

test('brisanje pa vratiObrisano vraća stavku na isto mesto', () => {
  const niz = [rezervacija('a', 'rezervisano'), rezervacija('b', 'pristiglo'), rezervacija('c', 'otkazano')]
  const s = pocetno(niz)
  const obrisano = reducer(s, { tip: 'obrisi', id: 'b' })
  expect(obrisano.rezervacije.map((r) => r.id)).toEqual(['a', 'c'])
  expect(obrisano.obrisano?.rezervacija.id).toBe('b')
  const vraceno = reducer(obrisano, { tip: 'vratiObrisano' })
  expect(vraceno.rezervacije).toEqual(niz)
  expect(vraceno.obrisano).toBeNull()
})

test('ocenjivanje „pristiglo” dodaje tačno jednu recenziju; drugi put ne dodaje', () => {
  const s = pocetno([rezervacija('b', 'pristiglo', demo, 7)])
  const d = { tip: 'oceni', id: 'b', ocena: 4, tekst: 'Lepa.', autor: 'Demo K.', datum: '2026-12-02' } as const
  const jednom = reducer(s, d)
  expect(jednom.recenzije[7]).toEqual([{ autor: 'Demo K.', datum: '2026-12-02', ocena: 4, tekst: 'Lepa.' }])
  expect(jednom.rezervacije[0].recenzija).toEqual({ ocena: 4, tekst: 'Lepa.' })
  const dvaput = reducer(jednom, { ...d, ocena: 1, tekst: 'Drugi put' })
  expect(dvaput.recenzije[7]).toHaveLength(1)
  expect(dvaput).toBe(jednom)
})

test('ocenjivanje „rezervisano” ne dodaje recenziju', () => {
  const s = pocetno([rezervacija('a', 'rezervisano')])
  const novo = reducer(s, { tip: 'oceni', id: 'a', ocena: 5, tekst: '', autor: 'Demo K.', datum: '2026-12-02' })
  expect(novo.recenzije).toEqual({})
})

test('prijava sa pogrešnom lozinkom ništa ne menja; sa tačnom prijavljuje', () => {
  const s = pocetno(DEMO_REZERVACIJE, null)
  expect(reducer(s, { tip: 'prijava', korisnickoIme: demo, lozinka: 'pogresna' })).toBe(s)
  expect(reducer(s, { tip: 'prijava', korisnickoIme: demo, lozinka: DEMO_KORISNIK.lozinka }).aktivni).toBe(demo)
})

test('registracija prijavljuje novog korisnika (sa sačuvanim, očišćenim imenom)', () => {
  const s = pocetno([], null)
  const novi: Korisnik = { ...ana, korisnickoIme: '  mika  ' }
  const posle = reducer(s, { tip: 'registracija', korisnik: novi })
  expect(posle.korisnici).toHaveLength(3)
  expect(posle.aktivni).toBe('mika')
  // neispravna registracija (zauzeto ime) ništa ne menja
  expect(reducer(s, { tip: 'registracija', korisnik: { ...ana, korisnickoIme: demo } })).toBe(s)
})
/* REFLEKSIJA (autor, 50–100 reči): */
