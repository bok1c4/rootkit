/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika;
 *     pregleda ga AI pregledač. Ispravka 1: dopuna starih sačuvanih podataka demo nalozima i opis
 *     korpe iz stvarnih podataka. Zadatak 12: testovi prilagođeni ključevima grešaka i dopunjeni
 *     engleskim primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { DEMO_KORISNICI, DEMO_KORISNIK, DEMO_REZERVACIJE } from '../data/demo.ts'
import type { Korisnik, Rezervacija } from '../models/modeli.ts'
import { dopuniDemoNalozima, opisKorpe } from './demoNalozi.ts'

const ana: Korisnik = { ...DEMO_KORISNIK, korisnickoIme: 'ana', lozinka: 'tajna1' }
const r = (id: string, korisnickoIme: string, status: Rezervacija['status']): Rezervacija => ({
  id,
  korisnickoIme,
  biljkaId: 1,
  kolicina: 1,
  preuzimanje: 'licno',
  napomena: '',
  status,
  datum: '2026-11-01',
})

test('dopuna: sačuvan samo demo dobija marka, jelenu i stefana sa njihovim rezervacijama', () => {
  const stara = DEMO_REZERVACIJE.filter((x) => x.korisnickoIme === 'demo')
  const s = dopuniDemoNalozima([DEMO_KORISNIK], stara)
  expect(s.korisnici).toEqual(DEMO_KORISNICI)
  expect(s.rezervacije).toEqual(DEMO_REZERVACIJE)
})

test('dopuna: tuđi korisnici i rezervacije ostaju, nema duplikata pri ponovnom pozivu', () => {
  const sacuvane = [r('ana-1', 'ana', 'rezervisano')]
  const prvi = dopuniDemoNalozima([ana, DEMO_KORISNIK], sacuvane)
  expect(prvi.korisnici.slice(0, 2)).toEqual([ana, DEMO_KORISNIK])
  expect(prvi.rezervacije).toContainEqual(sacuvane[0])
  const drugi = dopuniDemoNalozima(prvi.korisnici, prvi.rezervacije)
  expect(drugi).toEqual(prvi)
})

test('dopuna: obrisana demo rezervacija postojećeg demo naloga se ne vraća', () => {
  const bez = DEMO_REZERVACIJE.filter((x) => x.id !== 'marko-2')
  const s = dopuniDemoNalozima(DEMO_KORISNICI, bez)
  expect(s.rezervacije.some((x) => x.id === 'marko-2')).toBe(false)
})

test('dopuna: rezervacija sa već zauzetim id-jem se ne dodaje drugi put', () => {
  const s = dopuniDemoNalozima([DEMO_KORISNIK], [r('marko-1', 'ana', 'pristiglo')])
  expect(s.rezervacije.filter((x) => x.id === 'marko-1')).toHaveLength(1)
})

test('opis korpe: prazna korpa, ili brojevi po statusu bez nula', () => {
  expect(opisKorpe([], 'stefan')).toBe('prazna korpa')
  expect(opisKorpe([r('a', 'ana', 'rezervisano')], 'stefan')).toBe('prazna korpa')
  const sve = [r('1', 'ana', 'rezervisano'), r('2', 'ana', 'pristiglo'), r('3', 'ana', 'otkazano')]
  expect(opisKorpe(sve, 'ana')).toBe('1 rezervisana, 1 pristigla, 1 otkazana')
  expect(opisKorpe([r('1', 'ana', 'pristiglo'), r('2', 'ana', 'pristiglo')], 'ana')).toBe('2 pristigle')
  expect(opisKorpe(Array.from({ length: 5 }, (_, i) => r(String(i), 'ana', 'pristiglo')), 'ana')).toBe('5 pristiglih')
})

test('opis korpe: engleski', () => {
  expect(opisKorpe([], 'stefan', 'en')).toBe('empty cart')
  const sve = [r('1', 'ana', 'rezervisano'), r('2', 'ana', 'pristiglo'), r('3', 'ana', 'pristiglo'), r('4', 'ana', 'otkazano')]
  expect(opisKorpe(sve, 'ana', 'en')).toBe('1 reserved, 2 arrived, 1 cancelled')
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite dopunu starih sačuvanih podataka demo nalozima i opis korpe iz stvarnih
 * podataka. AI ih je napisao u Zadatku 11, a u Zadatku 12 prilagodio ključevima grešaka i dodao
 * engleski. Vredi objasniti test da se obrisana demo rezervacija postojećeg naloga ne vraća, kao i
 * da ponovni poziv ne pravi duplikate; zato je dopuna bezbedna za pozivanje više puta. Treba da
 * razumem funkciju koja ne menja ulaz nego vraća nove nizove. Pre odbrane želim da proverim šta se
 * desi sa tuđim korisnicima koji već postoje u sačuvanim podacima.
 */
