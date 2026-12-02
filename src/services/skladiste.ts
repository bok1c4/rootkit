/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import type { Korisnik, Recenzija, Rezervacija } from '../models/modeli.ts'

export const KLJUCEVI = {
  korisnici: 'rootkit_korisnici',
  aktivni: 'rootkit_aktivni',
  rezervacije: 'rootkit_rezervacije',
  recenzije: 'rootkit_recenzije',
}

export interface Stanje {
  korisnici: Korisnik[]
  aktivni: string | null
  rezervacije: Rezervacija[]
  recenzije: Record<number, Recenzija[]> // nove recenzije korisnika, po id-u biljke
}

// Čita jedan ključ; vraća undefined ako ga nema, ne može da se parsira ili localStorage nije dostupan.
function procitaj(kljuc: string): unknown {
  try {
    const tekst = localStorage.getItem(kljuc)
    return tekst === null ? undefined : JSON.parse(tekst)
  } catch {
    return undefined
  }
}

// Svaki ključ se proverava zasebno: pokvaren ključ se zamenjuje demo podacima, ostali ostaju.
export function ucitaj(): Stanje {
  const korisnici = procitaj(KLJUCEVI.korisnici)
  const aktivni = procitaj(KLJUCEVI.aktivni)
  const rezervacije = procitaj(KLJUCEVI.rezervacije)
  const recenzije = procitaj(KLJUCEVI.recenzije)
  return {
    korisnici: Array.isArray(korisnici) ? (korisnici as Korisnik[]) : [DEMO_KORISNIK],
    aktivni: typeof aktivni === 'string' ? aktivni : null,
    rezervacije: Array.isArray(rezervacije) ? (rezervacije as Rezervacija[]) : DEMO_REZERVACIJE,
    recenzije:
      typeof recenzije === 'object' && recenzije !== null && !Array.isArray(recenzije)
        ? (recenzije as Record<number, Recenzija[]>)
        : {},
  }
}

export function sacuvaj(stanje: Stanje): void {
  try {
    localStorage.setItem(KLJUCEVI.korisnici, JSON.stringify(stanje.korisnici))
    if (stanje.aktivni === null) localStorage.removeItem(KLJUCEVI.aktivni)
    else localStorage.setItem(KLJUCEVI.aktivni, JSON.stringify(stanje.aktivni))
    localStorage.setItem(KLJUCEVI.rezervacije, JSON.stringify(stanje.rezervacije))
    localStorage.setItem(KLJUCEVI.recenzije, JSON.stringify(stanje.recenzije))
  } catch {
    // localStorage nije dostupan (privatni režim, pun prostor): aplikacija radi dalje bez trajnog čuvanja.
  }
}

// Briše sva četiri ključa, pa sledeći ucitaj() vraća demo podatke.
export function vratiDemoPodatke(): void {
  try {
    Object.values(KLJUCEVI).forEach((kljuc) => localStorage.removeItem(kljuc))
  } catch {
    // nema šta da se briše
  }
}

/* REFLEKSIJA (autor, 50–100 reči): */
