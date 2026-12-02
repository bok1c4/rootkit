/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika;
 *     pregleda ga AI pregledač. Zadatak 12: tekstStanja prima jezik, tekstovi su u rečniku.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { recnici, type Jezik } from '../../i18n/index.ts'

export type StanjeIndikatora = 'spreman' | 'razmislja' | 'nova'

// Razmišljanje ima prednost; nova poruka postoji samo dok panel ne bude otvoren.
export function stanjeIndikatora(ceka: boolean, novaPoruka: boolean): StanjeIndikatora {
  if (ceka) return 'razmislja'
  return novaPoruka ? 'nova' : 'spreman'
}

// Reči za čitače ekrana i title: stanje se ne prenosi samo bojom. Tekstovi su u rečniku (i18n).
export function tekstStanja(stanje: StanjeIndikatora, ollama: boolean, jezik: Jezik = 'sr'): string {
  const t = recnici[jezik].indikator // ključevi rečnika su isti kao stanja: spreman, razmislja, nova
  return ollama ? `${t[stanje]}, ${t.ollama}` : t[stanje]
}

/* REFLEKSIJA (autor, 50–100 reči): */
