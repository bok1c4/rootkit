/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/42-zadatak11-izvrsilac.md, ai-log/44-zadatak11-ispravka1.md,
 *     ai-log/52-zadatak14-ispravka1.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 11 iz zahteva korisnika;
 *     pregleda ga AI pregledač. Ispravka 1: samostalan znak ispred dugmeta, veći, sa title.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: Zadatak 11 (provera u pregledaču): indikator je bio jedva
 *     vidljiv i unutar dugmeta; ispravljeno: odvojena ikona pored dugmeta sa vidljivim bojama
 *     (R36). Stanja „razmišlja” i „nova poruka” nisu viđena u pregledaču, pokrivena su testovima.
 */

import type { StanjeIndikatora } from './indikatorStanje.ts'

// Mali SVG znak agenta: terminal „>_” u okviru i svetlo stanja. Ceo znak je ukras (aria-hidden):
// stanje čitaču ekrana saopštava tekst u dugmetu sudo.
export default function Indikator({ stanje, ollama, naslov }: { stanje: StanjeIndikatora; ollama: boolean; naslov: string }) {
  return (
    <span className="indikator" aria-hidden="true" title={naslov}>
      <svg viewBox="0 0 24 24" width="26" height="26" className={`indikator-${stanje}`}>
        <rect x="1.5" y="3.5" width="18" height="15" rx="3" className="ind-okvir" />
        <path d="M5.5 8.5l3.5 3-3.5 3" className="ind-znak" />
        <path d="M11 15h4" className="ind-znak" />
        <circle cx="19" cy="19" r="4" className="ind-svetlo" />
        {stanje === 'nova' && <circle cx="20" cy="4" r="3.2" className="ind-nova" />}
      </svg>
      {ollama && <span className="ind-ai">AI</span>}
    </span>
  )
}

/* REFLEKSIJA (autor, 50–100 reči):
 * Ovo je mali SVG znak pored dugmeta sudo koji pokazuje stanje agenta: spreman, razmišlja ili nova
 * poruka. AI izvršilac ga je napravio u Zadatku 11, a u pregledu u pregledaču se pokazalo da je
 * jedva vidljiv unutar dugmeta, pa je izdvojen kao veći znak sa title. Treba da razumem zašto je
 * ceo znak aria-hidden: stanje čitaču ekrana saopštava tekst u dugmetu, a ne boja. Stanja
 * „razmišlja” i „nova poruka” nisu viđena u pregledaču, pa ih treba proveriti ručno.
 */
