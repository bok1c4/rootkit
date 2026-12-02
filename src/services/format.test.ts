/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 7: test za skrati. Zadatak 12: testovi prilagođeni ključevima grešaka i
 *     dopunjeni engleskim primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { formatCene, formatDatuma, skrati } from './format.ts'

test('formatCene: hiljade odvojene tačkom, uz RSD', () => {
  expect([0, 990, 1290, 12500, 1234567].map((c) => formatCene(c))).toEqual([
    '0 RSD',
    '990 RSD',
    '1.290 RSD',
    '12.500 RSD',
    '1.234.567 RSD',
  ])
})

test('formatDatuma: srpski zapis bez vodećih nula', () => {
  expect(formatDatuma('2026-09-12')).toBe('12. 9. 2026.')
  expect(formatDatuma('2025-11-08')).toBe('8. 11. 2025.')
})

test('formatDatuma: neispravan zapis se vraća nepromenjen', () => {
  expect(formatDatuma('jucer')).toBe('jucer')
})

test('formatCene i formatDatuma po jeziku: srpski ostaje podrazumevan, engleski ima zarez i mesec rečima', () => {
  expect(formatCene(1290, 'sr')).toBe('1.290 RSD')
  expect(formatCene(1290, 'en')).toBe('1,290 RSD')
  expect(formatCene(1234567, 'en')).toBe('1,234,567 RSD')
  expect(formatCene(990, 'en')).toBe('990 RSD')
  expect(formatDatuma('2026-09-12', 'sr')).toBe('12. 9. 2026.')
  expect(formatDatuma('2026-09-12', 'en')).toBe('12 Sep 2026')
  expect(formatDatuma('2025-11-08', 'en')).toBe('8 Nov 2025')
  expect(formatDatuma('jucer', 'en')).toBe('jucer')
})

test('skrati: kratak tekst ostaje, dugačak se seče na kraju reči i dobija tri tačke', () => {
  expect(skrati('kratak tekst', 20)).toBe('kratak tekst')
  expect(skrati('jedna dva tri četiri', 12)).toBe('jedna dva…')
  expect(skrati('jedna dva tri četiri', 8)).toBe('jedna…')
  expect(skrati('abcdefghijkl', 5)).toBe('abcde…') // nema razmaka: seče se tvrdo
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite funkcije za prikaz: formatCene, formatDatuma i skrati. AI ih je napisao u
 * Zadatku 5, u Zadatku 7 dodao skrati, a u Zadatku 12 englesku verziju. Vredi objasniti test da se
 * neispravan zapis datuma vraća nepromenjen, a ne baca grešku, i test da skrati seče na kraju reči
 * i dodaje tri tačke. Treba da razumem da srpski ima tačku za hiljade i mesec bez vodeće nule, a
 * engleski zarez i mesec rečima. Pre odbrane želim da proverim kako se ponaša cena sa tačno 1000
 * dinara.
 */
