/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/11-zadatak4-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4; posle pregleda je reducer
 *     izdvojen u services/stanje.ts, a funkcije konteksta stabilizovane (useCallback/useMemo);
 *     pregleda ga AI pregledač. Završne ispravke: vratiObrisano prima rezervaciju i njeno mesto.
 *     Završne ispravke: odjava briše zapamćenu nameru prijave. Zadatak 12: biljke se prevode
 *     (biljkeNaJeziku) po izabranom jeziku; greška profila je ključ.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao netestiran reducer van services i nestabilne
 *     identitete funkcija konteksta; ispravljeno; sitno, nije ispravljeno: izvođenje „Ime P.” nije
 *     testirano, a crypto.randomUUID traži siguran kontekst (localhost je u redu).
 */


import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import type { Biljka, Korisnik, Preuzimanje, Rezervacija } from '../models/modeli.ts'
import { BILJKE } from '../services/PlantService.ts'
import { biljkeNaJeziku } from '../services/biljkeNaJeziku.ts'
import { useJezik } from './Jezik.tsx'
import { obrisi as obrisiNameru } from '../services/namera.ts'
import { vratiDemoPodatke, sacuvaj, ucitaj } from '../services/skladiste.ts'
import { reducer, type Izmene, type Podaci } from '../services/stanje.ts'
import { izmeniProfil, prijavi, registruj } from '../services/UserService.ts'

type Greske = Record<string, string>
type Akcija = { tekst: string; na: () => void }

function pocetno(): Podaci {
  return { ...ucitaj(), demoEpoha: 0 }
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
  biljke: Biljka[] // BILJKE na izabranom jeziku + recenzije iz skladišta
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
  vratiObrisano(rezervacija: Rezervacija, indeks: number): void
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
  const { jezik } = useJezik()
  const [s, dispatch] = useReducer(reducer, undefined, pocetno)
  const [lista, postaviListu] = useState<Obavestenje[]>([])

  // Funkcije ispod su stabilne (useCallback), pa čitaju najnovije stanje preko ref-a.
  const trenutno = useRef(s)
  trenutno.current = s

  // Posle svake izmene odmah u skladište.
  useEffect(() => {
    sacuvaj({ korisnici: s.korisnici, aktivni: s.aktivni, rezervacije: s.rezervacije, recenzije: s.recenzije })
  }, [s.korisnici, s.aktivni, s.rezervacije, s.recenzije])

  // Biljke sa tekstovima izabranog jezika; recenzije koje su korisnici sami napisali ostaju na jeziku na kom su napisane.
  const biljke = useMemo(
    () => biljkeNaJeziku(BILJKE, jezik).map((b) => ({ ...b, recenzije: [...b.recenzije, ...(s.recenzije[b.id] ?? [])] })),
    [s.recenzije, jezik],
  )

  const aktivni = useMemo(
    () => s.korisnici.find((k) => k.korisnickoIme === s.aktivni) ?? null,
    [s.korisnici, s.aktivni],
  )

  const prijava = useCallback((korisnickoIme: string, lozinka: string) => {
    if (prijavi(trenutno.current.korisnici, korisnickoIme, lozinka) === null) return false
    dispatch({ tip: 'prijava', korisnickoIme, lozinka })
    return true
  }, [])
  const odjava = useCallback(() => {
    obrisiNameru() // zapamćena namera prijave ne sme da preživi odjavu
    dispatch({ tip: 'odjava' })
  }, [])
  const registracija = useCallback((korisnik: Korisnik) => {
    const r = registruj(trenutno.current.korisnici, korisnik)
    if (!r.ok) return r.greske
    dispatch({ tip: 'registracija', korisnik })
    return {}
  }, [])
  const izmenaProfila = useCallback((korisnik: Korisnik) => {
    const { aktivni: ime, korisnici } = trenutno.current
    if (ime === null) return { korisnickoIme: 'profilPrijava' } // ključ greške; tekst je u rečniku
    const r = izmeniProfil(korisnici, ime, korisnik)
    if (!r.ok) return r.greske
    dispatch({ tip: 'izmenaProfila', korisnik })
    return {}
  }, [])
  const rezervisi = useCallback(
    (biljkaId: number, kolicina: number, preuzimanje: Preuzimanje, napomena: string) => {
      const ulaz = { biljkaId, kolicina, preuzimanje, napomena }
      dispatch({ tip: 'rezervisi', ulaz, id: crypto.randomUUID(), datum: danas() })
    },
    [],
  )
  const izmeni = useCallback((id: string, izmene: Izmene) => dispatch({ tip: 'izmeni', id, izmene }), [])
  const otkazi = useCallback((id: string) => dispatch({ tip: 'otkazi', id }), [])
  const oznaciPristiglo = useCallback((id: string) => dispatch({ tip: 'oznaciPristiglo', id }), [])
  const obrisi = useCallback((id: string) => dispatch({ tip: 'obrisi', id }), [])
  const vratiObrisano = useCallback((rezervacija: Rezervacija, indeks: number) => dispatch({ tip: 'vratiObrisano', rezervacija, indeks }), [])
  const oceni = useCallback((id: string, ocena: number, tekst: string) => {
    const { aktivni: ime, korisnici } = trenutno.current
    const k = korisnici.find((x) => x.korisnickoIme === ime)
    if (!k) return
    // „Ime P.”: ime i prvo slovo prezimena
    const autor = `${k.ime} ${k.prezime.charAt(0)}.`
    dispatch({ tip: 'oceni', id, ocena, tekst, autor, datum: danas() })
  }, [])
  const obavesti = useCallback((tekst: string, akcija?: Akcija) => {
    postaviListu((stara) => [...stara, { id: crypto.randomUUID(), tekst, akcija }])
  }, [])
  const vratiDemo = useCallback(() => {
    vratiDemoPodatke()
    dispatch({ tip: 'ponovo', ucitano: ucitaj() })
  }, [])
  const zatvori = useCallback((id: string) => postaviListu((stara) => stara.filter((o) => o.id !== id)), [])

  const vrednost = useMemo<StanjeVrednost>(
    () => ({
      korisnici: s.korisnici,
      aktivni,
      rezervacije: s.rezervacije,
      biljke,
      demoEpoha: s.demoEpoha,
      prijava,
      odjava,
      registracija,
      izmenaProfila,
      rezervisi,
      izmeni,
      otkazi,
      oznaciPristiglo,
      obrisi,
      vratiObrisano,
      oceni,
      obavesti,
      vratiDemo,
    }),
    [s.korisnici, s.rezervacije, s.demoEpoha, aktivni, biljke, prijava, odjava, registracija, izmenaProfila, rezervisi, izmeni, otkazi, oznaciPristiglo, obrisi, vratiObrisano, oceni, obavesti, vratiDemo],
  )

  const obavestenja = useMemo(() => ({ lista, zatvori }), [lista, zatvori])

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
/* REFLEKSIJA (autor, 50–100 reči):
 * Stanje.tsx je glavni kontekst aplikacije: korisnici, korpa, recenzije i funkcije koje ih menjaju.
 * AI ga je napisao u Zadatku 4; posle pregleda je reducer izdvojen u services/stanje.ts radi
 * testiranja, a funkcije konteksta stabilizovane sa useCallback i useMemo. Treba da razumem zašto
 * funkcije čitaju stanje preko ref-a trenutno i zašto se „Poništi” brisanja radi preko
 * vratiObrisano. Pre odbrane proveriti neispravljeno: „Ime P.” nije testirano, a crypto.randomUUID
 * traži siguran kontekst.
 */
