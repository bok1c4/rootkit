/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import type { Filter } from '../models/modeli.ts'
import { normalizuj } from './tekst.ts'
import { A, B, C } from './probneBiljke.ts'
import {
  BILJKE,
  biljkaPoId,
  brojOcena,
  filtriraj,
  prosecnaOcena,
  rangCene,
  sveCiljneGrupe,
  sviTipovi,
  TEKST_SVETLA,
  TEKST_VODE,
} from './PlantService.ts'

const imena = (f: Filter) => filtriraj([A, B, C], f).map((b) => b.naziv)

test('normalizuj', () => {
  expect(normalizuj('  Čaj  ŠĐŽ ')).toBe('caj sdz')
})

test('ocene i rang cene', () => {
  expect(prosecnaOcena(A)).toBe(4.5)
  expect(prosecnaOcena(C)).toBe(0)
  expect(brojOcena(A)).toBe(2)
  expect([999, 1000, 2500, 2501].map(rangCene)).toEqual(['niži', 'srednji', 'srednji', 'viši'])
})

test('filtriraj: svaki kriterijum', () => {
  expect(imena({})).toEqual(['Sansevierija', 'Lavanda', 'Kaktus'])
  expect(imena({ naziv: 'SANSE' })).toEqual(['Sansevierija'])
  expect(imena({ opis: 'zaliti' })).toEqual(['Sansevierija'])
  expect(imena({ tipovi: ['baštenska', 'retko zalivanje'] })).toEqual(['Lavanda', 'Kaktus'])
  expect(imena({ ciljnaGrupa: 'pocetnik' })).toEqual(['Sansevierija'])
  expect(imena({ datumOd: '2026-04-01', datumDo: '2026-09-12' })).toEqual(['Sansevierija', 'Lavanda'])
  expect(imena({ cenaOd: 890, cenaDo: 1290 })).toEqual(['Sansevierija', 'Lavanda'])
  expect(imena({ cenaOd: 2000, cenaDo: 1000 })).toEqual([])
  expect(imena({ minOcena: 4 })).toEqual(['Sansevierija'])
  expect(imena({ tekstRecenzije: 'kucista' })).toEqual(['Sansevierija'])
})

test('filtriraj: kriterijumi se sabiraju', () => {
  expect(imena({ tipovi: ['sobna'], cenaDo: 2000 })).toEqual(['Sansevierija'])
})

test('pomoćne funkcije nad listom', () => {
  expect(biljkaPoId([A, B, C], 2)?.naziv).toBe('Lavanda')
  expect(biljkaPoId([A, B, C], 99)).toBeUndefined()
  expect(sviTipovi([A, B, C])).toEqual(['baštenska', 'malo svetla', 'retko zalivanje', 'sobna'])
  expect(sveCiljneGrupe([A, B, C])).toEqual(['iskusan', 'početnik', 'poklon'])
})

test('tekstovi za nivoe', () => {
  expect(Object.keys(TEKST_SVETLA)).toHaveLength(5)
  expect(Object.keys(TEKST_VODE)).toHaveLength(5)
})

test('katalog', () => {
  expect(BILJKE.length).toBe(12)
  expect(new Set(BILJKE.map((b) => b.id)).size).toBe(12)
  BILJKE.forEach((b) => {
    expect(b.recenzije.length).toBeGreaterThanOrEqual(2)
    expect(b.nega.length).toBeGreaterThan(0)
    expect(b.tipovi.length).toBeGreaterThan(0)
    expect(b.ciljneGrupe.length).toBeGreaterThan(0)
    expect(b.datumProizvodnje).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

/* REFLEKSIJA (autor, 50–100 reči): */
