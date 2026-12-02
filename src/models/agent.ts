/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/25-zadatak8-izvrsilac.md, ai-log/27-zadatak8-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 8 iz plana; pregleda ga AI
 *     pregledač. Ispravka 1: polje prethodniFilteri. Završne ispravke: login_required ima oznaku
 *     nastavi.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 8: „nazad” je brisao celu pretragu, pa je
 *     dodato polje prethodniFilteri (ispravka 1).
 */

import type { Biljka, Filter, Preuzimanje } from './modeli.ts'

// Šta korisnik želi, kako ga je razumeo prepoznavač (pravila ili Ollama).
export type Namera =
  | { intent: 'greet' }
  | { intent: 'help' }
  | { intent: 'about_user' }
  | { intent: 'back' }
  | { intent: 'restart' }
  | { intent: 'search'; filter: Filter }
  | { intent: 'more' }
  | { intent: 'order'; biljkaId?: number }
  | { intent: 'quantity'; kolicina: number }
  | { intent: 'pickup'; preuzimanje: Preuzimanje }
  | { intent: 'confirm' }
  | { intent: 'deny' }
  | { intent: 'nlu_fallback' }

// Gde se razgovor nalazi: početak, pretraga ili jedan od koraka naručivanja.
export type Korak = 'pocetak' | 'pretraga' | 'nar_biljka' | 'nar_kolicina' | 'nar_preuzimanje' | 'nar_potvrda'

export interface StanjeAgenta {
  korak: Korak
  filter: Filter // sabrani kriterijumi pretrage
  prethodniFilteri: Filter[] // ranije verzije filtera, da „nazad” ukloni poslednji kriterijum
  pogoci: number[] // id-jevi svih pogodaka
  prikazano: number // koliko je pogodaka već prikazano
  nacrt: { biljkaId?: number; kolicina?: number; preuzimanje?: Preuzimanje } // rezervacija u pripremi
}

export type Prilog =
  | { tip: 'plant_list'; biljke: Biljka[] }
  | { tip: 'create_order'; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje }
  | { tip: 'login_required'; nastavi?: boolean } // nastavi: prijava je tražena zbog potvrde rezervacije, pa se posle nje potvrda šalje sama

// Jedna poruka agenta: tekst, neobavezan prilog (podatak koji panel crta) i brzi odgovori.
export interface Odgovor {
  tekst: string
  prilog?: Prilog
  brzi?: string[]
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su tipovi agenta: Namera, StanjeAgenta, Prilog i Odgovor. AI ih je napisao u Zadatku 8, a
 * pregled je našao da „nazad” briše celu pretragu, pa je dodato polje prethodniFilteri. Treba da
 * razumem Namera kao discriminated union: polje intent određuje koja su ostala polja dostupna, pa
 * switch po intent proverava svaki slučaj. Korak je mala mašina stanja za naručivanje. Pre odbrane
 * treba da znam da nabrojim sve namere i objasnim kako se dodaje nova.
 */
