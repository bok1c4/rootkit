/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/13-zadatak5-izvrsilac.md,
 *     ai-log/31-zadatak9-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač.  Dodat test za mnozinaBiljaka u Zadatku 5. Zadatak 9: test za akuzativ
 *     (mnozinaBiljakaAkuzativ). Zadatak 13, sitne ispravke Zadatka 12: mnozina.ts premešten u
 *     src/services; jezik dokumenta je sr-Latn; temperatura i visina tri biljke su neutralne za
 *     jezik; TEKST_SVETLA/TEKST_VODE uklonjeni iz PlantService.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { mnozinaBiljaka, mnozinaBiljakaAkuzativ, mnozinaOcena, mnozinaStavki } from './mnozina.ts'

test('mnozinaOcena: srpska množina reči „ocena”', () => {
  expect([1, 2, 4, 5, 11, 21, 22, 25].map(mnozinaOcena)).toEqual([
    'ocena',
    'ocene',
    'ocene',
    'ocena',
    'ocena',
    'ocena',
    'ocene',
    'ocena',
  ])
})

test('mnozinaOcena: 12–14 i 0 su „ocena”', () => {
  expect([0, 12, 13, 14, 111, 112, 102].map(mnozinaOcena)).toEqual([
    'ocena',
    'ocena',
    'ocena',
    'ocena',
    'ocena',
    'ocena',
    'ocene',
  ])
})

test('mnozinaStavki: fraza za značku uz Korpu', () => {
  expect([0, 1, 2, 3, 5, 11, 21].map(mnozinaStavki)).toEqual([
    '0 rezervisanih stavki',
    '1 rezervisana stavka',
    '2 rezervisane stavke',
    '3 rezervisane stavke',
    '5 rezervisanih stavki',
    '11 rezervisanih stavki',
    '21 rezervisana stavka',
  ])
})
test('mnozinaBiljaka: fraza za broj rezultata', () => {
  expect([0, 1, 2, 4, 5, 11, 12, 21, 22].map(mnozinaBiljaka)).toEqual([
    '0 biljaka',
    '1 biljka',
    '2 biljke',
    '4 biljke',
    '5 biljaka',
    '11 biljaka',
    '12 biljaka',
    '21 biljka',
    '22 biljke',
  ])
})

test('mnozinaBiljakaAkuzativ: „Našao sam …” traži akuzativ', () => {
  expect([1, 2, 5, 21].map(mnozinaBiljakaAkuzativ)).toEqual(['1 biljku', '2 biljke', '5 biljaka', '21 biljku'])
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite srpske množinske oblike: ocena, stavki i biljaka, uključujući akuzativ za
 * „Našao sam …”. AI ih je napisao u Zadatku 4, a kasnije dodao biljke i akuzativ, pa je fajl
 * premešten u src/services. Vredi objasniti pravilo da 12–14 i 0 idu u oblik „ocena”, a 21 u
 * „biljka”, jer ono što važi za 2–4 ne važi za 12–14. Treba da razumem toBe sa tačnim tekstom. Pre
 * odbrane želim da proverim da li pravilo radi i za brojeve veće od sto.
 */
