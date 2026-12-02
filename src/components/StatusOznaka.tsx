/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i
 *     engleskom.
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import type { Status } from '../models/modeli.ts'
import { useJezik } from '../stanje/Jezik.tsx'

// Znak uz tekst, da boja nikad nije jedini nosilac značenja.
const ZNAK: Record<Status, string> = {
  rezervisano: '●',
  pristiglo: '✓',
  otkazano: '✕',
}

export default function StatusOznaka({ status }: { status: Status }) {
  const { t } = useJezik()
  return (
    <span className={`status status-${status}`}>
      <span aria-hidden="true">{ZNAK[status]}</span> {t.statusi[status]}
    </span>
  )
}
/* REFLEKSIJA (autor, 50–100 reči): */
