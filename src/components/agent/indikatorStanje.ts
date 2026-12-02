/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

export type StanjeIndikatora = 'spreman' | 'razmislja' | 'nova'

// Tekstovi indikatora na jednom mestu (lako se premeštaju u rečnik za prevod).
const TEKST_STANJA: Record<StanjeIndikatora, string> = {
  spreman: 'spreman',
  razmislja: 'razmišlja',
  nova: 'nova poruka',
}
const TEKST_OLLAMA = 'Ollama uključena'

// Razmišljanje ima prednost; nova poruka postoji samo dok panel ne bude otvoren.
export function stanjeIndikatora(ceka: boolean, novaPoruka: boolean): StanjeIndikatora {
  if (ceka) return 'razmislja'
  return novaPoruka ? 'nova' : 'spreman'
}

// Reči za čitače ekrana i title: stanje se ne prenosi samo bojom.
export function tekstStanja(stanje: StanjeIndikatora, ollama: boolean): string {
  return ollama ? `${TEKST_STANJA[stanje]}, ${TEKST_OLLAMA}` : TEKST_STANJA[stanje]
}

/* REFLEKSIJA (autor, 50–100 reči): */
