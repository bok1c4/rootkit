/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Nivo } from '../models/modeli.ts'

interface Props {
  nivo: Nivo
  tekst: string
  naziv?: string // npr. „Svetlo”; ulazi u tekst za čitač ekrana
}

// Traka od pet polja i tekst pored nje. Čitač ekrana čita jedan tekst: „Svetlo: 2 od 5 — na 2–3 nedelje”.
export default function Merac({ nivo, tekst, naziv = 'Nivo' }: Props) {
  return (
    <div className="merac" role="img" aria-label={`${naziv}: ${nivo} od 5 — ${tekst}`}>
      <span className="merac-traka">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= nivo ? 'puno' : ''} />
        ))}
      </span>
      <span className="merac-tekst">{tekst}</span>
    </div>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
