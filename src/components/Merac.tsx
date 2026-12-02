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

import type { Nivo } from '../models/modeli.ts'
import { useJezik } from '../stanje/Jezik.tsx'

interface Props {
  nivo: Nivo
  tekst: string
  naziv: string // npr. „Svetlo”; ulazi u tekst za čitač ekrana
}

// Traka od pet polja i tekst pored nje. Čitač ekrana čita jedan tekst: „Svetlo: 2 od 5 — na 2–3 nedelje”.
export default function Merac({ nivo, tekst, naziv }: Props) {
  const { t } = useJezik()
  return (
    <div className="merac" role="img" aria-label={t.biljka.merac(naziv, nivo, tekst)}>
      <span className="merac-traka">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={n <= nivo ? 'puno' : ''} />
        ))}
      </span>
      <span className="merac-tekst">{tekst}</span>
    </div>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Merač prikazuje nivo svetla ili vode kao traku od pet polja uz tekst. AI ga je napravio u Zadatku
 * 4 prema planu, i nisu uočena ograničenja. Treba da razumem role="img" sa aria-label: čitač ekrana
 * čita jednu rečenicu (npr. „Svetlo: 2 od 5”), a pojedinačna polja trake su samo ukras. Polje je
 * puno kad je n <= nivo. Pre odbrane da proverim kako t.biljka.merac sklapa tu rečenicu u srpskom i
 * engleskom rečniku i da li bih znao da promenim broj polja.
 */
