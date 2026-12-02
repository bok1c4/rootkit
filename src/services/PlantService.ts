/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md, ai-log/05-zadatak3-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md,
 *     ai-log/50-zadatak14-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI
 *     pregledač. U Zadatku 3: tipovi se porede preko normalizuj, localeCompare sa 'sr-Latn', bez !
 *     u funkcijama. Zadatak 12: TEKST_SVETLA i TEKST_VODE prebačeni u rečnike; sitne ispravke:
 *     uklonjeni su i ti izvozi (agent ih ne koristi). Zadatak 14: filtrirajBiljke (filter imena na
 *     oba jezika) premešten iz korak.ts, sa testom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 2: tipovi su se poredili bez normalizuj,
 *     localeCompare je koristio 'sr', a u funkcijama su stajali operatori „!”; ispravljeno u
 *     Zadatku 3.
 */

import type { Biljka, Filter } from '../models/modeli.ts'
import { BILJKE } from '../data/biljke.ts'
import { normalizuj } from './tekst.ts'
import { sviNazivi } from './biljkeNaJeziku.ts'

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

// Isto što i filtriraj, samo se naziv traži u nazivu biljke na oba jezika: razgovor sa agentom može da pređe sa
// jednog jezika na drugi, a filter „naziv lavanda” mora da važi i kad su biljke na engleskom.
export function filtrirajBiljke(biljke: Biljka[], filter: Filter): Biljka[] {
  const { naziv, ...ostalo } = filter
  const pogodci = filtriraj(biljke, ostalo)
  if (!naziv) return pogodci
  return pogodci.filter((b) => sviNazivi(b).some((n) => sadrzi(n, naziv)))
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

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su čiste funkcije nad katalogom: filtriraj, prosecnaOcena, rangCene i pomoćne. AI ih je
 * napisao u Zadatku 2, a u Zadatku 3 ispravljeno je poređenje tipova preko normalizuj i
 * localeCompare sa „sr-Latn”. Treba da razumem filtriraj: jedan if po kriterijumu, a biljka ostaje
 * samo ako prođe sve, pa prazan filter vraća sve. rangCene ima pragove 1000 i 2500. Pre odbrane
 * treba da vežbam kako se dodaje novi kriterijum ili promenila pragove.
 */
