/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md, ai-log/09-zadatak4-izvrsilac.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač. Izmenjeno u Zadatku 4 (AI izvršilac). Drugi završni pregled (R39): base je
 *     /rootkit/ samo za build, dev ostaje na /.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Build i vite preview je za GitHub Pages projektnu stranicu pod /rootkit/; razvojni server ostaje na /.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/rootkit/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
}))
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je podešavanje Vite-a: uključuje React dodatak, port 5173 sa strictPort i osnovnu putanju. AI
 * ga je napisao u prvom zadatku, a posle drugog završnog pregleda (R39) base je /rootkit/ samo za
 * build i preview, dok razvoj ostaje na /. Treba da razumem zašto je defineConfig funkcija koja
 * prima command: ista aplikacija dobija različitu osnovu na GitHub Pages i lokalno. Pre odbrane
 * želim da proverim da basename u main.tsx i base ovde ostanu usklađeni, jer inače rute i slike ne
 * rade.
 */
