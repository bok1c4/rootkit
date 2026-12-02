/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/15-zadatak6-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 6 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Preuzimanje } from '../models/modeli.ts'

// Šta gost želi da uradi pre prijave: gde da se vrati i, ako je kliknuo „Rezerviši”, šta da rezerviše.
export type Zapamceno = {
  putanja: string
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
  if (o.rezervacija === undefined) return true
  const r = o.rezervacija as Record<string, unknown> | null
  return (
    typeof r === 'object' &&
    r !== null &&
    typeof r.biljkaId === 'number' &&
    typeof r.kolicina === 'number' &&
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

/* REFLEKSIJA (autor, 50–100 reči): */
