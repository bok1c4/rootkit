/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md, ai-log/21-zadatak7-izvrsilac.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI
 *     pregledač. Zadatak 7: testovi za negativne cene, necelu ocenu, duplikate tipova, broj i
 *     obrnute opsege. Zadatak 12: testovi prilagođeni ključevima grešaka i dopunjeni engleskim
 *     primerima.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { describe, expect, it } from 'vitest'
import type { Filter } from '../models/modeli.ts'
import { aktivniFilteri, broj, filterIzAdrese, filterUAdresu, obrnutiOpsezi } from './filterUrl.ts'

describe('filterUrl', () => {
  it('filter prolazi kroz adresu i vraća se isti', () => {
    const f: Filter = { naziv: 'sanse', tipovi: ['sobna', 'malo svetla'], cenaOd: 500, cenaDo: 2000, minOcena: 4 }
    expect(filterIzAdrese(filterUAdresu(f))).toEqual(f)
  })

  it('svi kriterijumi zajedno prolaze kroz adresu', () => {
    const f: Filter = {
      naziv: 'ruža & lale',
      opis: 'zalivanje',
      tipovi: ['sobna'],
      ciljnaGrupa: 'početnik',
      datumOd: '2026-01-01',
      datumDo: '2026-12-31',
      cenaOd: 0,
      cenaDo: 3000,
      minOcena: 3,
      tekstRecenzije: 'kancelarija',
    }
    expect(filterIzAdrese(filterUAdresu(f))).toEqual(f)
  })

  it('prazan filter daje praznu adresu i obrnuto', () => {
    expect(filterUAdresu({})).toBe('')
    expect(filterIzAdrese('')).toEqual({})
  })

  it('prazne vrednosti se izostavljaju', () => {
    expect(filterUAdresu({ naziv: '', tipovi: [], cenaOd: undefined })).toBe('')
  })

  it('upit sa upitnikom ispred se prihvata', () => {
    expect(filterIzAdrese('?naziv=poto')).toEqual({ naziv: 'poto' })
  })

  it('brojevi koji nisu brojevi i ocena van 1–5 otpadaju', () => {
    expect(filterIzAdrese('cenaOd=abc&minOcena=9')).toEqual({})
    expect(filterIzAdrese('cenaDo=&minOcena=0')).toEqual({})
    expect(filterIzAdrese('cenaOd=100&minOcena=5')).toEqual({ cenaOd: 100, minOcena: 5 })
  })

  it('datumi koji nisu YYYY-MM-DD otpadaju', () => {
    expect(filterIzAdrese('datumOd=2026-1-5&datumDo=jucer')).toEqual({})
    expect(filterIzAdrese('datumOd=2026-01-05&datumDo=2026-02-30x')).toEqual({ datumOd: '2026-01-05' })
  })

  it('negativne cene otpadaju, nula ostaje', () => {
    expect(filterIzAdrese('cenaOd=-5&cenaDo=-1')).toEqual({})
    expect(filterIzAdrese('cenaOd=0&cenaDo=100')).toEqual({ cenaOd: 0, cenaDo: 100 })
  })

  it('necela ocena otpada', () => {
    expect(filterIzAdrese('minOcena=3.5')).toEqual({})
    expect(filterIzAdrese('minOcena=4')).toEqual({ minOcena: 4 })
  })

  it('ponovljen tip se uzima jednom', () => {
    expect(filterIzAdrese('tip=sobna&tip=sobna&tip=tropsko')).toEqual({ tipovi: ['sobna', 'tropsko'] })
  })
})

describe('broj', () => {
  it('prazan tekst i „abc” nisu brojevi', () => {
    expect(broj(null)).toBeUndefined()
    expect(broj('  ')).toBeUndefined()
    expect(broj('abc')).toBeUndefined()
    expect(broj('12')).toBe(12)
  })
})

describe('obrnutiOpsezi', () => {
  it('cena od veća od do daje poruku', () => {
    const p = obrnutiOpsezi({ cenaOd: 2000, cenaDo: 500 })
    expect(p).toHaveLength(1)
    expect(p[0]).toContain('Opseg cene je obrnut')
    expect(p[0]).toContain('2.000 RSD')
  })

  it('datum od posle do daje poruku', () => {
    const p = obrnutiOpsezi({ datumOd: '2026-05-01', datumDo: '2026-01-01' })
    expect(p).toHaveLength(1)
    expect(p[0]).toContain('Opseg datuma je obrnut')
    expect(p[0]).toContain('1. 5. 2026.')
  })

  it('oba obrnuta daju dve poruke', () => {
    expect(obrnutiOpsezi({ cenaOd: 2, cenaDo: 1, datumOd: '2026-05-01', datumDo: '2026-01-01' })).toHaveLength(2)
  })

  it('jednake granice, jedna granica i prazan filter nisu obrnuti', () => {
    expect(obrnutiOpsezi({ cenaOd: 500, cenaDo: 500, datumOd: '2026-01-01', datumDo: '2026-01-01' })).toEqual([])
    expect(obrnutiOpsezi({ cenaOd: 500 })).toEqual([])
    expect(obrnutiOpsezi({})).toEqual([])
  })
})

describe('obrnutiOpsezi, engleski', () => {
  it('poruke na engleskom sa engleskim formatima', () => {
    const p = obrnutiOpsezi({ cenaOd: 2000, cenaDo: 500, datumOd: '2026-05-01', datumDo: '2026-01-01' }, 'en')
    expect(p[0]).toContain('The price range is reversed')
    expect(p[0]).toContain('2,000 RSD')
    expect(p[1]).toContain('The date range is reversed')
    expect(p[1]).toContain('1 May 2026')
  })
})

describe('aktivniFilteri', () => {
  it('prazan filter nema oznaka', () => {
    expect(aktivniFilteri({})).toEqual([])
  })

  it('svaki tip je posebna oznaka, a uklanjanje skida samo taj tip', () => {
    const f: Filter = { naziv: 'poto', tipovi: ['sobna', 'tropsko'], cenaOd: 1000 }
    const oznake = aktivniFilteri(f)
    expect(oznake.map((o) => o.tekst)).toEqual(['Naziv: poto', 'Tip: sobna', 'Tip: tropsko', 'Cena od: 1.000 RSD'])
    expect(oznake[1].bez).toEqual({ naziv: 'poto', tipovi: ['tropsko'], cenaOd: 1000 })
    expect(oznake[2].bez).toEqual({ naziv: 'poto', tipovi: ['sobna'], cenaOd: 1000 })
    expect(oznake[0].bez).toEqual({ tipovi: ['sobna', 'tropsko'], cenaOd: 1000 })
  })

  it('engleski: oznake i nazivi tipova na engleskom, ključevi u filteru ostaju srpski', () => {
    const f: Filter = { tipovi: ['sobna'], ciljnaGrupa: 'početnik', cenaOd: 1000, datumOd: '2026-05-01' }
    const oznake = aktivniFilteri(f, 'en')
    expect(oznake.map((o) => o.tekst)).toEqual([
      'Type: indoor',
      'Target group: beginner',
      'Date from: 1 May 2026',
      'Price from: 1,000 RSD',
    ])
    expect(oznake[0].bez).toEqual({ ciljnaGrupa: 'početnik', cenaOd: 1000, datumOd: '2026-05-01' })
  })

  it('poslednji tip uklonjen: ključ tipovi nestaje', () => {
    expect(aktivniFilteri({ tipovi: ['sobna'] })[0].bez).toEqual({})
  })
})

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovi testovi štite pretvaranje filtera u adresu i nazad, na čemu se zasniva pretraga: filter je
 * URL, pa dugme Nazad vraća prethodnu pretragu. AI ih je napisao u Zadatku 5, a u Zadatku 7 dodao
 * negativne cene, necelu ocenu, duplikate tipova i obrnute opsege. Vredi objasniti test da filter
 * prolazi kroz adresu i vraća se isti, jer dokazuje da nema gubitka. Treba da razumem da nevažeće
 * vrednosti iz adrese otpadaju, a ne ruše aplikaciju. Pre odbrane želim da proverim šta
 * obrnutiOpsezi tačno vraća.
 */
