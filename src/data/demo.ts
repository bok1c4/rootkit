/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Korisnik, Rezervacija } from '../models/modeli.ts'

// Demo nalog: prijava "demo" / "demo123". Vrste su tipovi koji postoje u katalogu.
export const DEMO_KORISNIK: Korisnik = {
  ime: 'Demo',
  prezime: 'Korisnik',
  email: 'demo@rootkit.rs',
  telefon: '+381 64 123 4567',
  adresa: 'Bulevar primera 10, Beograd',
  omiljeneVrste: ['sobna', 'malo svetla'],
  korisnickoIme: 'demo',
  lozinka: 'demo123',
}

// Po jedna rezervacija u svakom statusu (fiksni id-jevi i datumi).
export const DEMO_REZERVACIJE: Rezervacija[] = [
  {
    id: 'demo-1',
    korisnickoIme: 'demo',
    biljkaId: 3,
    kolicina: 2,
    preuzimanje: 'dostava',
    napomena: 'Pozvati pre dostave.',
    status: 'rezervisano',
    datum: '2026-11-28',
  },
  {
    id: 'demo-2',
    korisnickoIme: 'demo',
    biljkaId: 1,
    kolicina: 1,
    preuzimanje: 'licno',
    napomena: '',
    status: 'pristiglo',
    datum: '2026-11-10',
  },
  {
    id: 'demo-3',
    korisnickoIme: 'demo',
    biljkaId: 4,
    kolicina: 1,
    preuzimanje: 'dostava',
    napomena: '',
    status: 'otkazano',
    datum: '2026-11-15',
  },
]

/* REFLEKSIJA (autor, 50–100 reči): */
