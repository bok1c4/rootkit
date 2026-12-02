/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. Zadatak 12: UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i
 *     engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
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
/* REFLEKSIJA (autor, 50–100 reči):
 * Oznaka prikazuje status rezervacije (rezervisano, pristiglo, otkazano) kao znak plus tekst. AI ju
 * je napisao u Zadatku 4, bez uočenih grešaka. Treba da razumem zašto uz boju stoji i znak (●, ✓,
 * ✕): boja nikad nije jedini nosilac značenja, što je pravilo pristupačnosti iz projekta. Znak je
 * aria-hidden, jer čitač ekrana čita tekst statusa. Mapa ZNAK je Record<Status, string>, pa
 * TypeScript traži znak za svaki status. Pre odbrane da proverim kako bih dodao novi status.
 */
