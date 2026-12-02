/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 7: dodato skrati. Zadatak 12: formatCene i formatDatuma primaju opcioni
 *     jezik.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Jezik } from '../i18n/index.ts'

const MESECI_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// „1290” → „1.290 RSD” (srpski) ili „1,290 RSD” (engleski). Ručno, da ne zavisi od jezičkih podataka pregledača.
export function formatCene(cena: number, jezik: Jezik = 'sr'): string {
  const razdvajac = jezik === 'en' ? ',' : '.'
  return `${String(cena).replace(/\B(?=(\d{3})+(?!\d))/g, razdvajac)} RSD`
}

// „2026-09-12” → „12. 9. 2026.” (srpski) ili „12 Sep 2026” (engleski). Ono što nije u obliku YYYY-MM-DD vraća se nepromenjeno.
export function formatDatuma(datum: string, jezik: Jezik = 'sr'): string {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum)
  if (!d) return datum
  if (jezik === 'en') return `${Number(d[3])} ${MESECI_EN[Number(d[2]) - 1] ?? d[2]} ${d[1]}`
  return `${Number(d[3])}. ${Number(d[2])}. ${d[1]}.`
}

// Tekst duži od `najvise` znakova seče se na kraju poslednje cele reči i dobija „…”.
export function skrati(tekst: string, najvise: number): string {
  if (tekst.length <= najvise) return tekst
  const komad = tekst.slice(0, najvise)
  const razmak = komad.lastIndexOf(' ')
  return `${(razmak > 0 ? komad.slice(0, razmak) : komad).trimEnd()}…`
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovde su tri male čiste funkcije za prikaz: formatCene, formatDatuma i skrati. AI ih je napisao u
 * Zadatku 5, a skrati je dodato u Zadatku 7, dok u Zadatku 12 prvi par prima jezik. Treba da
 * razumem regularni izraz u formatCene, koji ubacuje razdvajač hiljada ručno, da ne zavisi od
 * jezičkih podataka pregledača. formatDatuma vraća ulaz nepromenjen ako nije oblika YYYY-MM-DD. Pre
 * odbrane treba da proverim kako skrati radi kad nema nijednog razmaka.
 */
