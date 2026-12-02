/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI pregledač. Ispravljeno posle pregleda: testovi za pogrešan oblik elemenata i nepostojećeg aktivnog korisnika.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { afterEach, expect, test, vi } from 'vitest'
import { DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import type { Korisnik } from '../models/modeli.ts'
import { KLJUCEVI, sacuvaj, ucitaj, vratiDemoPodatke } from './skladiste.ts'

// Mali localStorage u memoriji.
function napraviMagacin(pocetno: Record<string, string> = {}) {
  const podaci = { ...pocetno }
  return {
    podaci,
    getItem: (k: string) => (k in podaci ? podaci[k] : null),
    setItem: (k: string, v: string) => {
      podaci[k] = v
    },
    removeItem: (k: string) => {
      delete podaci[k]
    },
  }
}

const demo = {
  korisnici: [DEMO_KORISNIK],
  aktivni: null,
  rezervacije: DEMO_REZERVACIJE,
  recenzije: {},
}

const ana: Korisnik = { ...DEMO_KORISNIK, korisnickoIme: 'ana', lozinka: 'tajna1' }

afterEach(() => vi.unstubAllGlobals())

test('ucitaj: prazan magacin daje demo podatke', () => {
  vi.stubGlobal('localStorage', napraviMagacin())
  expect(ucitaj()).toEqual(demo)
})

test('ucitaj: pokvaren ključ ne briše ostale', () => {
  vi.stubGlobal(
    'localStorage',
    napraviMagacin({ [KLJUCEVI.korisnici]: JSON.stringify([ana]), [KLJUCEVI.rezervacije]: '{pokvareno' }),
  )
  const s = ucitaj()
  expect(s.rezervacije).toEqual(DEMO_REZERVACIJE)
  expect(s.korisnici).toEqual([ana])
})

test('ucitaj: pogrešan oblik ključa se zamenjuje demo podacima', () => {
  vi.stubGlobal(
    'localStorage',
    napraviMagacin({
      [KLJUCEVI.rezervacije]: '{"a":1}',
      [KLJUCEVI.recenzije]: '[1,2]',
      [KLJUCEVI.korisnici]: '"tekst"',
      [KLJUCEVI.aktivni]: '5',
    }),
  )
  expect(ucitaj()).toEqual(demo)
})

test('ucitaj: elementi pogrešnog oblika vraćaju demo podatke tog ključa', () => {
  const loseRez = ['[null]', '[1]', JSON.stringify([{ ...DEMO_REZERVACIJE[0], status: 'nepoznato' }])]
  loseRez.forEach((tekst) => {
    vi.stubGlobal(
      'localStorage',
      napraviMagacin({ [KLJUCEVI.rezervacije]: tekst, [KLJUCEVI.korisnici]: JSON.stringify([ana]) }),
    )
    const s = ucitaj()
    expect(s.rezervacije).toEqual(DEMO_REZERVACIJE)
    expect(s.korisnici).toEqual([ana])
  })
  vi.stubGlobal('localStorage', napraviMagacin({ [KLJUCEVI.korisnici]: '[null]', [KLJUCEVI.recenzije]: '{"1":[5]}' }))
  const s = ucitaj()
  expect(s.korisnici).toEqual([DEMO_KORISNIK])
  expect(s.recenzije).toEqual({})
})

test('ucitaj: aktivni koji ne postoji među korisnicima postaje null', () => {
  vi.stubGlobal(
    'localStorage',
    napraviMagacin({ [KLJUCEVI.korisnici]: JSON.stringify([ana]), [KLJUCEVI.aktivni]: '"niko"' }),
  )
  expect(ucitaj().aktivni).toBeNull()
})

test('ucitaj ne baca grešku ni kad localStorage nije dostupan', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => {
      throw new Error('blokirano')
    },
    setItem: () => {
      throw new Error('blokirano')
    },
    removeItem: () => {
      throw new Error('blokirano')
    },
  })
  expect(ucitaj()).toEqual(demo)
  expect(() => sacuvaj(demo)).not.toThrow()
  expect(() => vratiDemoPodatke()).not.toThrow()
})

test('sacuvaj pa ucitaj vraća isto stanje', () => {
  vi.stubGlobal('localStorage', napraviMagacin())
  const stanje = {
    korisnici: [ana],
    aktivni: 'ana',
    rezervacije: [],
    recenzije: { 1: [{ autor: 'Ana A.', datum: '2026-12-01', ocena: 5, tekst: 'ok' }] },
  }
  sacuvaj(stanje)
  expect(ucitaj()).toEqual(stanje)
})

test('sacuvaj: aktivni null uklanja ključ', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  sacuvaj({ ...demo, aktivni: 'demo' })
  expect(magacin.podaci[KLJUCEVI.aktivni]).toBeDefined()
  sacuvaj({ ...demo, aktivni: null })
  expect(KLJUCEVI.aktivni in magacin.podaci).toBe(false)
})

test('vratiDemoPodatke briše sve ključeve', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  sacuvaj({ korisnici: [ana], aktivni: 'ana', rezervacije: [], recenzije: {} })
  vratiDemoPodatke()
  expect(Object.keys(magacin.podaci)).toEqual([])
  expect(ucitaj()).toEqual(demo)
})

/* REFLEKSIJA (autor, 50–100 reči): */
