/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: testovi za pogrešan oblik elemenata i nepostojećeg
 *     aktivnog korisnika. Zadatak 9: testovi za podešavanja Ollame. Završne ispravke: test prazne
 *     liste korisnika. Zadatak 11: testovi za sessionStorage ključ i dopunu demo nalozima. Zadatak
 *     12: testovi prilagođeni ključevima grešaka i dopunjeni engleskim primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { afterEach, expect, test, vi } from 'vitest'
import { DEMO_KORISNICI, DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import type { Korisnik } from '../models/modeli.ts'
import {
  KLJUC_JEZIK,
  KLJUC_OLLAMA,
  KLJUC_SUDO_ZATVOREN,
  OLLAMA_PODRAZUMEVANO,
  KLJUCEVI,
  sacuvaj,
  sacuvajOllamu,
  sudoZatvoren,
  postaviSudoZatvoren,
  sacuvajJezik,
  ucitaj,
  ucitajJezik,
  ucitajOllamu,
  vratiDemoPodatke,
} from './skladiste.ts'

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
  korisnici: DEMO_KORISNICI,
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

test('ucitaj: sačuvana prazna lista korisnika vraća sve demo korisnike', () => {
  vi.stubGlobal('localStorage', napraviMagacin({ [KLJUCEVI.korisnici]: '[]' }))
  expect(ucitaj().korisnici).toEqual(DEMO_KORISNICI)
})

test('ucitaj: pokvaren ključ ne briše ostale', () => {
  vi.stubGlobal(
    'localStorage',
    napraviMagacin({ [KLJUCEVI.korisnici]: JSON.stringify([ana]), [KLJUCEVI.rezervacije]: '{pokvareno' }),
  )
  const s = ucitaj()
  expect(s.rezervacije).toEqual(DEMO_REZERVACIJE)
  expect(s.korisnici).toEqual([ana, ...DEMO_KORISNICI]) // demo nalozi se dopunjuju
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
    expect(s.korisnici).toEqual([ana, ...DEMO_KORISNICI])
  })
  vi.stubGlobal('localStorage', napraviMagacin({ [KLJUCEVI.korisnici]: '[null]', [KLJUCEVI.recenzije]: '{"1":[5]}' }))
  const s = ucitaj()
  expect(s.korisnici).toEqual(DEMO_KORISNICI)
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
    korisnici: [ana, ...DEMO_KORISNICI],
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

test('ucitajOllamu: prazan magacin daje isključenu Ollamu, podrazumevanu adresu i prazan model', () => {
  vi.stubGlobal('localStorage', napraviMagacin())
  expect(ucitajOllamu()).toEqual(OLLAMA_PODRAZUMEVANO)
  expect(OLLAMA_PODRAZUMEVANO).toEqual({ ukljuceno: false, adresa: 'http://localhost:11434', model: '' })
})

test('sacuvajOllamu pa ucitajOllamu vraća ista podešavanja, pod ključem rootkit_ollama', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  const p = { ukljuceno: true, adresa: 'http://localhost:9999', model: 'llama3' }
  sacuvajOllamu(p)
  expect(KLJUC_OLLAMA).toBe('rootkit_ollama')
  expect(KLJUC_OLLAMA in magacin.podaci).toBe(true)
  expect(ucitajOllamu()).toEqual(p)
})

test('ucitajOllamu: pokvaren ili pogrešnog oblika zapis daje podrazumevana podešavanja', () => {
  ;['{pokvareno', '[1]', '"tekst"', '{"ukljuceno":"da","adresa":"x","model":"y"}', '{"ukljuceno":true,"adresa":5,"model":"y"}'].forEach((tekst) => {
    vi.stubGlobal('localStorage', napraviMagacin({ [KLJUC_OLLAMA]: tekst }))
    expect(ucitajOllamu()).toEqual(OLLAMA_PODRAZUMEVANO)
  })
})

test('ucitajOllamu: uključena Ollama bez modela se učitava kao isključena', () => {
  vi.stubGlobal('localStorage', napraviMagacin({ [KLJUC_OLLAMA]: '{"ukljuceno":true,"adresa":"http://a","model":"  "}' }))
  expect(ucitajOllamu()).toEqual({ ukljuceno: false, adresa: 'http://a', model: '  ' })
})

test('Ollama podešavanja ne bacaju grešku kad localStorage nije dostupan i ne brišu se sa demo podacima', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  sacuvajOllamu({ ukljuceno: false, adresa: 'http://a', model: 'm' })
  vratiDemoPodatke()
  expect(ucitajOllamu().model).toBe('m')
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
  expect(ucitajOllamu()).toEqual(OLLAMA_PODRAZUMEVANO)
  expect(() => sacuvajOllamu(OLLAMA_PODRAZUMEVANO)).not.toThrow()
})

test('ucitaj: stariji sačuvani podaci (samo demo) dobijaju marka, jelenu i stefana sa rezervacijama', () => {
  const staraRez = DEMO_REZERVACIJE.filter((r) => r.korisnickoIme === 'demo')
  vi.stubGlobal(
    'localStorage',
    napraviMagacin({
      [KLJUCEVI.korisnici]: JSON.stringify([DEMO_KORISNIK]),
      [KLJUCEVI.rezervacije]: JSON.stringify(staraRez),
    }),
  )
  const s = ucitaj()
  expect(s.korisnici).toEqual(DEMO_KORISNICI)
  expect(s.rezervacije).toEqual(DEMO_REZERVACIJE)
})

test('sudo zatvoren: podrazumevano nije, pamti se u sessionStorage i vraća na otvoren', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('sessionStorage', magacin)
  expect(sudoZatvoren()).toBe(false)
  postaviSudoZatvoren(true)
  expect(magacin.podaci[KLJUC_SUDO_ZATVOREN]).toBeDefined()
  expect(sudoZatvoren()).toBe(true)
  postaviSudoZatvoren(false)
  expect(sudoZatvoren()).toBe(false)
})

test('sudo zatvoren: bez sessionStorage-a ne baca grešku i panel ostaje otvoren', () => {
  const pokvaren = {
    getItem: () => {
      throw new Error('blokirano')
    },
    setItem: () => {
      throw new Error('blokirano')
    },
    removeItem: () => {
      throw new Error('blokirano')
    },
  }
  vi.stubGlobal('sessionStorage', pokvaren)
  expect(sudoZatvoren()).toBe(false)
  expect(() => postaviSudoZatvoren(true)).not.toThrow()
  expect(() => postaviSudoZatvoren(false)).not.toThrow()
})

test('jezik: podrazumevano srpski, čuva se i čita, pokvaren zapis se ignoriše', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  expect(ucitajJezik()).toBe('sr')
  sacuvajJezik('en')
  expect(magacin.podaci[KLJUC_JEZIK]).toBe('en')
  expect(ucitajJezik()).toBe('en')
  magacin.podaci[KLJUC_JEZIK] = 'de'
  expect(ucitajJezik()).toBe('sr')
  magacin.podaci[KLJUC_JEZIK] = '{pokvareno'
  expect(ucitajJezik()).toBe('sr')
})

test('jezik: „Vrati demo podatke” ne menja izbor jezika', () => {
  const magacin = napraviMagacin()
  vi.stubGlobal('localStorage', magacin)
  sacuvajJezik('en')
  sacuvaj(demo)
  vratiDemoPodatke()
  expect(ucitajJezik()).toBe('en')
})

test('jezik: bez localStorage-a ne baca grešku', () => {
  const pokvaren = {
    getItem: () => {
      throw new Error('blokirano')
    },
    setItem: () => {
      throw new Error('blokirano')
    },
    removeItem: () => {
      throw new Error('blokirano')
    },
  }
  vi.stubGlobal('localStorage', pokvaren)
  expect(ucitajJezik()).toBe('sr')
  expect(() => sacuvajJezik('en')).not.toThrow()
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite čuvanje u localStorage: učitavanje, pogrešan oblik zapisa, vraćanje demo
 * podataka i podešavanja Ollame. AI ih je napisao u Zadatku 3, a posle pregleda dodao pogrešan
 * oblik elemenata i nepostojećeg aktivnog korisnika. Vredi objasniti test da pokvaren ključ ne
 * briše ostale, jer korisnik ne sme da izgubi rezervacije zbog jednog loše upisanog zapisa. Treba
 * da razumem lažni localStorage preko vi.stubGlobal. Pre odbrane želim da proverim šta se desi kad
 * localStorage uopšte nije dostupan.
 */
