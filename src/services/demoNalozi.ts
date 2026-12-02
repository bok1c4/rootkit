/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 (ispravka 1) iz zahteva
 *     kontrolora; pregleda ga AI pregledač. Zadatak 12: opisKorpe prima jezik, a gramatiku (npr. „2
 *     pristigle”) rešava rečnik.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { DEMO_KORISNICI, DEMO_REZERVACIJE } from '../data/demo.ts'
import { recnici, type Jezik } from '../i18n/index.ts'
import type { Korisnik, Rezervacija } from '../models/modeli.ts'

// Starije sačuvane podatke (npr. samo „demo”) dopunjuje demo nalozima koji nedostaju.
// Za dodat nalog dolaze i njegove demo rezervacije; za naloge koji već postoje ništa se ne vraća
// (korisnik je rezervaciju možda namerno obrisao).
export function dopuniDemoNalozima(
  korisnici: Korisnik[],
  rezervacije: Rezervacija[],
): { korisnici: Korisnik[]; rezervacije: Rezervacija[] } {
  const nedostaju = DEMO_KORISNICI.filter((d) => !korisnici.some((k) => k.korisnickoIme === d.korisnickoIme))
  const imena = nedostaju.map((k) => k.korisnickoIme)
  const nove = DEMO_REZERVACIJE.filter(
    (r) => imena.includes(r.korisnickoIme) && !rezervacije.some((x) => x.id === r.id),
  )
  return { korisnici: [...korisnici, ...nedostaju], rezervacije: [...rezervacije, ...nove] }
}

// Opis korpe naloga iz stvarnih podataka: „1 rezervisana, 2 pristigle” ili „prazna korpa”.
// Gramatiku (padeži i množina) rešava rečnik izabranog jezika.
export function opisKorpe(rezervacije: Rezervacija[], korisnickoIme: string, jezik: Jezik = 'sr'): string {
  const t = recnici[jezik]
  const njene = rezervacije.filter((r) => r.korisnickoIme === korisnickoIme)
  const delovi = (['rezervisano', 'pristiglo', 'otkazano'] as const)
    .map((status) => ({ status, n: njene.filter((r) => r.status === status).length }))
    .filter((d) => d.n > 0)
    .map((d) => t.statusBroj(d.status, d.n))
  return delovi.length === 0 ? t.praznaKorpaOpis : delovi.join(', ')
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su funkcije koje dopunjuju stare sačuvane podatke demo nalozima koji nedostaju i prave opis
 * korpe naloga. AI ga je napisao u Zadatku 11 iz zahteva kontrolora, a u Zadatku 12 opisKorpe prima
 * jezik, dok padeže i množinu rešava rečnik. Treba da razumem dopuniDemoNalozima: dodaju se samo
 * nalozi koji ne postoje, da se namerno obrisana rezervacija ne vrati. Obe funkcije su čiste i
 * vraćaju nove nizove. Pre odbrane treba da znam gde se zove iz skladiste.ts.
 */
