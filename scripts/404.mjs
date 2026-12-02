/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Skriptu je generisao AI izvršilac u ispravkama posle drugog završnog
 *     pregleda (Ruling R39); pregleda je AI pregledač. Posle `vite build` kopira dist/index.html u
 *     dist/404.html, da GitHub Pages za dubinske linkove (npr. /rootkit/biljka/3) isporuči
 *     aplikaciju umesto prazne greške 404.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'))
console.log('dist/404.html napravljen (GitHub Pages SPA rezerva)')
/* REFLEKSIJA (autor, 50–100 reči):
 * Ova skripta posle gradnje kopira dist/index.html u dist/404.html. Tako GitHub Pages, za dubinski
 * link poput /rootkit/biljka/3, isporuči aplikaciju umesto prazne greške 404, a React Router onda
 * sam prikaže stranicu. AI ju je napisao u ispravkama posle drugog završnog pregleda (R39). Treba
 * da razumem zašto je to potrebno: aplikacija ima samo jednu pravu HTML stranicu, a rute postoje
 * samo u pregledaču. Pre odbrane želim da proverim kako je skripta vezana za npm run build i da li
 * radi pod pravom adresom.
 */
