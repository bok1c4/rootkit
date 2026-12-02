/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija); pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { BILJKE_EN } from '../data/biljke.en.ts'
import type { Jezik } from '../i18n/index.ts'
import type { Biljka } from '../models/modeli.ts'

// Biljke sa tekstovima izabranog jezika. Srpski su izvorni podaci (vraćaju se nepromenjeni);
// za engleski se menjaju samo naziv, opis, sadnja, nega i tekstovi recenzija.
// Sve ostalo (id, šifra, tipovi, ciljne grupe, cena, specifikacija, autor, datum i ocena recenzije) ostaje isto.
export function biljkeNaJeziku(biljke: Biljka[], jezik: Jezik): Biljka[] {
  if (jezik === 'sr') return biljke
  return biljke.map((b) => {
    const prevod = BILJKE_EN[b.id]
    if (!prevod) return b
    return {
      ...b,
      naziv: prevod.naziv,
      opis: prevod.opis,
      sadnja: prevod.sadnja,
      nega: prevod.nega,
      recenzije: b.recenzije.map((r, i) => ({ ...r, tekst: prevod.recenzije[i] ?? r.tekst })),
    }
  })
}

/* REFLEKSIJA (autor, 50–100 reči): */
