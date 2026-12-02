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

import { useId } from 'react'
import { useJezik } from '../stanje/Jezik.tsx'

// Jedan listić: pun kad je ocena dostignuta, inače samo kontura.
function List({ pun }: { pun: boolean }) {
  return (
    <svg className="list" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M2 14C2 6 7 2 14 2c0 7-4 12-12 12z"
        fill={pun ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

type Props =
  | { izbor?: false; vrednost: number; broj: number }
  | { izbor: true; vrednost: number; naPromenu: (ocena: number) => void; naslov?: string }

// Prikaz: pet listića + „4,6 / 5 (23 ocene)” (ili „4.6 / 5 (23 ratings)”). Izbor: grupa radio dugmadi 1–5.
export default function Ocena(props: Props) {
  const ime = useId()
  const { t } = useJezik()

  if (props.izbor) {
    const { vrednost, naPromenu, naslov = t.ocena.vasaOcena } = props
    return (
      <fieldset className="ocena-izbor">
        <legend>{naslov}</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n}>
            <input type="radio" name={ime} value={n} checked={vrednost === n} onChange={() => naPromenu(n)} />
            <span className="ocena-stavka">
              <List pun={n <= vrednost} />
              {n}
              <span className="samo-citac">{t.ocena.od5}</span>
            </span>
          </label>
        ))}
      </fieldset>
    )
  }

  const { vrednost, broj } = props
  const popunjeno = Math.round(vrednost)
  return (
    <span className="ocena">
      {broj === 0 ? (
        <span className="mute">{t.ocena.nema}</span>
      ) : (
        <>
          <span className="ocena-listici">
            {[1, 2, 3, 4, 5].map((n) => (
              <List key={n} pun={n <= popunjeno} />
            ))}
          </span>
          <b>{t.ocena.prosek(vrednost)}</b>
          <span className="mute">{t.ocena.broj(broj)}</span>
        </>
      )}
    </span>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Komponenta ima dve namene: prikaz prosečne ocene kao listića uz „4,6 / 5 (23 ocene)” i izbor
 * ocene 1–5 u dijalogu. AI ju je napisao u Zadatku 4, bez uočenih grešaka. Treba da razumem tip
 * Props kao uniju: polje izbor razlikuje prikaz od izbora, pa TypeScript traži samo odgovarajuće
 * propove. Izbor je grupa radio dugmadi u fieldset-u sa legend-om. Pre odbrane proveriti zašto se
 * prosek zaokružuje sa Math.round za listiće, a u tekstu ostaje tačan broj.
 */
