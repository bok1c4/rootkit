/*
 * AI USE DISCLOSURE
 * (1) Alat: Anthropic. (2026). Claude Code (Claude Opus 5.5 i Claude Sonnet 5.5) [AI pomoćnik za
 *     programiranje]. https://claude.com/claude-code
 * (2) Upit: ai-log/09-zadatak4-izvrsilac.md, ai-log/23-zadatak7-ispravka1.md,
 *     ai-log/46-zadatak12-izvrsilac.md (grana razvoj)
 * (3) Korišćenje i izmene: Fajl je generisao AI izvršilac u Zadatku 4 prema planu; pregleda ga AI
 *     pregledač. Ispravka Zadatka 7: modalno ponašanje preuzeto iz useModalniDijalog. Zadatak 12:
 *     UI tekstovi prebačeni u rečnik (useJezik/t), prikaz na srpskom i engleskom.
 *     Tekst refleksije na kraju fajla predložio je AI (ai-log/58–60, grana razvoj).
 * (4) Uočena ograničenja ili greške: nisu uočena
 */

import { useId } from 'react'
import { useJezik } from '../stanje/Jezik.tsx'
import { useModalniDijalog } from './useModalniDijalog.ts'

interface Props {
  naslov: string
  pitanje: string
  potvrdi: () => void
  otkazi: () => void
  tekstPotvrde?: string
  tekstOtkazivanja?: string
}

// Roditelj je montira kad treba pitati i skida je u potvrdi/otkazi; dok je montirana, otvorena je kao modalni dijalog.
export default function Potvrda({
  naslov,
  pitanje,
  potvrdi,
  otkazi,
  tekstPotvrde,
  tekstOtkazivanja,
}: Props) {
  const { t } = useJezik()
  const { ref, naCancel } = useModalniDijalog(otkazi) // Escape je isto što i „Otkaži”
  const naslovId = useId()
  const pitanjeId = useId()

  return (
    <dialog
      ref={ref}
      className="potvrda"
      aria-labelledby={naslovId}
      aria-describedby={pitanjeId}
      onCancel={naCancel}
    >
      <h2 id={naslovId}>{naslov}</h2>
      <p id={pitanjeId}>{pitanje}</p>
      <div className="potvrda-dugmad">
        <button type="button" className="sporedno" onClick={otkazi}>
          {tekstOtkazivanja ?? t.potvrda.otkazi}
        </button>
        <button type="button" onClick={potvrdi}>
          {tekstPotvrde ?? t.potvrda.potvrdi}
        </button>
      </div>
    </dialog>
  )
}
/* REFLEKSIJA (autor, 50–100 reči):
 * Potvrda je zajednički dijalog „Da li ste sigurni?” koji koriste podnožje, otkazivanje i brisanje
 * u korpi. AI ju je napisao u Zadatku 4; posle pregleda modalno ponašanje dolazi iz
 * useModalniDijalog. Treba da razumem native <dialog> otvoren sa showModal(): pozadina je
 * neaktivna, fokus ostaje u dijalogu, a Escape se vraća kao „Otkaži”. Naslov i pitanje su povezani
 * sa aria-labelledby i aria-describedby. Pre odbrane da proverim kako roditelj kontroliše prikaz,
 * jer se komponenta samo montira i skida.
 */
