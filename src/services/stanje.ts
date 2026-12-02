/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/11-zadatak4-ispravka1.md,
 *     ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 (reducer je izdvojen iz
 *     Stanje.tsx posle pregleda, da bi mogao da se testira); pregleda ga AI pregledač. Završne
 *     ispravke: „Poništi” vraća baš svoju obrisanu stavku (događaj nosi rezervaciju i mesto), polje
 *     obrisano je uklonjeno iz stanja.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da reducer nije testiran i da je van
 *     services; ispravljeno.
 */

import type { Korisnik, Preuzimanje, Recenzija, Rezervacija } from '../models/modeli.ts'
import * as rez from './rezervacije.ts'
import { izmeniProfil, prijavi, registruj } from './UserService.ts'

export type Izmene = { kolicina: number; preuzimanje: Preuzimanje; napomena: string }
export type Ulaz = { biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string }

// Sve što se čuva u skladištu, plus brojač vraćanja demo podataka.
export interface Podaci {
  korisnici: Korisnik[]
  aktivni: string | null // korisničko ime prijavljenog korisnika
  rezervacije: Rezervacija[]
  recenzije: Record<number, Recenzija[]>
  demoEpoha: number
}

// Id, datum i autor recenzije stižu u događaju: reducer je čist.
export type Dogadjaj =
  | { tip: 'prijava'; korisnickoIme: string; lozinka: string }
  | { tip: 'odjava' }
  | { tip: 'registracija'; korisnik: Korisnik }
  | { tip: 'izmenaProfila'; korisnik: Korisnik }
  | { tip: 'rezervisi'; ulaz: Ulaz; id: string; datum: string }
  | { tip: 'izmeni'; id: string; izmene: Izmene }
  | { tip: 'otkazi'; id: string }
  | { tip: 'oznaciPristiglo'; id: string }
  | { tip: 'obrisi'; id: string }
  | { tip: 'vratiObrisano'; rezervacija: Rezervacija; indeks: number } // svako „Poništi” nosi svoju obrisanu stavku
  | { tip: 'oceni'; id: string; ocena: number; tekst: string; autor: string; datum: string }
  | { tip: 'ponovo'; ucitano: Pick<Podaci, 'korisnici' | 'aktivni' | 'rezervacije' | 'recenzije'> }

// Korisnik sme da menja samo svoje rezervacije.
function jeMoja(s: Podaci, id: string): boolean {
  return s.aktivni !== null && s.rezervacije.some((r) => r.id === id && r.korisnickoIme === s.aktivni)
}

export function reducer(s: Podaci, d: Dogadjaj): Podaci {
  switch (d.tip) {
    case 'prijava': {
      const k = prijavi(s.korisnici, d.korisnickoIme, d.lozinka)
      return k ? { ...s, aktivni: k.korisnickoIme } : s
    }
    case 'odjava':
      return { ...s, aktivni: null }
    case 'registracija': {
      const r = registruj(s.korisnici, d.korisnik)
      if (!r.ok) return s
      // prijavljuje se korisnik onakav kakav je zaista sačuvan (registruj briše razmake)
      const upisan = r.korisnici[r.korisnici.length - 1]
      return { ...s, korisnici: r.korisnici, aktivni: upisan.korisnickoIme }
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
      return { ...s, rezervacije: nove }
    }
    case 'vratiObrisano': {
      const { rezervacija, indeks } = d
      // Samo svoja stavka, i samo ako je zaista obrisana (da dupli „Poništi” ne napravi duplikat).
      if (s.aktivni !== rezervacija.korisnickoIme || s.rezervacije.some((r) => r.id === rezervacija.id)) return s
      const vracene = [...s.rezervacije.slice(0, indeks), rezervacija, ...s.rezervacije.slice(indeks)]
      return { ...s, rezervacije: vracene }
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
      return { ...d.ucitano, demoEpoha: s.demoEpoha + 1 }
  }
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde je reducer aplikacije: čista funkcija koja prima stanje i događaj i vraća novo stanje. AI ga
 * je izdvojio iz Stanje.tsx posle pregleda, da bi mogao da se testira, a „Poništi” vraća baš svoju
 * obrisanu stavku jer događaj nosi rezervaciju i mesto. Treba da razumem switch po tip i jeMoja:
 * korisnik menja samo svoje rezervacije, a nevažeći događaj vraća isto stanje s. Id i datum stižu u
 * događaju da reducer ostane čist.
 */
