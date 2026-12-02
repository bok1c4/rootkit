/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md,
 *     ai-log/21-zadatak7-izvrsilac.md, ai-log/31-zadatak9-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. Dodato u Zadatku 5: mnozinaBiljaka. Zadatak 7: krajevi redova vraćeni na LF.
 *     Zadatak 9: dodat akuzativ (mnozinaBiljakaAkuzativ). Zadatak 12: izvezena funkcija oblik
 *     (koristi je rečnik). Zadatak 13, sitne ispravke Zadatka 12: mnozina.ts premešten u
 *     src/services; jezik dokumenta je sr-Latn; temperatura i visina tri biljke su neutralne za
 *     jezik; TEKST_SVETLA/TEKST_VODE uklonjeni iz PlantService.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

// Srpska množina: 1, 21, 31… (ali ne 11) → prvi oblik; 2–4, 22–24… (ali ne 12–14) → drugi; ostalo → treći.
export function oblik(n: number, jedan: string, malo: string, mnogo: string): string {
  const poslednja = n % 10
  const poslednjeDve = n % 100
  if (poslednja === 1 && poslednjeDve !== 11) return jedan
  if (poslednja >= 2 && poslednja <= 4 && !(poslednjeDve >= 12 && poslednjeDve <= 14)) return malo
  return mnogo
}

// „ocena” uz broj: 1 ocena, 2 ocene, 5 ocena. Za 1, 21… se kaže „ocena” (kao i za 5), pa su oblici jedan = mnogo.
export function mnozinaOcena(n: number): string {
  return oblik(n, 'ocena', 'ocene', 'ocena')
}

// Cela fraza za zaglavlje: „1 rezervisana stavka”, „3 rezervisane stavke”, „5 rezervisanih stavki”.
export function mnozinaStavki(n: number): string {
  return `${n} ${oblik(n, 'rezervisana stavka', 'rezervisane stavke', 'rezervisanih stavki')}`
}
// „1 biljka”, „2 biljke”, „5 biljaka”, „11 biljaka”, „21 biljka”.
export function mnozinaBiljaka(n: number): string {
  return `${n} ${oblik(n, 'biljka', 'biljke', 'biljaka')}`
}
// Isto, ali u akuzativu, za rečenice tipa „Našao sam 1 biljku”: 1, 21… → „biljku”.
export function mnozinaBiljakaAkuzativ(n: number): string {
  return `${n} ${oblik(n, 'biljku', 'biljke', 'biljaka')}`
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde je srpska množina: oblik(n, jedan, malo, mnogo) bira oblik reči uz broj. AI ga je napisao u
 * Zadatku 4, a kasnije dodao mnozinaBiljaka i akuzativ; nije bilo grešaka u pregledu. Treba da
 * razumem pravilo: 1, 21, 31 (ali ne 11) daju prvi oblik, 2 do 4 (ali ne 12 do 14) drugi, a ostalo
 * treći. Za reč „ocena” prvi i treći oblik su isti. Pre odbrane treba da navedem tri broja, na
 * primer 11, 22 i 25, i oblike za njih.
 */
