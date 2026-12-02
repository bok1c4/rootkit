/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md, ai-log/17-zadatak6-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: razlog se čuva u zapamćenoj nameri (ne u router
 *     state-u), dodat procitaj(), stroža provera količine. Završne ispravke: obrisi() za odjavu i
 *     odustajanje od prijave.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da se namera gubi kad gost stigne na prijavu
 *     bez router state-a i da se nečitljiva količina prihvata; ispravljeno; sitno, nije
 *     ispravljeno: procitaj i uzmi dupliraju čitanje iz sessionStorage.
 */

import type { Preuzimanje } from '../models/modeli.ts'

// Zašto je gost poslat na prijavu (određuje objašnjenje na stranici prijave).
export type Razlog = 'rezervacija' | 'korpa' | 'profil'

// Šta gost želi da uradi pre prijave: gde da se vrati i, ako je kliknuo „Rezerviši”, šta da rezerviše.
export type Zapamceno = {
  putanja: string
  razlog?: Razlog
  rezervacija?: { biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string }
}

const KLJUC = 'rootkit.namera'

// Zapisuje nameru u sessionStorage (preživljava osvežavanje stranice prijave). Nikad ne baca grešku.
export function zapamti(z: Zapamceno): void {
  try {
    sessionStorage.setItem(KLJUC, JSON.stringify(z))
  } catch {
    // skladište nedostupno: namera se gubi, ali aplikacija radi dalje
  }
}

function jeZapamceno(x: unknown): x is Zapamceno {
  if (typeof x !== 'object' || x === null) return false
  const o = x as Record<string, unknown>
  if (typeof o.putanja !== 'string') return false
  if (o.razlog !== undefined && o.razlog !== 'rezervacija' && o.razlog !== 'korpa' && o.razlog !== 'profil') return false
  if (o.rezervacija === undefined) return true
  const r = o.rezervacija as Record<string, unknown> | null
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.biljkaId === 'number' &&
    Number.isInteger(r.kolicina) &&
    (r.kolicina as number) >= 1 &&
    (r.kolicina as number) <= 99 &&
    (r.preuzimanje === 'dostava' || r.preuzimanje === 'licno') &&
    typeof r.napomena === 'string'
  )
}

// Vraća zapamćenu nameru i odmah je BRIŠE, pa se svaka namera izvrši najviše jednom.
// Prazno, pokvareno ili pogrešnog oblika: null.
export function uzmi(): Zapamceno | null {
  try {
    const tekst = sessionStorage.getItem(KLJUC)
    sessionStorage.removeItem(KLJUC)
    if (tekst === null) return null
    const x: unknown = JSON.parse(tekst)
    return jeZapamceno(x) ? x : null
  } catch {
    return null
  }
}

// Briše zapamćenu nameru (odjava, odustajanje od prijave).
export function obrisi(): void {
  try {
    sessionStorage.removeItem(KLJUC)
  } catch {
    // skladište nedostupno: nema šta da se briše
  }
}

// Samo čita nameru (ne briše je); stranica prijave tako prikazuje objašnjenje i posle osvežavanja.
export function procitaj(): Zapamceno | null {
  try {
    const tekst = sessionStorage.getItem(KLJUC)
    if (tekst === null) return null
    const x: unknown = JSON.parse(tekst)
    return jeZapamceno(x) ? x : null
  } catch {
    return null
  }
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl pamti šta je gost hteo da uradi pre prijave, u sessionStorage, da ga prijava vrati i
 * izvrši rezervaciju. AI ga je napisao u Zadatku 6, a pregled je našao da se namera gubi bez router
 * state-a i da se nečitljiva količina prihvata; dodat je procitaj i stroža provera. Treba da
 * razumem uzmi(): ona čita i briše, pa se namera izvrši najviše jednom. Procitaj i uzmi dupliraju
 * čitanje, što nije ispravljeno i treba da znam da kažem.
 */
