/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija);
 *     pregleda ga AI pregledač.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { BILJKE, filtriraj } from './PlantService.ts'
import { biljkeNaJeziku } from './biljkeNaJeziku.ts'

test('srpski: biljke ostaju netaknute', () => {
  expect(biljkeNaJeziku(BILJKE, 'sr')).toEqual(BILJKE)
})

test('engleski: svaka biljka ima neprazne engleske tekstove i isti broj recenzija', () => {
  const en = biljkeNaJeziku(BILJKE, 'en')
  expect(en).toHaveLength(BILJKE.length)
  en.forEach((b, i) => {
    const izvorna = BILJKE[i]
    expect(b.id).toBe(izvorna.id)
    for (const tekst of [b.naziv, b.opis, b.sadnja, ...b.nega, ...b.recenzije.map((r) => r.tekst)]) {
      expect(tekst.trim()).not.toBe('')
    }
    // prevedeno je zaista: tekstovi se razlikuju od srpskih
    expect(b.naziv).not.toBe(izvorna.naziv)
    expect(b.opis).not.toBe(izvorna.opis)
    expect(b.sadnja).not.toBe(izvorna.sadnja)
    expect(b.nega).toHaveLength(izvorna.nega.length)
    expect(b.recenzije).toHaveLength(izvorna.recenzije.length)
    b.recenzije.forEach((r, j) => {
      expect(r.autor).toBe(izvorna.recenzije[j].autor)
      expect(r.ocena).toBe(izvorna.recenzije[j].ocena)
      expect(r.datum).toBe(izvorna.recenzije[j].datum)
      expect(r.tekst).not.toBe(izvorna.recenzije[j].tekst)
    })
    // sve ostalo (ključevi, cena, specifikacija) je isto
    expect(b.tipovi).toEqual(izvorna.tipovi)
    expect(b.ciljneGrupe).toEqual(izvorna.ciljneGrupe)
    expect(b.cena).toBe(izvorna.cena)
    expect(b.spec).toEqual(izvorna.spec)
  })
})

test('pretraga po nazivu traži u tekstovima izabranog jezika', () => {
  const imena = (jezik: 'sr' | 'en', naziv: string) => filtriraj(biljkeNaJeziku(BILJKE, jezik), { naziv }).map((b) => b.id)
  expect(imena('en', 'snake')).toEqual([1])
  expect(imena('sr', 'snake')).toEqual([])
  expect(imena('sr', 'sansevierija')).toEqual([1])
  expect(imena('en', 'sansevierija')).toEqual([])
})

test('engleski opisi su stvarno engleski (bez srpskih slova)', () => {
  for (const b of biljkeNaJeziku(BILJKE, 'en')) {
    const sve = [b.naziv, b.opis, b.sadnja, ...b.nega, ...b.recenzije.map((r) => r.tekst)].join(' ')
    expect(sve, b.naziv).not.toMatch(/[čćšžđČĆŠŽĐ]/)
  }
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite prevod kataloga: srpske biljke ostaju netaknute, a svaka engleska ima neprazne
 * tekstove i isti broj recenzija. AI ih je napisao u Zadatku 12 uz srpsku i englesku verziju. Vredi
 * objasniti test da su engleski opisi stvarno engleski, bez srpskih slova sa dijakriticima, jer
 * hvata zaboravljen neprevedeni tekst. Treba da razumem da pretraga po nazivu gleda tekstove
 * izabranog jezika. Pre odbrane želim da proverim ograničenje iz dokumentacije: slobodne reči iz
 * opisa i recenzija porede se samo sa tekstom na jeziku interfejsa.
 */
