/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/03-zadatak2-izvrsilac.md, ai-log/05-zadatak3-izvrsilac.md,
 *     ai-log/40-zavrsni-ispravke.md, ai-log/48-zadatak13-izvrsilac.md,
 *     ai-log/50-zadatak14-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 2 prema planu; pregleda ga AI
 *     pregledač. U Zadatku 3 pooštreni testovi tekstova za nivoe i kataloga. Završne ispravke:
 *     testovi raspodele ocena i tipa „sezonska”. Zadatak 14: test za filtrirajBiljke.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: pregled Zadatka 2: slab test tekstova nivoa i nepotpuni
 *     testovi kataloga; pooštreno u Zadatku 3.
 */

import { expect, test } from 'vitest'
import type { Filter } from '../models/modeli.ts'
import { recnici } from '../i18n/index.ts'
import { normalizuj } from './tekst.ts'
import { A, B, C } from './probneBiljke.ts'
import {
  BILJKE,
  biljkaPoId,
  brojOcena,
  filtriraj,
  filtrirajBiljke,
  prosecnaOcena,
  rangCene,
  sveCiljneGrupe,
  sviTipovi,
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

test('tekstovi za nivoe postoje u rečniku oba jezika', () => {
  const nivoi = [1, 2, 3, 4, 5] as const
  for (const jezik of ['sr', 'en'] as const) {
    nivoi.forEach((n) => {
      expect(recnici[jezik].biljka.tekstSvetla[n].length).toBeGreaterThan(0)
      expect(recnici[jezik].biljka.tekstVode[n].length).toBeGreaterThan(0)
    })
  }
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
  expect(BILJKE.filter((b) => b.tipovi.includes('baštenska')).length).toBeGreaterThanOrEqual(2)
  expect(BILJKE.filter((b) => b.tipovi.includes('rezano cveće')).length).toBeGreaterThanOrEqual(1)
  expect(new Set(BILJKE.map((b) => rangCene(b.cena)))).toEqual(new Set(['niži', 'srednji', 'viši']))
  const dozvoljene = ['početnik', 'kancelarija', 'soba bez sunca', 'iskusan', 'poklon']
  BILJKE.forEach((b) => b.ciljneGrupe.forEach((g) => expect(dozvoljene).toContain(g)))
  expect(new Set(BILJKE.map((b) => b.sifra)).size).toBe(12)
})

test('prava lista: najmanja prosečna ocena zaista sužava izbor', () => {
  const sve = filtriraj(BILJKE, {})
  const cetiri = filtriraj(BILJKE, { minOcena: 4 })
  const tri = filtriraj(BILJKE, { minOcena: 3 })
  expect(cetiri.length).toBeGreaterThan(0)
  expect(cetiri.length).toBeLessThan(sve.length)
  expect(tri.length).toBeGreaterThan(cetiri.length)
  expect(BILJKE.filter((b) => prosecnaOcena(b) < 4).length).toBeGreaterThanOrEqual(3)
  expect(BILJKE.some((b) => prosecnaOcena(b) < 3.5)).toBe(true)
})

test('tip „sezonska” postoji, „sezona” ne', () => {
  expect(sviTipovi(BILJKE)).toContain('sezonska')
  expect(sviTipovi(BILJKE)).not.toContain('sezona')
})

test('filtrirajBiljke: naziv se traži na srpskom i engleskom, ostali kriterijumi kao u filtriraj', () => {
  expect(filtrirajBiljke([A, B, C], { naziv: 'snake' }).map((b) => b.id)).toEqual([1])
  expect(filtrirajBiljke([A, B, C], { naziv: 'sansevi' }).map((b) => b.id)).toEqual([1])
  expect(filtrirajBiljke([A, B, C], { naziv: 'snake', cenaDo: 100 })).toEqual([])
  expect(filtrirajBiljke([A, B, C], {})).toEqual(filtriraj([A, B, C], {}))
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite poslovna pravila nad biljkama: filtriraj sa jednim uslovom po kriterijumu,
 * prosečnu ocenu, rang cene i tekstove nivoa na oba jezika. AI ih je napisao u Zadatku 2, a posle
 * pregleda pooštrio slab test tekstova i kataloga, pa dodao raspodelu ocena i tip „sezonska”. Vredi
 * objasniti test da se kriterijumi sabiraju: biljka mora da prođe sve aktivne uslove. Treba da
 * razumem toBe za brojeve i toEqual za nizove. Pre odbrane želim da proverim granice ranga cene,
 * 1000 i 2500.
 */
