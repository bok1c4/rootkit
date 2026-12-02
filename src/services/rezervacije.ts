/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/17-zadatak6-ispravka1.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: izmeni kopira samo tri dozvoljena polja. Zadatak 6:
 *     dodato proveriDodavanje i tekstDodavanja (ispravljeno posle pregleda). Zadatak 7:
 *     proveriKolicinu izdvojen iz DijalogRezervacije. Zadatak 12: proveriKolicinu vraća ključ
 *     greške, tekstDodavanja prima jezik.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 6 je našao duplirano pravilo „99 po stavci” u
 *     dijalogu i u povratku posle prijave; izdvojeno i testirano.
 */

import { recnici, type Jezik } from '../i18n/index.ts'
import type { Biljka, Preuzimanje, Rezervacija } from '../models/modeli.ts'

// Količina mora biti ceo broj od 1 do 99.
function ispravnaKolicina(n: number): boolean {
  return Number.isInteger(n) && n >= 1 && n <= 99
}

// Količina iz polja za unos: ključ greške („kolicinaOpseg”, tekst je u rečniku) ili null. Koriste je oba dijaloga (rezervacija i izmena).
export function proveriKolicinu(tekst: string): string | null {
  const n = Number(tekst)
  if (tekst.trim() === '' || !ispravnaKolicina(n)) return 'kolicinaOpseg'
  return null
}

// Menja jednu rezervaciju (po id-u) samo ako zadovoljava uslov; inače vraća ISTI niz.
function promeni(
  sve: Rezervacija[],
  id: string,
  uslov: (r: Rezervacija) => boolean,
  nova: (r: Rezervacija) => Rezervacija,
): Rezervacija[] {
  const nadjena = sve.find((r) => r.id === id)
  if (!nadjena || !uslov(nadjena)) return sve
  return sve.map((r) => (r.id === id ? nova(r) : r))
}

// Nova rezervacija; ako korisnik već ima tu biljku u statusu „rezervisano”, povećava se količina.
export function rezervisi(
  sve: Rezervacija[],
  ulaz: { korisnickoIme: string; biljkaId: number; kolicina: number; preuzimanje: Preuzimanje; napomena: string },
  id: string,
  datum: string,
): Rezervacija[] {
  if (!ispravnaKolicina(ulaz.kolicina)) return sve
  const ista = sve.find(
    (r) => r.korisnickoIme === ulaz.korisnickoIme && r.biljkaId === ulaz.biljkaId && r.status === 'rezervisano',
  )
  if (ista) {
    if (!ispravnaKolicina(ista.kolicina + ulaz.kolicina)) return sve
    return sve.map((r) => (r === ista ? { ...r, kolicina: r.kolicina + ulaz.kolicina } : r))
  }
  return [...sve, { id, ...ulaz, status: 'rezervisano', datum }]
}

// Šta bi se desilo kad korisnik doda `kolicina` komada biljke: sme li (zbir najviše 99) i povećava li postojeću stavku.
// Koriste je dijalog rezervacije i nastavak posle prijave, da pravilo bude na jednom mestu.
export function proveriDodavanje(
  sve: Rezervacija[],
  korisnickoIme: string,
  biljkaId: number,
  kolicina: number,
): { moze: boolean; povecava: boolean; postojeca: number; ukupno: number } {
  const ista = sve.find((r) => r.korisnickoIme === korisnickoIme && r.biljkaId === biljkaId && r.status === 'rezervisano')
  const postojeca = ista ? ista.kolicina : 0
  const ukupno = postojeca + kolicina
  return { moze: ispravnaKolicina(kolicina) && ispravnaKolicina(ukupno), povecava: ista !== undefined, postojeca, ukupno }
}

// Tekst obaveštenja posle uspešne rezervacije (rečenicu pravi rečnik izabranog jezika).
export function tekstDodavanja(naziv: string, d: { povecava: boolean; ukupno: number }, jezik: Jezik = 'sr'): string {
  return recnici[jezik].obavestenja.dodato(naziv, d)
}

// Izmena samo za „rezervisano”.
export function izmeni(
  sve: Rezervacija[],
  id: string,
  izmene: { kolicina: number; preuzimanje: Preuzimanje; napomena: string },
): Rezervacija[] {
  if (!ispravnaKolicina(izmene.kolicina)) return sve
  return promeni(
    sve,
    id,
    (r) => r.status === 'rezervisano',
    (r) => ({ ...r, kolicina: izmene.kolicina, preuzimanje: izmene.preuzimanje, napomena: izmene.napomena }),
  )
}

export function otkazi(sve: Rezervacija[], id: string): Rezervacija[] {
  return promeni(sve, id, (r) => r.status === 'rezervisano', (r) => ({ ...r, status: 'otkazano' }))
}

export function oznaciPristiglo(sve: Rezervacija[], id: string): Rezervacija[] {
  return promeni(sve, id, (r) => r.status === 'rezervisano', (r) => ({ ...r, status: 'pristiglo' }))
}

// Brisanje samo za „pristiglo”.
export function obrisi(sve: Rezervacija[], id: string): Rezervacija[] {
  const nadjena = sve.find((r) => r.id === id)
  if (!nadjena || nadjena.status !== 'pristiglo') return sve
  return sve.filter((r) => r.id !== id)
}

// Ocena samo za „pristiglo”, samo jednom, ocena 1–5.
export function oceni(sve: Rezervacija[], id: string, ocena: number, tekst: string): Rezervacija[] {
  if (!Number.isInteger(ocena) || ocena < 1 || ocena > 5) return sve
  return promeni(sve, id, (r) => r.status === 'pristiglo' && !r.recenzija, (r) => ({ ...r, recenzija: { ocena, tekst } }))
}

// Zbir cena × količina za „rezervisano” stavke tog korisnika.
export function ukupno(sve: Rezervacija[], korisnickoIme: string, biljke: Biljka[]): number {
  return sve
    .filter((r) => r.korisnickoIme === korisnickoIme && r.status === 'rezervisano')
    .reduce((suma, r) => {
      const biljka = biljke.find((b) => b.id === r.biljkaId)
      return suma + (biljka ? biljka.cena * r.kolicina : 0)
    }, 0)
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su čiste funkcije za rezervacije: rezervisi, izmeni, otkazi, oceni i ukupno. Pregled Zadatka
 * 6 je našao duplirano pravilo „99 po stavci” u dijalogu i povratku posle prijave, pa je izdvojeno
 * u proveriDodavanje i testirano. Treba da razumem pomoćnu funkciju promeni: ako uslov nije
 * ispunjen, vraća isti niz, pa pozivalac poredi referencu da vidi da li se nešto desilo. Ista
 * biljka u statusu „rezervisano” samo povećava količinu. Pre odbrane treba da znam koji status
 * dozvoljava koju radnju.
 */
