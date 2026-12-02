/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika;
 *     pregleda ga AI pregledač. Zadatak 12: test za engleski; dodata završna REFLEKSIJA.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { stanjeIndikatora, tekstStanja } from './indikatorStanje.ts'

test('stanje indikatora: razmišljanje ima prednost, pa nova poruka, inače spreman', () => {
  expect(stanjeIndikatora(false, false)).toBe('spreman')
  expect(stanjeIndikatora(true, false)).toBe('razmislja')
  expect(stanjeIndikatora(false, true)).toBe('nova')
  expect(stanjeIndikatora(true, true)).toBe('razmislja')
})

test('tekst stanja: reč za svako stanje, a Ollama se dodaje', () => {
  expect(tekstStanja('spreman', false)).toBe('spreman')
  expect(tekstStanja('razmislja', false)).toBe('razmišlja')
  expect(tekstStanja('nova', false)).toBe('nova poruka')
  expect(tekstStanja('spreman', true)).toBe('spreman, Ollama uključena')
  expect(tekstStanja('nova', true)).toBe('nova poruka, Ollama uključena')
})

test('tekst stanja: engleski', () => {
  expect(tekstStanja('spreman', false, 'en')).toBe('ready')
  expect(tekstStanja('razmislja', false, 'en')).toBe('thinking')
  expect(tekstStanja('nova', true, 'en')).toBe('new message, Ollama on')
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj test štiti čiste funkcije koje biraju stanje indikatora uz dugme sudo i njegov tekst. AI ga
 * je napisao u Zadatku 11, a u Zadatku 12 dodao engleski. Prvi test pokazuje redosled prednosti:
 * razmišljanje pobeđuje novu poruku, a nova poruka pobeđuje spreman; to je slučaj vredan
 * objašnjenja jer su dva uslova istovremeno tačna. Treba da razumem toBe, koji poredi tačnu
 * vrednost. Pre odbrane želim da proverim da li tekst za engleski pokriva sva tri stanja, a ne samo
 * dva od njih.
 */
