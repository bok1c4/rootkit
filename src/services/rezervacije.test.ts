/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/05-zadatak3-izvrsilac.md, ai-log/07-zadatak3-ispravka1.md,
 *     ai-log/17-zadatak6-ispravka1.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 3 prema planu; pregleda ga AI
 *     pregledač. Ispravljeno posle pregleda: test da izmeni ne prepisuje status i id. Zadatak 6:
 *     testovi za proveriDodavanje i tekstDodavanja. Zadatak 7: test za proveriKolicinu. Zadatak 12:
 *     testovi prilagođeni ključevima grešaka i dopunjeni engleskim primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { expect, test } from 'vitest'
import { A, B } from './probneBiljke.ts'
import {
  izmeni,
  obrisi,
  oceni,
  otkazi,
  oznaciPristiglo,
  proveriDodavanje,
  proveriKolicinu,
  rezervisi,
  tekstDodavanja,
  ukupno,
} from './rezervacije.ts'

const u = { korisnickoIme: 'ana', biljkaId: 1, kolicina: 2, preuzimanje: 'dostava' as const, napomena: '' }
const r1 = rezervisi([], u, 'r1', '2026-12-02')

test('rezervisi: nova stavka i spajanje iste biljke', () => {
  expect(r1).toEqual([{ id: 'r1', ...u, status: 'rezervisano', datum: '2026-12-02' }])
  const r2 = rezervisi(r1, { ...u, kolicina: 1 }, 'r2', '2026-12-03')
  expect(r2.length).toBe(1)
  expect(r2[0].kolicina).toBe(3)
  expect(r1[0].kolicina).toBe(2) // ulaz nije menjan
})

test('rezervisi: druga biljka ili drugi korisnik daje novi red', () => {
  expect(rezervisi(r1, { ...u, biljkaId: 2 }, 'r2', '2026-12-03').length).toBe(2)
  expect(rezervisi(r1, { ...u, korisnickoIme: 'marko' }, 'r2', '2026-12-03').length).toBe(2)
})

test('rezervisi: loša količina vraća isti niz', () => {
  expect(rezervisi(r1, { ...u, kolicina: 0 }, 'x', '2026-12-03')).toBe(r1)
  expect(rezervisi(r1, { ...u, kolicina: 100 }, 'x', '2026-12-03')).toBe(r1)
  expect(rezervisi(r1, { ...u, kolicina: 2.5 }, 'x', '2026-12-03')).toBe(r1)
  expect(rezervisi(r1, { ...u, kolicina: 98 }, 'x', '2026-12-03')).toBe(r1) // 2 + 98 = 100 > 99
})

test('izmeni, otkazi, obrisi, oceni po statusu', () => {
  expect(izmeni(r1, 'r1', { kolicina: 5, preuzimanje: 'licno', napomena: 'zvati' })[0]).toMatchObject({
    kolicina: 5,
    preuzimanje: 'licno',
    napomena: 'zvati',
  })
  expect(obrisi(r1, 'r1')).toBe(r1) // rezervisano se ne briše
  expect(oceni(r1, 'r1', 5, 'ok')).toBe(r1) // rezervisano se ne ocenjuje
  expect(otkazi(r1, 'r1')[0].status).toBe('otkazano')
  const p = oznaciPristiglo(r1, 'r1')
  expect(p[0].status).toBe('pristiglo')
  expect(izmeni(p, 'r1', { kolicina: 9, preuzimanje: 'licno', napomena: '' })).toBe(p)
  expect(otkazi(p, 'r1')).toBe(p)
  expect(oceni(p, 'r1', 6, 'x')).toBe(p)
  expect(oceni(p, 'r1', 0, 'x')).toBe(p)
  const o = oceni(p, 'r1', 4, 'lepa')
  expect(o[0].recenzija).toEqual({ ocena: 4, tekst: 'lepa' })
  expect(oceni(o, 'r1', 1, 'opet')).toBe(o) // samo jednom
  expect(obrisi(p, 'r1')).toEqual([])
})

test('izmeni odbija loše količine', () => {
  const nova = { preuzimanje: 'licno' as const, napomena: '' }
  expect(izmeni(r1, 'r1', { ...nova, kolicina: 0 })).toBe(r1)
  expect(izmeni(r1, 'r1', { ...nova, kolicina: 100 })).toBe(r1)
  expect(izmeni(r1, 'r1', { ...nova, kolicina: 2.5 })).toBe(r1)
})

test('izmeni menja samo tri polja', () => {
  const zlo = { kolicina: 3, preuzimanje: 'licno', napomena: 'x', status: 'pristiglo', id: 'drugi' } as Parameters<typeof izmeni>[2]
  const r = izmeni(r1, 'r1', zlo)
  expect(r[0]).toMatchObject({ id: 'r1', status: 'rezervisano', kolicina: 3 })
})

test('nepoznat id vraća isti niz', () => {
  expect(izmeni(r1, 'nema', { kolicina: 1, preuzimanje: 'licno', napomena: '' })).toBe(r1)
  expect(otkazi(r1, 'nema')).toBe(r1)
  expect(oznaciPristiglo(r1, 'nema')).toBe(r1)
  expect(obrisi(r1, 'nema')).toBe(r1)
  expect(oceni(r1, 'nema', 3, '')).toBe(r1)
})

test('oznaciPristiglo samo za rezervisano', () => {
  const o = otkazi(r1, 'r1')
  expect(oznaciPristiglo(o, 'r1')).toBe(o)
})

test('ukupno: samo rezervisane stavke tog korisnika', () => {
  const p = oznaciPristiglo(r1, 'r1')
  const mix = [...rezervisi(r1, { ...u, biljkaId: 2, kolicina: 1 }, 'r3', '2026-12-03'), { ...p[0], id: 'r4' }]
  expect(ukupno(mix, 'ana', [A, B])).toBe(2 * 1290 + 890)
  expect(ukupno(mix, 'marko', [A, B])).toBe(0)
})

test('proveriDodavanje: nova stavka, povećanje i granica 99', () => {
  expect(proveriDodavanje([], 'ana', 1, 2)).toEqual({ moze: true, povecava: false, postojeca: 0, ukupno: 2 })
  expect(proveriDodavanje(r1, 'ana', 1, 3)).toEqual({ moze: true, povecava: true, postojeca: 2, ukupno: 5 })
  expect(proveriDodavanje(r1, 'ana', 1, 97)).toMatchObject({ moze: true, ukupno: 99 })
  expect(proveriDodavanje(r1, 'ana', 1, 98)).toMatchObject({ moze: false, povecava: true, ukupno: 100 })
  expect(proveriDodavanje(r1, 'ana', 1, 0).moze).toBe(false)
  expect(proveriDodavanje(r1, 'ana', 1, 1.5).moze).toBe(false)
})

test('proveriDodavanje: tuđa stavka ili druga biljka ne računa', () => {
  expect(proveriDodavanje(r1, 'marko', 1, 1)).toMatchObject({ povecava: false, postojeca: 0 })
  expect(proveriDodavanje(r1, 'ana', 2, 1)).toMatchObject({ povecava: false, postojeca: 0 })
  expect(proveriDodavanje(oznaciPristiglo(r1, 'r1'), 'ana', 1, 1).povecava).toBe(false)
})

test('tekstDodavanja: nova stavka i povećanje', () => {
  expect(tekstDodavanja('Kaktus', { povecava: false, ukupno: 2 })).toBe('Rezervisano: Kaktus × 2')
  expect(tekstDodavanja('Kaktus', { povecava: true, ukupno: 5 })).toBe('Količina povećana: Kaktus × 5 u korpi')
})

test('tekstDodavanja: engleski', () => {
  expect(tekstDodavanja('Cactus', { povecava: false, ukupno: 2 }, 'en')).toBe('Reserved: Cactus × 2')
  expect(tekstDodavanja('Cactus', { povecava: true, ukupno: 5 }, 'en')).toBe('Quantity increased: Cactus × 5 in the cart')
})

test('proveriKolicinu: ceo broj od 1 do 99, inače poruka', () => {
  expect(proveriKolicinu('1')).toBeNull()
  expect(proveriKolicinu('99')).toBeNull()
  for (const lose of ['', '  ', '0', '100', '2.5', 'abc', '-3']) expect(proveriKolicinu(lose)).toBe('kolicinaOpseg')
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite pravila korpe: koje se rezervacije mogu menjati, otkazati, obrisati i oceniti
 * zavisno od statusa, i da ukupno sabira samo rezervisane stavke. AI ih je napisao u Zadatku 3, a
 * posle pregleda dodao test da izmeni ne prepisuje status i id, pa proveriDodavanje i
 * proveriKolicinu. Vredi objasniti test da loša količina vraća isti niz, jer čista funkcija ne sme
 * da promeni ulaz. Treba da razumem toBe nad referencom. Pre odbrane želim da proverim granicu od
 * 99 komada.
 */
