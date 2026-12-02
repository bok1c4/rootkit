/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija);
 *     pregleda ga AI pregledač. Zadatak 13: dodat agentRecnici (rečnici agenta).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { agentEn } from './agent.en.ts'
import { agentSr, type AgentRecnik } from './agent.sr.ts'
import { en } from './en.ts'
import { sr, type Recnik } from './sr.ts'

export type Jezik = 'sr' | 'en'
export type { Recnik, AgentRecnik }

export const JEZICI: Jezik[] = ['sr', 'en']
export const recnici: Record<Jezik, Recnik> = { sr, en }
export const agentRecnici: Record<Jezik, AgentRecnik> = { sr: agentSr, en: agentEn } // tekstovi koje sudo piše

export function jeJezik(x: unknown): x is Jezik {
  return x === 'sr' || x === 'en'
}

// Ključ greške iz servisa → rečenica na jeziku rečnika. Nepoznat ključ se vraća nepromenjen.
export function poruka(t: Recnik, kljuc: string): string {
  return (t.greske as Record<string, string>)[kljuc] ?? kljuc
}

// Oznaka tipa ili ciljne grupe za prikaz (ključ u podacima ostaje srpski).
export function oznakaTipa(t: Recnik, tip: string): string {
  return t.oznakeTipova[tip] ?? tip
}
export function oznakaGrupe(t: Recnik, grupa: string): string {
  return t.oznakeGrupa[grupa] ?? grupa
}

// Ključeve (tipove, grupe) poređa po abecedi prikazanih oznaka u datom jeziku.
export function poredjajPoOznaci(kljucevi: string[], oznaka: (kljuc: string) => string, jezik: Jezik): string[] {
  return [...kljucevi].sort((a, b) => oznaka(a).localeCompare(oznaka(b), jezik === 'sr' ? 'sr-Latn' : 'en'))
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl povezuje dva rečnika: izvozi tip Jezik, rečnike recnici i agentRecnici i male pomoćne
 * funkcije. AI ga je napravio u Zadatku 12, a u Zadatku 13 dodao rečnike agenta. Treba da razumem
 * poruka(t, kljuc): servisi vraćaju ključ greške, a ovde se on pretvara u rečenicu na izabranom
 * jeziku, pa su servisi nezavisni od jezika. Tip jeJezik je type guard. Pre odbrane treba da prođem
 * gde se još koristi poredjajPoOznaci.
 */
