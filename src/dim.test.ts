/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/01-zadatak1-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 1 prema planu; pregleda ga AI
 *     pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 1: zamenski test koji plan traži; zadržan
 *     odlukom R14 dok ne stignu pravi testovi servisa.
 */

import { expect, test } from 'vitest'

test('osnovno računanje radi', () => {
  expect(1 + 1).toBe(2)
})
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je zamenski test koji je plan tražio u prvom zadatku, samo da Vitest ima nešto da pokrene dok
 * ne stignu pravi testovi. AI ga je napisao, a pregled je odlučio (R14) da ostane dok ne nastanu
 * testovi servisa. Jedino što vredi razumeti je oblik testa: test sa imenom, expect nad vrednošću i
 * toBe kao poređenje tačne vrednosti. Ovaj test ne štiti ništa u aplikaciji. Pre odbrane treba da
 * odlučim da li ga treba obrisati, jer pravi testovi sada postoje.
 */
