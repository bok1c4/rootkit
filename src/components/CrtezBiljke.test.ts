/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/40-zavrsni-ispravke.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u završnim ispravkama (test da svaka
 *     biljka iz kataloga ima svoj crtež).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { describe, expect, it } from 'vitest'
import { BILJKE } from '../data/biljke.ts'
import { CRTEZ_BILJKE, nazivOblika } from './CrtezBiljke.tsx'

describe('crteži biljaka', () => {
  it('svaka biljka iz kataloga ima definisan oblik', () => {
    for (const b of BILJKE) expect(CRTEZ_BILJKE[b.id], b.naziv).toBeDefined()
  })

  it('biljke ne dele isti oblik', () => {
    const oblici = BILJKE.map((b) => nazivOblika(b.id))
    expect(new Set(oblici).size).toBe(BILJKE.length)
  })
})
/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj test čuva pravilo da svaka biljka iz kataloga ima svoj SVG crtež. AI ga je dodao u završnim
 * ispravkama, kao zaštitu da nova biljka ne ostane bez slike. Treba da razumem drugi test: pravi
 * Set od naziva oblika i proverava da je njegova veličina jednaka broju biljaka, pa dve biljke ne
 * smeju da dele isti crtež. Za razliku od prve provere, ova koristi toBe sa brojem. Pre odbrane
 * želim da probam šta se desi ako u katalog dodam biljku bez crteža i da vidim koja poruka pada.
 */
