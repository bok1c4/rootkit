/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI
 *     pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

export type Status = 'rezervisano' | 'pristiglo' | 'otkazano'
export type Preuzimanje = 'dostava' | 'licno'
export type Nivo = 1 | 2 | 3 | 4 | 5

export interface Recenzija {
  autor: string
  datum: string // "YYYY-MM-DD"
  ocena: number
  tekst: string
}

export interface Biljka {
  id: number
  sifra: string
  naziv: string
  opis: string
  sadnja: string
  nega: string[]
  tipovi: string[]
  ciljneGrupe: string[]
  datumProizvodnje: string // "YYYY-MM-DD"
  cena: number
  spec: { svetlo: Nivo; voda: Nivo; temperatura: string; visina: string }
  recenzije: Recenzija[]
}

export interface Filter {
  naziv?: string
  opis?: string
  tipovi?: string[]
  ciljnaGrupa?: string
  datumOd?: string
  datumDo?: string
  cenaOd?: number
  cenaDo?: number
  minOcena?: number
  tekstRecenzije?: string
}

export interface Korisnik {
  ime: string
  prezime: string
  email: string
  telefon: string
  adresa: string
  omiljeneVrste: string[]
  korisnickoIme: string
  lozinka: string
}

export interface Rezervacija {
  id: string
  korisnickoIme: string
  biljkaId: number
  kolicina: number
  preuzimanje: Preuzimanje
  napomena: string
  status: Status
  recenzija?: { ocena: number; tekst: string }
  datum: string
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su osnovni tipovi podataka: Biljka, Recenzija, Filter, Korisnik, Rezervacija i unije Status,
 * Preuzimanje i Nivo. AI ih je napisao u Zadatku 2 prema planu i pregledač nije imao primedbi.
 * Treba da razumem zašto su Status i Nivo unije literala: TypeScript tako odbija vrednost koja nije
 * dozvoljena. Filter ima sva polja opciona, pa prazan filter znači sve biljke. Pre odbrane treba da
 * znam kojim je poljima Rezervacija vezana za korisnika i biljku.
 */
