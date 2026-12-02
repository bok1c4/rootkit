/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/52-zadatak14-ispravka1.md,
 *     ai-log/56-zavrsni-2-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika;
 *     pregleda ga AI pregledač. Drugi završni pregled: test prilagođen — nijedna demo rezervacija
 *     više ne nosi recenziju (marko-2 je neocenjena).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { validirajKorisnika } from '../services/UserService.ts'
import { BILJKE } from './biljke.ts'
import { DEMO_KORISNICI, DEMO_KORISNIK, DEMO_REZERVACIJE } from './demo.ts'

test('četiri demo korisnika, prvi je demo / demo123', () => {
  expect(DEMO_KORISNICI).toHaveLength(4)
  expect(DEMO_KORISNICI[0]).toEqual(DEMO_KORISNIK)
  expect(DEMO_KORISNICI.map((k) => k.korisnickoIme)).toEqual(['demo', 'marko', 'jelena', 'stefan'])
})

test('svi demo korisnici prolaze validaciju', () => {
  DEMO_KORISNICI.forEach((k) => expect(validirajKorisnika(k, [])).toEqual({}))
})

test('korisnička imena i id-jevi rezervacija su jedinstveni', () => {
  const imena = DEMO_KORISNICI.map((k) => k.korisnickoIme)
  expect(new Set(imena).size).toBe(imena.length)
  const idjevi = DEMO_REZERVACIJE.map((r) => r.id)
  expect(new Set(idjevi).size).toBe(idjevi.length)
})

test('svaka demo rezervacija pripada postojećem korisniku i postojećoj biljci', () => {
  DEMO_REZERVACIJE.forEach((r) => {
    expect(DEMO_KORISNICI.some((k) => k.korisnickoIme === r.korisnickoIme)).toBe(true)
    expect(BILJKE.some((b) => b.id === r.biljkaId)).toBe(true)
  })
})

test('stefan nema rezervacija, marko i jelena imaju po 1–3', () => {
  const broj = (ime: string) => DEMO_REZERVACIJE.filter((r) => r.korisnickoIme === ime).length
  expect(broj('stefan')).toBe(0)
  expect(broj('marko')).toBeGreaterThanOrEqual(1)
  expect(broj('marko')).toBeLessThanOrEqual(3)
  expect(broj('jelena')).toBeGreaterThanOrEqual(1)
  expect(broj('jelena')).toBeLessThanOrEqual(3)
})

test('ocena u demo rezervaciji postoji samo kod pristiglih (nijedna demo rezervacija nema recenziju koje nema na stranici biljke)', () => {
  const ocenjene = DEMO_REZERVACIJE.filter((r) => r.recenzija !== undefined)
  ocenjene.forEach((r) => expect(r.status).toBe('pristiglo'))
  expect(ocenjene).toEqual([])
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj test štiti demo podatke: tačno četiri korisnika, jedinstvena imena i id-jevi, ispravna
 * validacija i broj rezervacija po korisniku. AI ga je napisao u Zadatku 11, a posle drugog
 * završnog pregleda prilagodio, jer nijedna demo rezervacija više ne nosi recenziju. Treba da
 * razumem da se validirajKorisnika poziva nad svakim demo nalogom, pa test hvata loš podatak pre
 * nego što ga korisnik vidi, a Set služi za proveru jedinstvenosti. Pre odbrane želim da proverim
 * zašto stefan namerno nema nijednu rezervaciju.
 */
