/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import type { Biljka, Korisnik, Preuzimanje, Recenzija, Rezervacija } from '../models/modeli.ts'
import { BILJKE } from '../services/PlantService.ts'
import { vratiDemoPodatke, sacuvaj, ucitaj } from '../services/skladiste.ts'
import { izmeniProfil, prijavi, registruj } from '../services/UserService.ts'
import * as rez from '../services/rezervacije.ts'

type Greske = Record<string, string>
type Akcija = { tekst: string; na: () => void }
type Izmene = { kolicina: number; preuzimanje: Preuzimanje; napomena: string }
type Ulaz = { biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string }

// Sve što se čuva u skladištu, plus poslednja obrisana stavka (za „Poništi”) i brojač vraćanja demo podataka.
interface Podaci {
  korisnici: Korisnik[]
  aktivni: string | null // korisničko ime prijavljenog korisnika
  rezervacije: Rezervacija[]
  recenzije: Record<number, Recenzija[]>
  obrisano: { rezervacija: Rezervacija; indeks: number } | null
  demoEpoha: number
}

type Dogadjaj =
  | { tip: 'prijava'; korisnickoIme: string; lozinka: string }
  | { tip: 'odjava' }
  | { tip: 'registracija'; korisnik: Korisnik }
  | { tip: 'izmenaProfila'; korisnik: Korisnik }
  | { tip: 'rezervisi'; ulaz: Ulaz; id: string; datum: string }
  | { tip: 'izmeni'; id: string; izmene: Izmene }
  | { tip: 'otkazi'; id: string }
  | { tip: 'oznaciPristiglo'; id: string }
  | { tip: 'obrisi'; id: string }
  | { tip: 'vratiObrisano' }
  | { tip: 'oceni'; id: string; ocena: number; tekst: string; autor: string; datum: string }
  | { tip: 'ponovo'; ucitano: ReturnType<typeof ucitaj> }

function pocetno(): Podaci {
  return { ...ucitaj(), obrisano: null, demoEpoha: 0 }
}

// Korisnik sme da menja samo svoje rezervacije.
function jeMoja(s: Podaci, id: string): boolean {
  return s.aktivni !== null && s.rezervacije.some((r) => r.id === id && r.korisnickoIme === s.aktivni)
}

// Reducer samo poziva čiste funkcije iz servisa; id i datum stižu u događaju.
function reducer(s: Podaci, d: Dogadjaj): Podaci {
  switch (d.tip) {
    case 'prijava': {
      const k = prijavi(s.korisnici, d.korisnickoIme, d.lozinka)
      return k ? { ...s, aktivni: k.korisnickoIme, obrisano: null } : s
    }
    case 'odjava':
      return { ...s, aktivni: null, obrisano: null }
    case 'registracija': {
      const r = registruj(s.korisnici, d.korisnik)
      return r.ok ? { ...s, korisnici: r.korisnici, aktivni: d.korisnik.korisnickoIme.trim(), obrisano: null } : s
    }
    case 'izmenaProfila': {
      if (s.aktivni === null) return s
      const r = izmeniProfil(s.korisnici, s.aktivni, d.korisnik)
      return r.ok ? { ...s, korisnici: r.korisnici } : s
    }
    case 'rezervisi': {
      if (s.aktivni === null) return s
      const ulaz = { ...d.ulaz, korisnickoIme: s.aktivni }
      return { ...s, rezervacije: rez.rezervisi(s.rezervacije, ulaz, d.id, d.datum) }
    }
    case 'izmeni':
      return jeMoja(s, d.id) ? { ...s, rezervacije: rez.izmeni(s.rezervacije, d.id, d.izmene) } : s
    case 'otkazi':
      return jeMoja(s, d.id) ? { ...s, rezervacije: rez.otkazi(s.rezervacije, d.id) } : s
    case 'oznaciPristiglo':
      return jeMoja(s, d.id) ? { ...s, rezervacije: rez.oznaciPristiglo(s.rezervacije, d.id) } : s
    case 'obrisi': {
      if (!jeMoja(s, d.id)) return s
      const nove = rez.obrisi(s.rezervacije, d.id)
      if (nove === s.rezervacije) return s // nije „pristiglo”, ništa se ne briše
      const indeks = s.rezervacije.findIndex((r) => r.id === d.id)
      return { ...s, rezervacije: nove, obrisano: { rezervacija: s.rezervacije[indeks], indeks } }
    }
    case 'vratiObrisano': {
      if (s.obrisano === null) return s
      const { rezervacija, indeks } = s.obrisano
      const vracene = [...s.rezervacije.slice(0, indeks), rezervacija, ...s.rezervacije.slice(indeks)]
      return { ...s, rezervacije: vracene, obrisano: null }
    }
    case 'oceni': {
      if (!jeMoja(s, d.id)) return s
      const nove = rez.oceni(s.rezervacije, d.id, d.ocena, d.tekst)
      if (nove === s.rezervacije) return s // ocena nije prihvaćena
      const biljkaId = s.rezervacije.find((r) => r.id === d.id)!.biljkaId
      const recenzija: Recenzija = { autor: d.autor, datum: d.datum, ocena: d.ocena, tekst: d.tekst }
      const recenzije = { ...s.recenzije, [biljkaId]: [...(s.recenzije[biljkaId] ?? []), recenzija] }
      return { ...s, rezervacije: nove, recenzije }
    }
    case 'ponovo':
      return { ...d.ucitano, obrisano: null, demoEpoha: s.demoEpoha + 1 }
  }
}

// Današnji datum po lokalnom vremenu, „YYYY-MM-DD”.
function danas(): string {
  const t = new Date()
  const mm = String(t.getMonth() + 1).padStart(2, '0')
  const dd = String(t.getDate()).padStart(2, '0')
  return `${t.getFullYear()}-${mm}-${dd}`
}

export interface StanjeVrednost {
  korisnici: Korisnik[]
  aktivni: Korisnik | null
  rezervacije: Rezervacija[]
  biljke: Biljka[] // BILJKE + recenzije iz skladišta
  demoEpoha: number // raste svaki put kad se vrate demo podaci (agent tada počinje ispočetka)
  prijava(korisnickoIme: string, lozinka: string): boolean
  odjava(): void
  registracija(k: Korisnik): Greske
  izmenaProfila(k: Korisnik): Greske
  rezervisi(biljkaId: number, kolicina: number, preuzimanje: Preuzimanje, napomena: string): void
  izmeni(id: string, izmene: Izmene): void
  otkazi(id: string): void
  oznaciPristiglo(id: string): void
  obrisi(id: string): void
  vratiObrisano(): void
  oceni(id: string, ocena: number, tekst: string): void
  obavesti(tekst: string, akcija?: Akcija): void
  vratiDemo(): void
}

export interface Obavestenje {
  id: string
  tekst: string
  akcija?: Akcija
}

// Obaveštenja se ne čuvaju, pa imaju zaseban kontekst; čita ih samo Obavestenja.tsx.
interface ObavestenjaVrednost {
  lista: Obavestenje[]
  zatvori(id: string): void
}

const StanjeKontekst = createContext<StanjeVrednost | null>(null)
const ObavestenjaKontekst = createContext<ObavestenjaVrednost | null>(null)

export function StanjeProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducer, undefined, pocetno)
  const [lista, postaviListu] = useState<Obavestenje[]>([])
  const zatvori = useCallback((id: string) => postaviListu((stara) => stara.filter((o) => o.id !== id)), []) // stabilna funkcija: ne restartuje odbrojavanje

  // Posle svake izmene odmah u skladište.
  useEffect(() => {
    sacuvaj({ korisnici: s.korisnici, aktivni: s.aktivni, rezervacije: s.rezervacije, recenzije: s.recenzije })
  }, [s.korisnici, s.aktivni, s.rezervacije, s.recenzije])

  const biljke = useMemo(
    () => BILJKE.map((b) => ({ ...b, recenzije: [...b.recenzije, ...(s.recenzije[b.id] ?? [])] })),
    [s.recenzije],
  )

  const aktivni = s.korisnici.find((k) => k.korisnickoIme === s.aktivni) ?? null

  const vrednost: StanjeVrednost = {
    korisnici: s.korisnici,
    aktivni,
    rezervacije: s.rezervacije,
    biljke,
    demoEpoha: s.demoEpoha,

    prijava(korisnickoIme, lozinka) {
      if (prijavi(s.korisnici, korisnickoIme, lozinka) === null) return false
      dispatch({ tip: 'prijava', korisnickoIme, lozinka })
      return true
    },
    odjava() {
      dispatch({ tip: 'odjava' })
    },
    registracija(korisnik) {
      const r = registruj(s.korisnici, korisnik)
      if (!r.ok) return r.greske
      dispatch({ tip: 'registracija', korisnik })
      return {}
    },
    izmenaProfila(korisnik) {
      if (s.aktivni === null) return { korisnickoIme: 'Prijavite se da biste menjali profil.' }
      const r = izmeniProfil(s.korisnici, s.aktivni, korisnik)
      if (!r.ok) return r.greske
      dispatch({ tip: 'izmenaProfila', korisnik })
      return {}
    },

    rezervisi(biljkaId, kolicina, preuzimanje, napomena) {
      const ulaz = { biljkaId, kolicina, preuzimanje, napomena }
      dispatch({ tip: 'rezervisi', ulaz, id: crypto.randomUUID(), datum: danas() })
    },
    izmeni: (id, izmene) => dispatch({ tip: 'izmeni', id, izmene }),
    otkazi: (id) => dispatch({ tip: 'otkazi', id }),
    oznaciPristiglo: (id) => dispatch({ tip: 'oznaciPristiglo', id }),
    obrisi: (id) => dispatch({ tip: 'obrisi', id }),
    vratiObrisano: () => dispatch({ tip: 'vratiObrisano' }),
    oceni(id, ocena, tekst) {
      if (aktivni === null) return
      // „Ime P.”: ime i prvo slovo prezimena
      const autor = `${aktivni.ime} ${aktivni.prezime.charAt(0)}.`
      dispatch({ tip: 'oceni', id, ocena, tekst, autor, datum: danas() })
    },

    obavesti(tekst, akcija) {
      postaviListu((stara) => [...stara, { id: crypto.randomUUID(), tekst, akcija }])
    },
    vratiDemo() {
      vratiDemoPodatke()
      dispatch({ tip: 'ponovo', ucitano: ucitaj() })
    },
  }

  const obavestenja: ObavestenjaVrednost = { lista, zatvori }

  return (
    <StanjeKontekst.Provider value={vrednost}>
      <ObavestenjaKontekst.Provider value={obavestenja}>{children}</ObavestenjaKontekst.Provider>
    </StanjeKontekst.Provider>
  )
}

export function useStanje(): StanjeVrednost {
  const v = useContext(StanjeKontekst)
  if (v === null) throw new Error('useStanje se mora koristiti unutar <StanjeProvider>.')
  return v
}

export function useObavestenja(): ObavestenjaVrednost {
  const v = useContext(ObavestenjaKontekst)
  if (v === null) throw new Error('useObavestenja se mora koristiti unutar <StanjeProvider>.')
  return v
}
/* REFLEKSIJA (autor, 50–100 reči): */
