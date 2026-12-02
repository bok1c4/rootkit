/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI pregledač. Zadatak 7: dodato skrati.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

// „1290” → „1.290 RSD”. Ručno, da ne zavisi od jezičkih podataka pregledača.
export function formatCene(cena: number): string {
  return `${String(cena).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} RSD`
}

// „2026-09-12” → „12. 9. 2026.”. Ono što nije u obliku YYYY-MM-DD vraća se nepromenjeno.
export function formatDatuma(datum: string): string {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum)
  if (!d) return datum
  return `${Number(d[3])}. ${Number(d[2])}. ${d[1]}.`
}

// Tekst duži od `najvise` znakova seče se na kraju poslednje cele reči i dobija „…”.
export function skrati(tekst: string, najvise: number): string {
  if (tekst.length <= najvise) return tekst
  const komad = tekst.slice(0, najvise)
  const razmak = komad.lastIndexOf(' ')
  return `${(razmak > 0 ? komad.slice(0, razmak) : komad).trimEnd()}…`
}

/* REFLEKSIJA (autor, 50–100 reči): */
