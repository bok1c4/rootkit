/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/13-zadatak5-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 5 iz plana; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { describe, expect, it } from 'vitest'
import type { Filter } from '../models/modeli.ts'
import { aktivniFilteri, filterIzAdrese, filterUAdresu } from './filterUrl.ts'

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

  it('poslednji tip uklonjen: ključ tipovi nestaje', () => {
    expect(aktivniFilteri({ tipovi: ['sobna'] })[0].bez).toEqual({})
  })
})

/* REFLEKSIJA (autor, 50–100 reči): */
