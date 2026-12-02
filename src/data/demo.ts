/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/42-zadatak11-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Zadatak 11: još tri demo korisnika (marko, jelena, stefan) i njihove rezervacije.
 *     Drugi završni pregled: rezervaciji marko-2 uklonjena je recenzija (nije bila i u recenzijama
 *     biljke 5), pa je ona pristigla i neocenjena i može se oceniti u demonstraciji.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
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

// Još tri demo naloga, svaki sa drugim omiljenim vrstama i adresom. Lozinka je ime + "123".
const MARKO: Korisnik = {
  ime: 'Marko',
  prezime: 'Jovanović',
  email: 'marko@rootkit.rs',
  telefon: '063 222 3344',
  adresa: 'Zmaj Jovina 5, Novi Sad',
  omiljeneVrste: ['tropsko', 'sobna'],
  korisnickoIme: 'marko',
  lozinka: 'marko123',
}

const JELENA: Korisnik = {
  ime: 'Jelena',
  prezime: 'Petrović',
  email: 'jelena@rootkit.rs',
  telefon: '065 555 7788',
  adresa: 'Knez Mihailova 22, Beograd',
  omiljeneVrste: ['suv vazduh', 'retko zalivanje'],
  korisnickoIme: 'jelena',
  lozinka: 'jelena123',
}

const STEFAN: Korisnik = {
  ime: 'Stefan',
  prezime: 'Nikolić',
  email: 'stefan@rootkit.rs',
  telefon: '060 111 2233',
  adresa: 'Cara Dušana 8, Niš',
  omiljeneVrste: ['baštenska', 'sezonska'],
  korisnickoIme: 'stefan',
  lozinka: 'stefan123',
}

// Svi demo nalozi, demo prvi. Stefan nema nijednu rezervaciju (prazna korpa).
export const DEMO_KORISNICI: Korisnik[] = [DEMO_KORISNIK, MARKO, JELENA, STEFAN]

// Rezervacije svih demo naloga (fiksni id-jevi i datumi). demo ima po jednu u svakom statusu.
// Ocena „pristiglo” rezervacije živi samo u rezervaciji; recenzije biljaka iz kataloga se ne menjaju.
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
  {
    id: 'marko-1',
    korisnickoIme: 'marko',
    biljkaId: 7,
    kolicina: 1,
    preuzimanje: 'licno',
    napomena: '',
    status: 'rezervisano',
    datum: '2026-11-30',
  },
  {
    id: 'marko-2',
    korisnickoIme: 'marko',
    biljkaId: 5,
    kolicina: 2,
    preuzimanje: 'dostava',
    napomena: 'Zvoniti na interfon.',
    status: 'pristiglo',
    datum: '2026-11-05',
  },
  {
    id: 'jelena-1',
    korisnickoIme: 'jelena',
    biljkaId: 2,
    kolicina: 3,
    preuzimanje: 'dostava',
    napomena: '',
    status: 'rezervisano',
    datum: '2026-11-29',
  },
  {
    id: 'jelena-2',
    korisnickoIme: 'jelena',
    biljkaId: 9,
    kolicina: 1,
    preuzimanje: 'licno',
    napomena: '',
    status: 'otkazano',
    datum: '2026-11-12',
  },
]

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl sadrži demo korisnike i njihove rezervacije, među kojima je i nalog demo / demo123. AI
 * ga je napisao u Zadatku 3, u Zadatku 11 dodao tri korisnika, a u drugom završnom pregledu
 * rezervaciji marko-2 je uklonjena recenzija da bi se mogla oceniti na odbrani. Treba da razumem
 * koji status rezervacije dozvoljava koju radnju (izmena, brisanje, ocenjivanje). Pre odbrane treba
 * da prođem svaki demo nalog i proverim da prikazi korpe odgovaraju ovim podacima.
 */
