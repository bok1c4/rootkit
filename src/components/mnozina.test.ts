/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { mnozinaOcena, mnozinaStavki } from './mnozina.ts'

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
/* REFLEKSIJA (autor, 50–100 reči): */
