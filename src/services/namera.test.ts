/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: testovi za razlog, procitaj i količinu van opsega.
 *     Završne ispravke: test za obrisi().
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { obrisi, procitaj, uzmi, zapamti, type Zapamceno } from './namera.ts'

// Mali sessionStorage u memoriji.
function napraviMagacin() {
  const podaci: Record<string, string> = {}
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

let magacin: ReturnType<typeof napraviMagacin>

beforeEach(() => {
  magacin = napraviMagacin()
  vi.stubGlobal('sessionStorage', magacin)
})
afterEach(() => vi.unstubAllGlobals())

const z: Zapamceno = {
  putanja: '/katalog?tip=sobna',
  rezervacija: { biljkaId: 3, kolicina: 2, preuzimanje: 'licno', napomena: 'Hvala' },
}

test('zapamti pa uzmi vraća isto, a drugi uzmi vraća null', () => {
  zapamti(z)
  expect(uzmi()).toEqual(z)
  expect(uzmi()).toBeNull()
})

test('zapamćena putanja bez rezervacije takođe prolazi', () => {
  zapamti({ putanja: '/korpa' })
  expect(uzmi()).toEqual({ putanja: '/korpa' })
})

test('pokvaren sadržaj daje null i briše se', () => {
  const kljuc = (zapamti(z), Object.keys(magacin.podaci)[0])
  magacin.podaci[kljuc] = '{nije json'
  expect(uzmi()).toBeNull()
  expect(Object.keys(magacin.podaci)).toHaveLength(0)
})

test('pogrešan oblik sadržaja daje null', () => {
  const kljuc = (zapamti(z), Object.keys(magacin.podaci)[0])
  for (const lose of ['42', 'null', '{"putanja":5}', '{"putanja":"/korpa","rezervacija":{"biljkaId":"x"}}', '{"putanja":"/korpa","razlog":"nesto"}', '{"putanja":"/korpa","rezervacija":{"biljkaId":1,"kolicina":2.5,"preuzimanje":"licno","napomena":""}}', '{"putanja":"/korpa","rezervacija":{"biljkaId":1,"kolicina":0,"preuzimanje":"licno","napomena":""}}', '{"putanja":"/korpa","rezervacija":{"biljkaId":1,"kolicina":100,"preuzimanje":"licno","napomena":""}}', '{"putanja":"/korpa","rezervacija":{"biljkaId":1,"kolicina":1,"preuzimanje":"posta","napomena":""}}']) {
    magacin.podaci[kljuc] = lose
    expect(uzmi()).toBeNull()
  }
})

test('bez sessionStorage-a ništa ne puca', () => {
  vi.stubGlobal('sessionStorage', undefined)
  expect(() => zapamti(z)).not.toThrow()
  expect(uzmi()).toBeNull()
})

test('razlog se čuva, a procitaj ne briše', () => {
  zapamti({ ...z, razlog: 'rezervacija' })
  expect(procitaj()?.razlog).toBe('rezervacija')
  expect(procitaj()).toEqual({ ...z, razlog: 'rezervacija' })
  expect(uzmi()).toEqual({ ...z, razlog: 'rezervacija' })
  expect(procitaj()).toBeNull()
})

test('obrisi uklanja zapamćenu nameru (odjava, odustajanje od prijave) i ne baca grešku', () => {
  zapamti(z)
  obrisi()
  expect(procitaj()).toBeNull()
  vi.stubGlobal('sessionStorage', {
    getItem: () => {
      throw new Error('nedostupno')
    },
    setItem: () => {
      throw new Error('nedostupno')
    },
    removeItem: () => {
      throw new Error('nedostupno')
    },
  })
  expect(() => obrisi()).not.toThrow()
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite pamćenje namere gosta u sessionStorage: šta je hteo da uradi pre prijave i da
 * se posle prijave izvrši tačno jednom. AI ih je napisao u Zadatku 6, a posle pregleda dodao
 * razlog, procitaj i količinu van opsega, pa obrisi. Vredi objasniti kako mali sessionStorage u
 * memoriji zamenjuje pravi preko vi.stubGlobal, jer testovi rade u node okruženju. Treba da razumem
 * test da pokvaren sadržaj daje null. Pre odbrane želim da proverim zašto uzmi briše zapis posle
 * čitanja.
 */
