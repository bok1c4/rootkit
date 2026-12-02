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

import { describe, expect, test } from 'vitest'
import { BILJKE } from '../data/biljke.ts'
import { DEMO_KORISNICI } from '../data/demo.ts'
import { validirajKorisnika } from '../services/UserService.ts'
import { proveriKolicinu } from '../services/rezervacije.ts'
import { recnici, poruka } from './index.ts'

// Svi „listovi” rečnika (tekst ili funkcija) sa putanjom, npr. „katalog.naslov”.
function listovi(x: unknown, putanja = ''): string[] {
  if (typeof x === 'object' && x !== null) {
    return Object.entries(x).flatMap(([k, v]) => listovi(v, putanja === '' ? k : `${putanja}.${k}`))
  }
  return [putanja]
}

describe('rečnici', () => {
  test('engleski ima tačno iste ključeve kao srpski', () => {
    expect(listovi(recnici.en).sort()).toEqual(listovi(recnici.sr).sort())
  })

  test('svaki tekst je neprazan, a svaka funkcija je istog oblika u oba jezika', () => {
    for (const jezik of ['sr', 'en'] as const) {
      const prodji = (x: unknown, putanja: string) => {
        if (typeof x === 'string') expect(x.trim(), `${jezik}: ${putanja}`).not.toBe('')
        else if (typeof x === 'object' && x !== null) {
          for (const [k, v] of Object.entries(x)) prodji(v, `${putanja}.${k}`)
        }
      }
      prodji(recnici[jezik], jezik)
    }
    for (const putanja of listovi(recnici.sr)) {
      const uzmi = (r: unknown) => putanja.split('.').reduce((o, k) => (o as Record<string, unknown>)[k], r)
      expect(typeof uzmi(recnici.en), putanja).toBe(typeof uzmi(recnici.sr))
    }
  })

  test('svaki ključ greške iz servisa ima tekst u oba jezika', () => {
    const losi = validirajKorisnika(
      { ime: '', prezime: '', email: '', telefon: '', adresa: '', omiljeneVrste: [], korisnickoIme: '', lozinka: '' },
      [],
    )
    const losi2 = validirajKorisnika(
      { ime: 'A', prezime: 'B', email: 'x@', telefon: '1', adresa: 'C', omiljeneVrste: ['sobna'], korisnickoIme: 'demo', lozinka: '12' },
      [DEMO_KORISNICI[0]],
    )
    const kljucevi = [...Object.values(losi), ...Object.values(losi2), proveriKolicinu('0')!]
    expect(kljucevi.length).toBeGreaterThan(8)
    for (const jezik of ['sr', 'en'] as const) {
      for (const kljuc of kljucevi) {
        expect(recnici[jezik].greske, `${jezik}: ${kljuc}`).toHaveProperty(kljuc)
        expect(poruka(recnici[jezik], kljuc)).not.toBe(kljuc)
      }
    }
  })

  test('oznake tipova i ciljnih grupa pokrivaju sve vrednosti iz podataka', () => {
    const tipovi = new Set([...BILJKE.flatMap((b) => b.tipovi), ...DEMO_KORISNICI.flatMap((k) => k.omiljeneVrste)])
    const grupe = new Set(BILJKE.flatMap((b) => b.ciljneGrupe))
    for (const jezik of ['sr', 'en'] as const) {
      for (const t of tipovi) expect(recnici[jezik].oznakeTipova, `${jezik}: ${t}`).toHaveProperty(t)
      for (const g of grupe) expect(recnici[jezik].oznakeGrupa, `${jezik}: ${g}`).toHaveProperty(g)
    }
    expect(recnici.en.oznakeTipova['sobna']).toBe('indoor')
    expect(recnici.en.oznakeGrupa['soba bez sunca']).toBe('sunless room')
  })

  test('množina: srpska i engleska pravila', () => {
    expect([1, 2, 5, 21].map(recnici.sr.katalog.pronadjeno)).toEqual([
      'Pronađeno: 1 biljka',
      'Pronađeno: 2 biljke',
      'Pronađeno: 5 biljaka',
      'Pronađeno: 21 biljka',
    ])
    expect([0, 1, 2].map(recnici.en.katalog.pronadjeno)).toEqual(['Found: 0 plants', 'Found: 1 plant', 'Found: 2 plants'])
    expect([1, 3].map(recnici.en.zaglavlje.stavki)).toEqual(['1 reserved item', '3 reserved items'])
  })

  test('ocena i obaveštenja se sklapaju po jeziku', () => {
    expect(recnici.sr.ocena.prosek(4.5)).toBe('4,5 / 5')
    expect(recnici.en.ocena.prosek(4.5)).toBe('4.5 / 5')
    expect(recnici.sr.ocena.broj(2)).toBe('(2 ocene)')
    expect(recnici.en.ocena.broj(2)).toBe('(2 ratings)')
    expect(recnici.en.ocena.broj(1)).toBe('(1 rating)')
    expect(recnici.sr.obavestenja.dodato('Poto', { povecava: false, ukupno: 2 })).toBe('Rezervisano: Poto × 2')
    expect(recnici.en.obavestenja.dodato('Pothos', { povecava: true, ukupno: 5 })).toBe('Quantity increased: Pothos × 5 in the cart')
  })
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj test čuva da srpski i engleski rečnik interfejsa ostanu usklađeni. AI ga je napisao u
 * Zadatku 12. Prvi test poredi ključeve oba rečnika, pa ključ koji postoji samo na jednom jeziku
 * obara test; zato listovi rekurzivno skupljaju putanje poput katalog.naslov. Treba da razumem i
 * proveru da svaki ključ greške iz servisa ima tekst u oba jezika. Servisi ne vraćaju rečenice nego
 * ključeve, a rečnik ih prevodi. Pre odbrane želim da dodam ključ samo na srpskom i vidim šta pada.
 */
