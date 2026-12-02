/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/40-zavrsni-ispravke.md,
 *     ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: proverava se i oblik elemenata, a aktivni korisnik
 *     mora postojati. Zadatak 9: podešavanja Ollame (rootkit_ollama). Završne ispravke: sačuvana
 *     prazna lista korisnika vraća demo korisnika. Zadatak 11: ucitaj vraća sva četiri demo
 *     korisnika; sessionStorage ključ za zatvoren panel sudo. Ispravka 1: stari sačuvani podaci se
 *     dopunjuju demo nalozima koji nedostaju. Zadatak 12: ucitajJezik i sacuvajJezik (ključ
 *     rootkit_jezik, van KLJUCEVI).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled je našao da su se elementi nizova (npr. "[null]")
 *     propuštali i kasnije rušili aplikaciju; ispravljeno; sitno, nije ispravljeno: sacuvaj piše
 *     četiri ključa jedan po jedan (nije atomski), a jeSkupRecenzija ne proverava ključeve; Zadatak
 *     11 (pregled): stariji sačuvani podaci nisu imali nove demo naloge; ispravljeno dopunom u
 *     ucitaj() (R36).
 */

import { DEMO_KORISNICI, DEMO_REZERVACIJE } from '../data/demo.ts'
import { jeJezik, type Jezik } from '../i18n/index.ts'
import { dopuniDemoNalozima } from './demoNalozi.ts'
import type { Korisnik, Recenzija, Rezervacija } from '../models/modeli.ts'

export const KLJUCEVI = {
  korisnici: 'rootkit_korisnici',
  aktivni: 'rootkit_aktivni',
  rezervacije: 'rootkit_rezervacije',
  recenzije: 'rootkit_recenzije',
}

export interface Stanje {
  korisnici: Korisnik[]
  aktivni: string | null
  rezervacije: Rezervacija[]
  recenzije: Record<number, Recenzija[]> // nove recenzije korisnika, po id-u biljke
}

const jeTekst = (x: unknown): x is string => typeof x === 'string'
const jeBroj = (x: unknown): x is number => typeof x === 'number'

function jeObjekat(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x)
}

function jeKorisnik(x: unknown): boolean {
  return (
    jeObjekat(x) &&
    [x.ime, x.prezime, x.email, x.telefon, x.adresa, x.korisnickoIme, x.lozinka].every(jeTekst) &&
    Array.isArray(x.omiljeneVrste) &&
    x.omiljeneVrste.every(jeTekst)
  )
}

function jeRecenzija(x: unknown): boolean {
  return jeObjekat(x) && jeTekst(x.autor) && jeTekst(x.datum) && jeBroj(x.ocena) && jeTekst(x.tekst)
}

function jeRezervacija(x: unknown): boolean {
  return (
    jeObjekat(x) &&
    [x.id, x.korisnickoIme, x.napomena, x.datum].every(jeTekst) &&
    jeBroj(x.biljkaId) &&
    jeBroj(x.kolicina) &&
    (x.preuzimanje === 'dostava' || x.preuzimanje === 'licno') &&
    (x.status === 'rezervisano' || x.status === 'pristiglo' || x.status === 'otkazano') &&
    (x.recenzija === undefined || (jeObjekat(x.recenzija) && jeBroj(x.recenzija.ocena) && jeTekst(x.recenzija.tekst)))
  )
}

// Recenzije: objekat čiji su svi članovi nizovi ispravnih recenzija.
function jeSkupRecenzija(x: unknown): boolean {
  return jeObjekat(x) && Object.values(x).every((niz) => Array.isArray(niz) && niz.every(jeRecenzija))
}

// Čita jedan ključ; vraća undefined ako ga nema, ne može da se parsira ili localStorage nije dostupan.
function procitaj(kljuc: string): unknown {
  try {
    const tekst = localStorage.getItem(kljuc)
    return tekst === null ? undefined : JSON.parse(tekst)
  } catch {
    return undefined
  }
}

// Svaki ključ se proverava zasebno: pokvaren ključ se zamenjuje demo podacima, ostali ostaju.
export function ucitaj(): Stanje {
  const sirovi = procitaj(KLJUCEVI.korisnici)
  const aktivni = procitaj(KLJUCEVI.aktivni)
  const rezervacije = procitaj(KLJUCEVI.rezervacije)
  const recenzije = procitaj(KLJUCEVI.recenzije)

  const korisnici = Array.isArray(sirovi) && sirovi.length > 0 && sirovi.every(jeKorisnik) ? (sirovi as Korisnik[]) : DEMO_KORISNICI
  const sveRezervacije =
    Array.isArray(rezervacije) && rezervacije.every(jeRezervacija) ? (rezervacije as Rezervacija[]) : DEMO_REZERVACIJE
  // Stariji sačuvani podaci (npr. samo „demo”) dobijaju demo naloge koji nedostaju, sa njihovim rezervacijama.
  const dopunjeno = dopuniDemoNalozima(korisnici, sveRezervacije)
  return {
    korisnici: dopunjeno.korisnici,
    // aktivni mora biti postojeći korisnik, inače niko nije prijavljen
    aktivni: jeTekst(aktivni) && korisnici.some((k) => k.korisnickoIme === aktivni) ? aktivni : null,
    rezervacije: dopunjeno.rezervacije,
    recenzije: jeSkupRecenzija(recenzije) ? (recenzije as Record<number, Recenzija[]>) : {},
  }
}

export function sacuvaj(stanje: Stanje): void {
  try {
    localStorage.setItem(KLJUCEVI.korisnici, JSON.stringify(stanje.korisnici))
    if (stanje.aktivni === null) localStorage.removeItem(KLJUCEVI.aktivni)
    else localStorage.setItem(KLJUCEVI.aktivni, JSON.stringify(stanje.aktivni))
    localStorage.setItem(KLJUCEVI.rezervacije, JSON.stringify(stanje.rezervacije))
    localStorage.setItem(KLJUCEVI.recenzije, JSON.stringify(stanje.recenzije))
  } catch {
    // localStorage nije dostupan (privatni režim, pun prostor): aplikacija radi dalje bez trajnog čuvanja.
  }
}

// Briše sva četiri ključa, pa sledeći ucitaj() vraća demo podatke.
export function vratiDemoPodatke(): void {
  try {
    Object.values(KLJUCEVI).forEach((kljuc) => localStorage.removeItem(kljuc))
  } catch {
    // nema šta da se briše
  }
}

// ---------- podešavanja Ollame (panel agenta) ----------
// Zaseban ključ, van KLJUCEVI: „Vrati demo podatke” ne briše podešavanja agenta.
export const KLJUC_OLLAMA = 'rootkit_ollama'

export interface OllamaPodesavanja {
  ukljuceno: boolean
  adresa: string
  model: string
}

// Isključena, adresa lokalnog servera, model prazan (bez podrazumevane vrednosti).
export const OLLAMA_PODRAZUMEVANO: OllamaPodesavanja = { ukljuceno: false, adresa: 'http://localhost:11434', model: '' }

export function ucitajOllamu(): OllamaPodesavanja {
  const x = procitaj(KLJUC_OLLAMA)
  if (!jeObjekat(x) || typeof x.ukljuceno !== 'boolean' || !jeTekst(x.adresa) || !jeTekst(x.model)) return OLLAMA_PODRAZUMEVANO
  // Ne može biti uključena bez modela, ni ako je zapis ručno izmenjen.
  return { ukljuceno: x.ukljuceno && x.model.trim() !== '', adresa: x.adresa, model: x.model }
}

export function sacuvajOllamu(p: OllamaPodesavanja): void {
  try {
    localStorage.setItem(KLJUC_OLLAMA, JSON.stringify(p))
  } catch {
    // localStorage nije dostupan: podešavanja važe do osvežavanja stranice.
  }
}

// ---------- jezik interfejsa ----------
// Zaseban ključ, van KLJUCEVI: „Vrati demo podatke” ne menja izbor jezika.
export const KLJUC_JEZIK = 'rootkit_jezik'

// Sačuvan izbor ili „sr”; pokvaren ili nepoznat zapis se ignoriše. Zapis je običan tekst („sr” ili „en”).
export function ucitajJezik(): Jezik {
  try {
    const tekst = localStorage.getItem(KLJUC_JEZIK)
    return jeJezik(tekst) ? tekst : 'sr'
  } catch {
    return 'sr'
  }
}

export function sacuvajJezik(jezik: Jezik): void {
  try {
    localStorage.setItem(KLJUC_JEZIK, jezik)
  } catch {
    // localStorage nije dostupan: izbor važi do osvežavanja stranice.
  }
}

// ---------- panel sudo: zatvoren u ovoj kartici ----------
// sessionStorage: važi dok traje kartica. Bez ključa je panel otvoren (podrazumevano).
export const KLJUC_SUDO_ZATVOREN = 'rootkit_sudo_zatvoren'

export function sudoZatvoren(): boolean {
  try {
    return sessionStorage.getItem(KLJUC_SUDO_ZATVOREN) === '1'
  } catch {
    return false // sessionStorage nije dostupan: panel je otvoren
  }
}

export function postaviSudoZatvoren(zatvoren: boolean): void {
  try {
    if (zatvoren) sessionStorage.setItem(KLJUC_SUDO_ZATVOREN, '1')
    else sessionStorage.removeItem(KLJUC_SUDO_ZATVOREN)
  } catch {
    // sessionStorage nije dostupan: izbor važi samo do osvežavanja stranice.
  }
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je jedino mesto koje piše i čita localStorage i proverava oblik sačuvanih podataka. Pregled
 * je našao da su se elementi poput „[null]” propuštali i kasnije rušili aplikaciju, pa se sada
 * proverava oblik svakog elementa. Treba da razumem ucitaj(): pokvaren ili nepostojeći zapis vraća
 * demo podatke, a stariji zapisi se dopunjuju demo nalozima. Sacuvaj piše četiri ključa jedan po
 * jedan, nije atomski, i jeSkupRecenzija ne proverava ključeve. To treba da priznam na odbrani.
 */
