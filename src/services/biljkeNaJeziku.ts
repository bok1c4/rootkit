/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/46-zadatak12-izvrsilac.md, ai-log/48-zadatak13-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 12 (srpska i engleska verzija);
 *     pregleda ga AI pregledač. Zadatak 13: dodat sviNazivi (nazivi biljke na oba jezika).
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { BILJKE } from '../data/biljke.ts'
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

// Svi nazivi jedne biljke: onaj iz prosleđene liste, pa srpski i engleski iz kataloga (po id-u), bez ponavljanja.
// Agent po njima prepoznaje biljku bez obzira na jezik interfejsa; id biljke je isti u oba jezika.
export function sviNazivi(b: Biljka): string[] {
  const srpski = BILJKE.find((x) => x.id === b.id)?.naziv
  const engleski = BILJKE_EN[b.id]?.naziv
  return [...new Set([b.naziv, srpski, engleski].filter((n) => n !== undefined))]
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovaj fajl vraća biljke sa tekstovima na izabranom jeziku i sve nazive jedne biljke. AI ga je
 * napisao u Zadatku 12, a u Zadatku 13 dodao sviNazivi da agent prepozna biljku na oba jezika.
 * Treba da razumem da za srpski vraća izvorne podatke, a za engleski kopira biljku operatorom
 * spread i menja samo tekstove, pa originalni niz ostaje nepromenjen. Recenzije se uparuju po
 * indeksu, što pada ako redosled u prevodu nije isti. Pre odbrane treba to da proverim.
 */
