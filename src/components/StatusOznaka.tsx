/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI pregledač.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Status } from '../models/modeli.ts'

// Znak uz tekst, da boja nikad nije jedini nosilac značenja.
const ZNAK: Record<Status, string> = {
  rezervisano: '●',
  pristiglo: '✓',
  otkazano: '✕',
}

export default function StatusOznaka({ status }: { status: Status }) {
  return (
    <span className={`status status-${status}`}>
      <span aria-hidden="true">{ZNAK[status]}</span> {status}
    </span>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
