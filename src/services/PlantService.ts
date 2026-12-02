/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md, ai-log/05-zadatak3-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI pregledač. U Zadatku 3: tipovi se porede preko normalizuj, localeCompare sa 'sr-Latn', bez ! u funkcijama.
 * (4) Uočena ograničenja ili greške: pregled Zadatka 2: tipovi su se poredili bez normalizuj, localeCompare je koristio 'sr', a u funkcijama su stajali operatori „!”; ispravljeno u Zadatku 3.
 */

import type { Biljka, Filter, Nivo } from '../models/modeli.ts'
import { BILJKE } from '../data/biljke.ts'
import { normalizuj } from './tekst.ts'

export { BILJKE }

// Prosek ocena iz recenzija, zaokružen na 1 decimalu; 0 ako nema recenzija.
export function prosecnaOcena(b: Biljka): number {
  if (b.recenzije.length === 0) return 0
  const zbir = b.recenzije.reduce((suma, r) => suma + r.ocena, 0)
  return Math.round((zbir / b.recenzije.length) * 10) / 10
}

export function brojOcena(b: Biljka): number {
  return b.recenzije.length
}

// Niži: do 1.000 RSD, srednji: 1.000–2.500, viši: preko 2.500.
export function rangCene(cena: number): 'niži' | 'srednji' | 'viši' {
  if (cena < 1000) return 'niži'
  if (cena <= 2500) return 'srednji'
  return 'viši'
}

export function biljkaPoId(biljke: Biljka[], id: number): Biljka | undefined {
  return biljke.find((b) => b.id === id)
}

// Sadrzi li tekst traženi podniz (bez obzira na velika slova i dijakritike).
function sadrzi(tekst: string, trazeno: string): boolean {
  return normalizuj(tekst).includes(normalizuj(trazeno))
}

// Vraća biljke koje zadovoljavaju SVE zadate kriterijume. Prazan filter vraća sve.
export function filtriraj(biljke: Biljka[], f: Filter): Biljka[] {
  return biljke.filter((b) => {
    if (f.naziv && !sadrzi(b.naziv, f.naziv)) return false
    if (f.opis && !sadrzi([b.opis, b.sadnja, ...b.nega].join(' '), f.opis)) return false
    if (f.tipovi && f.tipovi.length > 0 && !f.tipovi.some((t) => b.tipovi.some((x) => normalizuj(x) === normalizuj(t)))) return false
    if (f.ciljnaGrupa) {
      const trazena = normalizuj(f.ciljnaGrupa)
      if (!b.ciljneGrupe.some((g) => normalizuj(g) === trazena)) return false
    }
    if (f.datumOd && b.datumProizvodnje < f.datumOd) return false
    if (f.datumDo && b.datumProizvodnje > f.datumDo) return false
    if (f.cenaOd !== undefined && b.cena < f.cenaOd) return false
    if (f.cenaDo !== undefined && b.cena > f.cenaDo) return false
    if (f.minOcena !== undefined && prosecnaOcena(b) < f.minOcena) return false
    if (f.tekstRecenzije) {
      const trazeno = f.tekstRecenzije
      if (!b.recenzije.some((r) => sadrzi(r.tekst, trazeno))) return false
    }
    return true
  })
}

// Jedinstvene vrednosti, po abecedi (srpski redosled slova).
function jedinstveno(vrednosti: string[]): string[] {
  return [...new Set(vrednosti)].sort((a, b) => a.localeCompare(b, 'sr-Latn'))
}

export function sviTipovi(biljke: Biljka[]): string[] {
  return jedinstveno(biljke.flatMap((b) => b.tipovi))
}

export function sveCiljneGrupe(biljke: Biljka[]): string[] {
  return jedinstveno(biljke.flatMap((b) => b.ciljneGrupe))
}

export const TEKST_SVETLA: Record<Nivo, string> = {
  1: 'skoro bez svetla (soba bez prozora, uz veštačko svetlo)',
  2: 'malo svetla (dalje od prozora ili senovit ugao)',
  3: 'umereno svetlo (blizu prozora, bez direktnog sunca)',
  4: 'dosta svetla (svetao prozor, nekoliko sati sunca)',
  5: 'puno direktnog sunca (južni prozor ili otvoren prostor)',
}

export const TEKST_VODE: Record<Nivo, string> = {
  1: 'na 2–3 nedelje',
  2: 'jednom u dve nedelje',
  3: 'jednom nedeljno',
  4: 'dvaput nedeljno',
  5: 'svaki dan',
}

/* REFLEKSIJA (autor, 50–100 reči): */
